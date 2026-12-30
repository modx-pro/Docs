---
title: FAQ
description: Частые вопросы и диагностика ms3Dellin — виджет без методов, неверный КЛАДР, пустые тарифы, ошибки вебхуков
---

# FAQ

Только диагностика. Настройки: [Системные настройки](settings), чекаут: [Чекаут](checkout), терминалы: [Терминалы](terminals), вебхуки: [Вебхуки и менеджер](integration).

## Виджет не показывает методы

1. Задайте в настройках **`ms3dellin_derival_point`** и режим **`ms3dellin_api_mode`** с корректными **`ms3dellin_app_key`** (и `ms3dellin_login`/`ms3dellin_password` для `session_v2`).
2. Введите на чекауте **код пункта назначения**, который принимает API: **почтовый индекс РФ (6 цифр)** или **КЛАДР населённого пункта (11–25 цифр)** в поле **`dellin_kladr`** (имя из **`ms3dellin_arrival_kladr_field`**) и/или в поле **`index`** (см. [Чекаут](checkout)).
3. Подключите **`[[!ms3Dellin]]`**, чанки статуса и методов внутри **одной** обёртки `.ms3dellin__wrapper` с **`data-msdl-widget`**.
4. Проверьте консоль браузера: ошибок нет, запрос к `connector.php` отвечает JSON. Ответ **`invalid_arrival_kladr`** означает неверную длину или состав строки (после нормализации остаются только цифры).
5. Выберите способ доставки Dellin: при других доставках виджет скрыт.

## «Укажите код КЛАДР…» / неверный адрес

Виджет показывает текст ключа `ms3dellin_error_no_kladr`: «Укажите код КЛАДР населённого пункта (поле dellin_kladr) или почтовый индекс (6 цифр)».

Причины:

- поле `dellin_kladr` пустое, а поля индекса на странице нет или оно пустое;
- введённая строка не проходит нормализацию: после удаления нецифровых символов длина не 6 и не 11–25;
- КЛАДР/индекс не найден в справочнике Dellin (текст `ms3dellin_error_dellin_arrivalpoint`).

Решение:

- заполните поле индекса или КЛАДР;
- при необходимости включите автоподстановку КЛАДР через **mxDadata** (`ms3dellin_resolve_kladr_mxdadata = 1`), см. ниже;
- проверьте КЛАДР на [dev.dellin.ru](https://dev.dellin.ru/).

## Ошибка `invalid_derival_point`

Пункт отправления `ms3dellin_derival_point` не проходит валидацию.

- Значение должно быть 6-значным индексом или КЛАДР НП 11–25 цифр.
- Для 6-значного индекса убедитесь, что в справочнике Dellin есть населённый пункт с этим индексом.
- Для КЛАДР 11–25 цифр нужен код населённого пункта, а не улицы или дома.

Виджет при этом показывает текст `ms3dellin_error_dellin_derival`.

## Тарифы пустые / «Нет доступных тарифов»

Ответ коннектора `calculate` содержит `empty_reason`:

| `empty_reason` | Что проверить |
| --- | --- |
| `invalid_arrival_kladr` | Код прибытия: 6 цифр индекса или КЛАДР 11–25. |
| `invalid_derival_point` | `ms3dellin_derival_point` (см. выше). |
| `terminal_selection_required` | Для терминального способа доставки не выбраны терминалы. |
| `unknown_empty_check_derival_and_log` | Пара КЛАДР не обслуживается, превышены лимиты веса/габаритов или API не вернул тарифы. Проверьте журнал. |

Дополнительно:

- публичный калькулятор v1 не выдаёт тарифы для части направлений: попробуйте `session_v2` (нужны `login`/`password`);
- ответ API с ошибкой (`dellin_errors`) виден в журнале при `ms3dellin_log_enabled`.

## Оформление остановлено: «Доставка не рассчитана» {#order-blocked}

Если для выбранной доставки Dellin не вернулся тариф с положительной стоимостью, пакет не даёт оформить заказ:

- на витрине плагин **ms3Dellin Delivery** на событии `msOnSubmitOrder` возвращает текст `ms3dellin_error_cost_not_calculated` («Доставка не рассчитана. Оформление заказа остановлено.»);
- при создании заказа в менеджере та же проверка работает на `msOnBeforeMgrCreateOrder`;
- виджет показывает этот текст в строке статуса, а вкладка заказа — предупреждение `ms3dellin_order_tab_cost_not_calculated`.

Добейтесь ненулевого тарифа: проверьте КЛАДР, `ms3dellin_derival_point`, `app_key`, режим API и выбор терминалов по таблице `empty_reason` выше.

## Вебхук возвращает `401 Unauthorized`

1. Проверьте, что в **MiniShop3 → Настройки → Доставки → {Dellin} → Properties** есть непустое поле `secret` / `secret_key` / `webhook_secret`.
2. URL вебхука в ЛК Dellin указывает на **`https://ваш-сайт.ru/api/v1/delivery/webhook/{delivery_id}`** с правильным `delivery_id`.
3. Сервер получает заголовок подписи (`X-Dellin-Signature`, `X-Signature` или `X-Webhook-Signature`) и считает подпись по сырому телу запроса.

Секрет укажите только вручную в properties доставки: пакет не сохраняет его из ответов API. Если секрет пуст, в журнале ошибок MODX будет строка `[ms3Dellin] Webhook secret не задан: ...`.

## Вебхук возвращает `400 Bad Request`

Одна из причин:

- тело запроса не JSON;
- `parseWebhook()` не распознал статус в теле запроса и вернул `null`. Проверьте поля `status` / `state` / `order_status` / `requestStatus` / `status_name` / `statusName` и таблицу маппинга в [Вебхуках](integration).

## Вебхук возвращает `404 Not Found`

1. `ms3_shipment_enabled = Да` в системных настройках MS3.
2. `delivery_id` из URL существует и его класс реализует `ShipmentProviderInterface` (у Dellin это `DellinDelivery`).
3. URL совпадает с маршрутом `POST /api/v1/delivery/webhook/{delivery_id}` (маршрут регистрирует сама MiniShop3).
4. MiniShop3 версии 1.15+.

## Статус заказа не меняется при вебхуке

1. `ms3_shipment_enabled = Да`.
2. Для заказа создана отгрузка (`msShipment`) и она связана с заказом.
3. Статус отгрузки обновился (ответ вебхука не 400).
4. Правила смены статуса заказа настроены в самой MiniShop3: `ShipmentLifecycleService` обновляет отгрузку, а `OrderStatusService` меняет статус заказа.

Вебхуки не попадают в `ms3dellin_requests.log`: журнал ведёт только калькулятор.

## Карта КЛАДР не загружается

1. Включите `ms3dellin_map_enabled = 1`.
2. Задайте **`ms3dellin_yandex_map_api_key`** (ключ Яндекс.Карт JS API 2.1). Без ключа сниппет `ms3Dellin` не подключает `dellin-map.js`.
3. Разрешите в CSP сайта `script-src` на `api-maps.yandex.ru`.
4. Выведите чанк `tplDellinMap` внутри `.ms3dellin__wrapper` и не отключайте карту параметром `&map=0`.
5. Учтите: при выбранной терминальной доставке настройка `ms3dellin_hide_kladr_map_for_terminal_delivery` скрывает карту КЛАДР (это норма).

## Терминалы не загружаются / список пуст

1. Выберите доставку с `dellin_mode`: `door_terminal`, `terminal_door` или `terminal_terminal`.
2. Введите валидный КЛАДР/индекс прибытия.
3. Заполните поле города (`city` / `order[data][city]` или `&arrivalCitySelector`): по нему сервер фильтрует список.
4. Включите `ms3dellin_terminal_ui_enabled = 1`.
5. Разрешите в CSP `frame-src` на `dev.dellin.ru` для iframe карты терминалов.
6. Для `terminal_door` / `terminal_terminal`: укажите `&derivalCity=`, если `ms3dellin_derival_point` — это индекс.
7. Для селекта прибытия можно включить `&terminalsRequireArrivalCity=1`, чтобы не запрашивать список до заполнения города. На селект отправления параметр не влияет.

Тексты ошибок: `ms3dellin_terminals_need_kladr`, `ms3dellin_terminals_need_derival`, `ms3dellin_terminals_need_city`, `ms3dellin_terminals_no_match_city`, `ms3dellin_terminals_empty`.

## Автоподстановка КЛАДР через mxDadata не работает

1. Установите пакет **mxDadata** и включите его (`mxdadata_enabled = 1`).
2. Укажите в mxDadata **`mxdadata_api_token`** (непустой).
3. Включите `ms3dellin_resolve_kladr_mxdadata = 1` (или `&resolveKladrMxDadata=1` в сниппете).
4. Заполните в форме заказа **город** и **6-значный индекс**: только тогда виджет запрашивает подсказку и подставляет КЛАДР НП.
5. Задержка не мешает: `&resolveKladrDebounceMs` не меньше 200, по умолчанию 500 мс.

Ответ коннектора `resolve_kladr` содержит поле `reason`:

| `reason` | Причина |
| --- | --- |
| `disabled` | Автоподстановка выключена настройкой или параметром сниппета. |
| `no_mxdadata` | Пакет mxDadata не установлен. |
| `mxdadata_off` | mxDadata выключен. |
| `invalid_input` | Нет города или индекс не 6 цифр. |
| `no_dadata_token` | В mxDadata не задан API-токен DaData (`mxdadata_api_token`). |
| `query_too_short` | Слишком короткий запрос. |
| `rate_limit` | Ограничение DaData (HTTP 429), повторите позже. |
| `suggest_error` | Ошибка запроса подсказок DaData. |
| `no_suggestions` | DaData не вернула варианты. |
| `no_kladr_in_suggestions` | В вариантах нет КЛАДР населённого пункта. |
| `cache` | Успешный ответ из кэша (не ошибка). |

Пустой `reason` при `success: true` означает свежий успешный ответ.

## Ошибка установки: `Package provider not found`

Пакет платный, его распространяет **modstore.pro**. Подключите провайдер в **Extras → Installer → Download Extras**, затем обновите список пакетов.

## «Dellin - от адреса до адреса» создано несколько раз

`ms3dellin_sync_delivery_methods()` при установке/обновлении ищет доставку по `dellin_mode` и не создаёт дубликаты. Если дубликаты всё же есть, удалите лишние вручную в **MiniShop3 → Настройки → Доставки**. ID доставок используются в `ms3dellin_delivery_id` (через запятую) и в URL вебхука. Подробнее: [Синхронизация доставок](settings).

## Где смотреть логи

1. Включите `ms3dellin_log_enabled = 1`.
2. Файл: `core/cache/ms3dellin_requests.log`.
3. Формат: одна строка на запрос `Y-m-d H:i:s<TAB>{JSON}` с полями `api` (`dellin_calculator`), `from`, `to`, `weight`, `url`, `request`, `response`, `time_ms`. В записи маскируются пароль, `appKey` / `appkey` и `sessionID` (значения заменяются на `***`). CMP дополнительно маскирует старые строки журнала при чтении. Записи больше 150000 байт сохраняются как `{_truncated: true, original_bytes, preview}`.

Очистка: кнопка **Очистить журнал** в CMP (действие `clear_log`) удаляет файл. Очистка кэша (кнопка **Очистить кэш**, действие `clear_cache`) удаляет партицию `ms3dellin` и журнал не трогает.

## Выбранный тариф залип или не сбрасывается

При смене способа доставки `dellin.js` вызывает `clear_checkout`: действие сбрасывает метод, ID терминалов и КЛАДР населённого пункта в сессии. Вручную: `window.ms3Dellin.clearDellinCheckoutSession()` или POST `action=clear_checkout` на коннектор.
