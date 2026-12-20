---
title: Вебхуки и менеджер
description: Вебхуки отгрузок Dellin в MiniShop3, вкладка заказа, CMP и настройка в ЛК Dellin
---

# Вебхуки и менеджер

ms3Dellin реализует `ShipmentProviderInterface` (MiniShop3 1.15+): принимает вебхуки отгрузок Dellin, проверяет подпись HMAC-SHA256 и маппит статусы в состояния отгрузки MS3. В админке доступны CMP **Extras → Деловые линии** и вкладка **Деловые линии** на карточке заказа.

## Требования

| Требование | Версия |
| --- | --- |
| MiniShop3 | >= 1.15.0-beta1 |
| `ms3_shipment_enabled` | Включено в системных настройках MS3 |

Без этого компонент работает как раньше (расчёт на чекауте). Он не обрабатывает вебхуки, а вкладка заказа не показывает данные Dellin.

## Включение отгрузок

1. В **Системные настройки** → `ms3_shipment_enabled = Да`.
2. В **MiniShop3 → Настройки → Доставки** откройте доставку с классом `DellinDelivery` и заполните `properties.secret` (или `secret_key`, `webhook_secret`). Секрет укажите **только вручную**: пакет не сохраняет его из ответов API и не создаёт при синхронизации доставок.
3. Укажите URL вебхука в ЛК Dellin (раздел API / Интеграции / Вебхуки) или через API `api.dellin.ru/v1/webhooks/...`:

   ```
   https://ваш-сайт.ru/api/v1/delivery/webhook/{delivery_id}
   ```

   где `delivery_id` — ID способа доставки MS3 (один из четырёх, созданных resolver'ом).

Вебхук привязан к договору/клиенту Dellin. Если нужно принимать события по всем способам доставки, уточните у поддержки Dellin, как привязываются события, или продублируйте URL для каждого `delivery_id`.

## Как MiniShop3 обрабатывает вебхук

Маршрут `POST /api/v1/delivery/webhook/{delivery_id}` публичный. Контроллер `DeliveryWebhookController`:

1. Проверяет `ShipmentLifecycleService::isEnabled($modx)`. Если отгрузки выключены — 404 (`ms3_err_shipment_disabled`).
2. Ищет доставку по `delivery_id` и проверяет, что её класс реализует `ShipmentProviderInterface` (`DellinDelivery` реализует).
3. Читает JSON-тело запроса.
4. Вызывает `DellinDelivery::verifyWebhook($rawBody, $payload, $headers, $method)`. При `false` — **401**.
5. Вызывает `DellinDelivery::parseWebhook($payload, $headers)`. При `null` — **400**.
6. Передаёт событие в `ShipmentLifecycleService::applyProviderEvent($event, $deliveryId, $provider)`.

Дальше MS3 обновляет отгрузку, а статус заказа меняет `OrderStatusService` по правилам самой MiniShop3. Отдельной настройки `ms3_shipment_status_mapping` в MS3 нет.

## Секрет и подпись

Dellin подписывает **сырое тело** запроса. Проверка в `DellinDelivery::verifyWebhook()`:

- Секрет берёт компонент из `properties` доставки: `secret`, `secret_key` или `webhook_secret` (через `ShipmentWebhookHmac::secretFrom()`);
- заголовки подписи (в нижнем регистре): `x-dellin-signature`, `x-signature`, `x-webhook-signature`;
- Подпись проверяется `ShipmentWebhookHmac::verify($rawBody, $signature, $secret)`. Резервную проверку `hash_equals(hash_hmac('sha256', $rawBody, $secret), $signature)` выполняет компонент, только если класса `ShipmentWebhookHmac` нет (старая сборка MiniShop3).

Если секрет пуст, компонент отклоняет вебхук и пишет в журнал ошибок MODX:

```
[ms3Dellin] Webhook secret не задан: укажите secret в properties способа доставки (secret / secret_key / webhook_secret).
```

## Маппинг статусов

`DellinDelivery::parseWebhook()` берёт статус из первого найденного поля: `status`, `state`, `order_status`, `requestStatus`, `status_name`, `statusName`.

Точные значения `ShipmentStatus::all()` (`preparing`, `shipped`, `in_transit`, `delivered`, `cancelled`, `returned`, `failed`) принимаются как есть. Остальные строки распознаются по подстрокам:

| Состояние MS3 | Подстроки статуса Dellin |
| --- | --- |
| `delivered` | доставлен, выдан, вручен, завершен, delivered, completed |
| `returned` | возврат, returned |
| `cancelled` | отмен, cancel |
| `failed` | утеря, повреждён, отказ, failed, lost, damaged |
| `in_transit` | в пути, перевозка, транзит, прибыл, на терминале, in transit, in_transit, transit, arrived |
| `shipped` | забран, отправлен, погружен, машина на адресе, shipped, picked, dispatched |
| `preparing` | ожидается забор, новый, создан, принят, обработан, preparing, processing, new, created |

Неизвестный или пустой статус даёт `null`: компонент не создаёт событие, MS3 отвечает **400**.

Поля события берутся из JSON-тела с альтернативными именами:

| Поле события | Ключи JSON-тела |
| --- | --- |
| `orderId` | `order_id`, `ms_order_id`, `external_order_id`, `orderId` (положительное целое) |
| `externalId` | `request_id`, `order_number`, `orderNumber`, `doc_id`, `uuid`, `external_id` |
| `trackingNumber` | `tracking_number`, `trackingNumber`, `barcode`, `waybill_number`, `number` |
| `providerEventId` | `event_id`, `eventId`, `uuid`, `id` |

Создаётся `ShipmentWebhookEvent(eventType: $status, orderId, externalId, trackingNumber, providerEventId, carrier: 'dellin', payload)`.

## Пример полезной нагрузки

Иллюстративный JSON с ключами из таблицы выше. Реальный формат смотрите в документации Dellin.

```json
{
  "event_id": "evt-123",
  "status": "shipped",
  "order_id": 42,
  "request_id": "dellin-request-123",
  "tracking_number": "12345678"
}
```

## Вкладка «Деловые линии» в заказе

Плагин **ms3Dellin Manager order tab** работает на событии `msOnManagerCustomCssJs` только на странице заказа (`page=order`). Он регистрирует Vue-вкладку в `window.MS3OrderTabsRegistry` (`type: 'vue'`) после сохранения заказа и загружает данные действием `order_dellin_summary`. Без VueTools выводится сообщение `ms3dellin_vuetools_required`.

Вкладка показывает **только сводку** по данным `order_dellin_summary`:

- **Доставка**: способ доставки и `dellin_mode`, КЛАДР/индекс получателя, отправление (КЛАДР из настроек), тариф Dellin, терминалы отправления и получения.
- **Адрес доставки**: индекс, город, адрес.
- **Вес и стоимость**: вес заказа и стоимость доставки.

Для нового заказа или заказа без доставки Dellin плагин выводит `ms3dellin_order_tab_not_applicable`. Вкладка не показывает отгрузки, страховую сумму, объём, габариты и кнопки опроса.

![Вкладка «Деловые линии» в карточке заказа: доставка, адрес, вес и стоимость, терминал](/components/ms3dellin/screenshots/order-dellin-tab.png)

## CMP (Extras → Деловые линии)

CMP на Vue 3 + PrimeVue требует VueTools. В верхней карточке есть кнопка **Очистить кэш** (очищает партицию `ms3dellin`). Три вкладки:

### Тестовый расчёт

Проверка API без оформления заказа. Поля: КЛАДР отправления (по умолчанию `ms3dellin_derival_point`), КЛАДР назначения (обязательно), вес (г), длина/ширина/высота (см, опционально), ID доставки MS3 (опционально), ID терминалов отправления и назначения (опционально).

Кнопка **Рассчитать** вызывает действие `test_calculate`. Таблица результата: услуга, стоимость, срок.

![CMP ms3Dellin: вкладка «Тестовый расчёт»](/components/ms3dellin/screenshots/cmp-test-tab.png)

### Журнал запросов

Содержимое `core/cache/ms3dellin_requests.log`: дата, откуда, куда, вес, габариты (см), ответ, время (мс), режим API. Кнопка **Очистить журнал** удаляет файл. При выключенном логировании CMP показывает подсказку включить `ms3dellin_log_enabled`.

![CMP ms3Dellin: вкладка «Журнал запросов»](/components/ms3dellin/screenshots/cmp-log-tab.png)

### Справочники

Краткие ссылки на документацию Dellin: код, название, категория. Кнопка **Обновить подсказки** перезагружает данные, есть фильтр по названию. Полные справочники находятся в личном кабинете [dev.dellin.ru](https://dev.dellin.ru/).

![CMP ms3Dellin: вкладка «Справочники»](/components/ms3dellin/screenshots/cmp-dictionary-tab.png)

## Миграция с ms3Dellin2

ms3Dellin **не наследует** код ms3Dellin2: это новая реализация для MODX 3 / MiniShop3 1.15+.

| Возможность ms3Dellin2 | ms3Dellin |
| --- | --- |
| Платформа | MODX 3 + MiniShop3 (с MS2 «из коробки» не совместим) |
| Четыре сценария адрес/терминал | Четыре отдельные доставки MS3 с `dellin_mode` в `properties` |
| Локальные таблицы терминалов и точек | Нет: справочник внешний (dev.dellin.ru), список терминалов через API `get_terminals` |
| Карта | КЛАДР: `tplDellinMap` + Яндекс.Карты 2.1; терминалы: официальный iframe Dellin |
| GeoLocation | `&pointName` у `ms3Dellin.Order` → сессия `ms3dellin_point_name`; опционально GeoLocation2 (`&geoLocation2=1`) |
| Сниппеты заказа/товара | `ms3Dellin.Order`, `ms3Dellin.Product.cost` |
| События запроса/ответа калькулятора | `ms3DellinOnBeforeRequest`, `ms3DellinOnAfterRequest` |
| Событие `ms3DellinOnGetProductOption` | Нет: в MS3 другая модель опций, логику переносите в свои плагины |
| Сохранение данных доставки в заказ | Через выбранный метод, сессию и поля адреса MS3; ID терминалов сохраняет плагин `ms3Dellin Order terminals` при `ms3dellin_terminal_persist_enabled` |

При обновлении с MODX 2 → 3 установите ms3Dellin как новый пакет: старые настройки `msdellin_*` автоматически не мигрируют, значения переносите вручную.

## Диагностика вебхуков

| Проблема | Проверка |
| --- | --- |
| `401 Unauthorized` | В `properties` доставки есть `secret` / `secret_key` / `webhook_secret`? Приходит заголовок подписи (`X-Dellin-Signature` и т.п.)? Подпись считается по сырому телу? |
| `400 Bad Request` | Тело — валидный JSON? `parseWebhook()` распознаёт статус в теле запроса (см. таблицу маппинга)? |
| `404 Not Found` | `ms3_shipment_enabled = Да`? `delivery_id` существует и имеет класс `DellinDelivery`? URL соответствует маршруту `/api/v1/delivery/webhook/{delivery_id}`? |
| Статус заказа не меняется | Отгрузка для заказа создана и связана с ним? Статус отгрузки обновился? Правила смены статуса заданы в самой MiniShop3? |

ms3Dellin не пишет вебхуки в `ms3dellin_requests.log` (журнал ведёт только калькулятор). Ошибки проверки секрета смотрите в журнале ошибок MODX.
