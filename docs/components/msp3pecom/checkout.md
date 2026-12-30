---
title: Чекаут и виджет
description: Сниппет msp3pecom, чанк tplMsp3pecom и публичные маршруты Web API для выбора отделения и тарифа
---

# Чекаут и виджет

## Сниппет msp3pecom

Вставьте вызов внутрь формы заказа MiniShop3:

::: code-group

```modx
[[msp3pecom]]
[[msp3pecom? &tpl=`tplMsp3pecom`]]
```

```fenom
{'msp3pecom' | snippet}
{'msp3pecom' | snippet : ['tpl' => 'tplMsp3pecom']}
```

:::

| Параметр | По умолчанию | Назначение |
| --- | --- | --- |
| `tpl` | `tplMsp3pecom` | Чанк виджета |

Сниппет подключает `assets/components/msp3pecom/css/web/msp3pecom.css` и `js/web/msp3pecom.js`, пишет конфигурацию в `window.msp3pecomConfig` и выводит чанк с плейсхолдерами `warehouse_id` и `tariff` из текущего черновика заказа.

## Чанк tplMsp3pecom

```html
<div class="msp3pecom" data-msp3pecom-widget>
    <div class="msp3pecom__status" data-msp3pecom-status></div>
    <div class="msp3pecom__section">
        <div class="msp3pecom__title">[[%msp3pecom_warehouse_title]]</div>
        <div class="msp3pecom__warehouses" data-msp3pecom-warehouses></div>
    </div>
    <div class="msp3pecom__section">
        <div class="msp3pecom__title">[[%msp3pecom_tariff_title]]</div>
        <div class="msp3pecom__methods" data-msp3pecom-methods></div>
    </div>
    <input type="hidden" name="pecom_warehouse_id" value="[[+warehouse_id]]" data-msp3pecom-warehouse-input>
    <input type="hidden" name="pecom_tariff" value="[[+tariff]]" data-msp3pecom-tariff-input>
</div>
```

| Плейсхолдер | Содержимое |
| --- | --- |
| `warehouse_id` | Выбранный склад ПЭК из `pecom_warehouse_id` черновика |
| `tariff` | Выбранный тариф из `pecom_tariff` черновика |

Атрибуты `data-msp3pecom-*` связывают чанк с виджетом. При замене чанка сохраняйте их.

## Как работает виджет

1. Скрипт находит активные способы доставки с классом `Ibochkarev\Msp3Pecom\...` и получает их id в `window.msp3pecomConfig.deliveryIds`.
2. Виджет показывается, когда выбран один из этих способов доставки. Если активных способов ПЭК нет, виджет скрыт.
3. Адрес собирается из полей формы `country`, `region`, `city`, `street`, `building`, `room` или `text_address`. После изменения адреса виджет ждёт 600 мс перед запросом.
4. По адресу виджет запрашивает отделения, по выбранному складу и адресу считает тарифы.
5. Выбор склада и тарифа сохраняется в заказ: `pecom_warehouse_id` и `pecom_tariff`. Используется `window.ms3.orderAPI.add`, если он доступен, иначе скрытые поля формы с событием `change`. При смене склада тариф сбрасывается. При смене адреса тарифы пересчитываются, а склад или тариф, которых больше нет среди подходящих вариантов, очищается. После выбора тарифа вызывается `window.ms3.orderUI.updateOrderCosts`.
6. Эти же значения читает серверный расчёт доставки: `PecomDelivery::getCost()` берёт `pecom_warehouse_id` и `pecom_tariff` из свойств заказа.

Если виджет не показал отделения, проверьте, что адрес заполнен и в ПЭК обслуживается это направление. Список отделений фильтруется по весу, объёму и габаритам заказа.

```mermaid
flowchart LR
    Form["Форма заказа"] -->|"адрес, delivery_id"| Warehouses["POST /api/v1/msp3pecom/warehouses"]
    Warehouses --> Departments["Отделения ПЭК"]
    Departments -->|"выбор склада"| Calculate["POST /api/v1/msp3pecom/calculate"]
    Calculate --> Rates["Тарифы ПЭК"]
    Rates -->|"выбор тарифа"| Draft["Черновик: pecom_warehouse_id, pecom_tariff"]
    Draft --> Cost["PecomDelivery::getCost"]
    Cost --> Total["Стоимость доставки в заказе"]
```

## Публичные маршруты Web API

Виджет обращается к Web API MiniShop3 по базе `assets/components/minishop3/api.php` (переопределяется `msp3pecom_api_base_url`).

| Метод | Маршрут | Тело / параметры | Ответ |
| --- | --- | --- | --- |
| GET | `/api/v1/msp3pecom/types` | `delivery_id` | Список продуктов и тарифов ПЭК |
| POST | `/api/v1/msp3pecom/warehouses` | `address`, `delivery_id` | `zone` по адресу и ближайшие `departments` |
| POST | `/api/v1/msp3pecom/calculate` | `delivery_id`, `warehouse_id`, `address` | `rates`: `code`, `type`, `name`, `cost`, `min_days`, `max_days`, `error` |

Ответ в конверте MiniShop3: `{ success, message, data }`.

Маршруты подключаются фрагментом `core/config/ms3.routes.d/web/50-msp3pecom.php`. Защита: `CorsMiddleware` (источники из `ms3_cors_allowed_origins`), `RateLimitMiddleware` (`msp3pecom_rate_limit_attempts` в минуту) и `TokenMiddleware`.

## Коды ошибок виджета

| Ответ | Причина |
| --- | --- |
| 400 `Address is required` | Не передан адрес |
| 400 `Cart is empty` | Нет черновика заказа |
| 400 `Warehouse is not selected` | Не выбран склад, а доставка до адреса выключена |
| 400 `Delivery address is empty` | Включена доставка до адреса, но адрес пуст |
| 400 `Sender warehouse is required` | Не задан склад отправителя, а забор выключен |
| 400 `Sender address is required for pickup` | Включён забор, но адрес отправителя пуст |
| 404 `PEK delivery method not found` | Нет активного способа доставки ПЭК или передан чужой `delivery_id` |
| 502 | Ошибка API ПЭК, текст в `message` |

## Расчёт доставки в MiniShop3

Класс `Ibochkarev\Msp3Pecom\Delivery\PecomDelivery` расширяет `MiniShop3\Controllers\Delivery\Delivery` и реализует `getCost()`. Порядок расчёта:

1. Настройки берутся из `properties` способа доставки с запасным вариантом из `msp3pecom_*`. Без `api_login` и `api_key` возвращается стоимость по стандартной формуле MiniShop3.
2. Склад получателя: `pecom_warehouse_id` из черновика заказа, затем `receiver_warehouse_id`. При `delivery = true` вместо склада используется адрес доставки.
3. Стоимость считается по грузоместам позиций заказа. Тариф выбирается по `pecom_tariff` или самый дешёвый.
4. Ошибка API или таймаут пишется в журнал, а чекаут получает стандартную формулу, чтобы оформление не ломалось.

Стандартная формула используется и тогда, когда не хватает данных: не выбран склад получателя, пуст адрес доставки, включён забор без адреса отправителя или не задан склад отправителя.

## Отладка

При `debug = true` виджет пишет шаги в консоль браузера. Серверные ошибки попадают в журнал MODX и в `core/cache/msp3pecom/requests.log` (расчёт виджета). Журнал и кэш очищаются в CMP: [CMP и журнал](manager).
