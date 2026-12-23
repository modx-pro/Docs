---
title: Доставка
description: Тарифы YCP, публичный формат delivery_options и расчёт сроков
---

# Доставка

Яндекс запрашивает тарифы отдельно: `POST /api/v1/checkout/delivery/options`. `basket/check` считает только товары.

Кабинет Яндекса тариф не считает. Ответ собирает пакет, затем плагин на сайте может его заменить.

```mermaid
flowchart TB
  Req["Запрос delivery/options"] --> Addr["ms2ycpOnResolveAddress"]
  Addr --> Base["Слоты, даты и cost"]
  Base --> Plugin["ms2ycpOnDeliveryOptions"]
  Plugin --> Pub["delivery_options"]
```

## Слоты по умолчанию

Настройки `delivery_courier_id` / `delivery_pickup_id` — id активных `msDelivery`.

| Настройка | type в ответе |
|-----------|----------------|
| `msyandexcommerce_delivery_courier_id` > 0 | `courier` |
| `msyandexcommerce_delivery_pickup_id` > 0 | `pickup` |

Один и тот же id `msDelivery` в обеих настройках даёт два option с разными `type` и одинаковым `id`.

Если оба id = 0, в ответ попадают все активные `msDelivery` с `type=courier`.

Неактивный или отсутствующий `msDelivery` пакет пропускает. Если после фильтра список пуст, ответ `422 NO_DELIVERY`.

## Стоимость по умолчанию

Пакет вызывает `Ms2Gateway::calculateDeliveryCost($deliveryId, $cartCost, $weight)`:

1. Берёт активный `msDelivery`.
2. Если `free_delivery_amount` > 0 и сумма корзины ≥ порога, цена 0.
3. Иначе `price` (число или процент от корзины) плюс `weight_price * weight`.

Живой корзины `$ms2->order` нет. Класс доставки и его `getCost()` пакет не вызывает.

Стоимость уходит в публичный ответ в рублях: поле `cost` (float). Копеек в ответе нет.

Адрес для расчёта и заказа: `InboundNormalizer::addressForMs2()`.

## Сроки

В miniShop2 дат нет. Пакет не добавляет `getDates()`.

Календарные дни (не рабочие):

| Ключ | По умолчанию | Смысл |
|------|--------------|--------|
| `msyandexcommerce_delivery_offset_days` | `0` | Сдвиг старта от сегодня |
| `msyandexcommerce_delivery_days_min` | `1` | Дней после старта до `date_from` |
| `msyandexcommerce_delivery_days_max` | `3` | Дней после старта до `date_to` |

Формула: `start = сегодня + offset`, затем `date_from = start + min`, `date_to = start + max`. Если max < min, пакет поднимает max до min.

Пример при «сегодня» = 2026-09-23, offset `0`, min `1`, max `3`: `date_from` = `2026-09-24`, `date_to` = `2026-09-26`.

Внутри пакет хранит даты как `date_from` / `date_to`, а в публичный ответ отдаёт их как `delivery_date_interval.start_interval.date` и `end_interval.date`. Часовой пояс берётся из `delivery_time_zone` (по умолчанию `3`).

## Список дат из плагина {#plugin-dates}

Плагин может положить в option поле `dates`: массив строк `Y-m-d`. Поле необязательное.

| Правило | Поведение |
| --- | --- |
| `dates` и `date_from` / `date_to` в одном option | список дат важнее интервала |
| Невалидная дата, дубликат | отбрасывается, список сортируется |
| Больше 31 даты | остаются первые 31 после сортировки |
| Пустой список или ни одной валидной даты | option пропадает. Если вариантов не осталось, ответ `422 NO_DELIVERY` |
| Нечисловой `id` | option не разбивается, `dates` в ответ не попадает |
| Курьер и самовывоз | у каждого option свой список |

Если `dates` задан, каждый день становится отдельным option с id `«id_msDelivery:ГГГГ-ММ-ДД»`, даже при выключенном `delivery_split_days`. Так убирают праздники из середины графика. В JSON для Яндекса `dates` не уходит. Рецепт: [plugins](plugins#skip-holidays).

## Публичный формат option

```json
{
  "id": "5",
  "cost": 350,
  "delivery_date_interval": {
    "start_interval": { "date": "2026-09-24" },
    "end_interval": { "date": "2026-09-26" },
    "time_zone": 3
  }
}
```

| Поле | Кто ставит | Замечание |
| --- | --- | --- |
| `id` | пакет / плагин | строка. Нужен, иначе строка отбрасывается |
| `cost` | пакет / плагин | рубли, float |
| `delivery_date_interval.start_interval.date` | пакет / плагин | `Y-m-d` |
| `delivery_date_interval.end_interval.date` | пакет / плагин | `Y-m-d` |
| `delivery_date_interval.time_zone` | пакет / плагин | число из `delivery_time_zone` или плагина |

Плагин может прислать стоимость как `cost` или `price`. Оба значения трактуются как рубли, `price` пакет переименовывает в `cost`. Поле `time` в интервалах добавляется, если плагин его задал.

Поля `title`, `type`, `currency`, `date_from` и `date_to` во внутренней строке допустимы, но в публичный ответ не попадают: он собирается только из `id`, `cost` и `delivery_date_interval`.

## Событие ms2ycpOnResolveAddress {#resolve-address-event}

Пакет вызывает событие до `ms2ycpOnDeliveryOptions` и до создания заказа в `placed`. Плагин может вернуть адрес с регионом, индексом или уточнёнными координатами. Геокодирование пакет не делает.

| Параметр | Содержание |
| --- | --- |
| `body` | Тело запроса на стадии `delivery_options`; payload сессии с телом `placed` на стадии `placed` |
| `address` | Нормализованный адрес: `receiver`, `phone`, `email`, `country`, `index`, `region`, `city`, `street`, `building`, `room`, `entrance`, `floor`, `comment`, `text_address`, `lat`, `lon` |
| `stage` | `delivery_options` или `placed` |

Вернуть адрес:

```php
$modx->event->returnedValues['address'] = $address;
```

Пакет принимает только массив и перезаписывает известные поля адреса. `null` в строковом поле пропускается: остаётся значение Яндекса. `null` в `lat` или `lon` очищает координату, число вне диапазона игнорируется. Битый возврат или ошибка плагина оставляют исходный адрес, ошибка пишется в лог. Перед вызовом события пакет очищает `returnedValues`, поэтому при нескольких плагинах останется ответ последнего.

## Событие `ms2ycpOnDeliveryOptions`

После слотов по умолчанию (уже с датами) пакет вызывает событие. Resolver регистрирует его на install/upgrade (`_build/elements/events.php`).

В менеджере: **Элементы** → **Плагины** → новый плагин → вкладка **Системные события** → `ms2ycpOnDeliveryOptions`.

Параметры (`$modx->event->params` / `$scriptProperties`):

| Ключ | Тип | Содержание |
|------|-----|------------|
| `body` | array | сырое JSON-тело Yandex |
| `address` | array | поля как у `msOrderAddress`: `receiver`, `phone`, `email`, `country`, `index`, `region`, `city`, `street`, `building`, `room`, `entrance`, `floor`, `comment`, `text_address` |
| `items` | list | `offer_id` (int), `count` (int ≥ 1) |
| `cart_cost` | float | сумма в рублях |
| `weight` | float | суммарный вес из `msProductData.weight` |
| `options` | list | текущий ответ пакета |

Как вернуть список:

```php
$modx->event->returnedValues['options'] = $options;
```

Пакет также примет `returnedValues` как сам список, если нулевой элемент содержит `id`.

Строки без `id` отбрасываются. Пустой или битый возврат пакет игнорирует и оставляет слоты по умолчанию.

Пакет сессию заказа MS2 не поднимает и `ms_CDEK2` не знает. Если классу доставки нужен `getCost()`, плагин сам собирает заглушку заказа. На create для этого есть `Ms2OrderBagStub` (`get()` по ключу).

Примеры: [plugins](plugins).
