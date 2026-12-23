---
title: Оплата
description: msPayment mapping и JWT webhook Яндекс Пэй
---

# Оплата

`payment_online_id` / `payment_cod_id` — id `msPayment`.

При `placed` в заказ пишется выбранный `payment`. Пакет **не** вызывает `msPayment->send()`. Онлайн-оплату через кассу магазина настраиваете отдельно. Яндекс Пэй в YCP приходит вебхуком на пакет.

Пакет не является форком `mspYapay`.

## Что лежит в заказе после placed

| Ключ в `msOrder.properties` | Значение |
|-----------------------------|----------|
| `ycp_session_id` | id checkout-сессии пакета |
| `ycp_external_order_id` | внешний номер из тела `placed` |

Тот же внешний номер — в `ms_yandexcommerce_sessions.external_order_id`.

## Вебхук Яндекс Пэй (`POST /v1/webhook`)

Контракт: [Yandex Pay webhook](https://pay.yandex.ru/docs/ru/custom/backend/merchant-api/webhook#oplata-zakaza).

- Тело: JWT, `Content-Type: application/octet-stream`, подпись ES256.
- JWKS: `https://pay.yandex.ru/api/jwks` (prod) или `https://sandbox.pay.yandex.ru/api/jwks` при `mode=sandbox`.
- Событие оплаты: `ORDER_STATUS_UPDATED` (`order.orderId`, `order.paymentStatus`) или `OPERATION_STATUS_UPDATED` (`operation.orderId`; `CAPTURE`+`SUCCESS` → как `CAPTURED`).

### Callback URL

URL маршрута вебхука:

```text
https://ваш-домен/assets/components/msyandexcommerce/api.php/v1/webhook
```

Что именно ждёт поле Callback URL в ЛК Яндекс Пэй (полный путь или base без `/v1/webhook`), сверяйте со [справкой Pay](https://pay.yandex.ru/docs/ru/custom/backend/merchant-api/webhook). В коде маршрут зарегистрирован как `/v1/webhook` относительно `api.php`.

Если у `mspYapay` уже стоит Callback URL на тот же хост и он ждёт `/v1/webhook` на своём base — пути конфликтуют. Для YCP Pay используйте base именно `api.php` этого пакета.

### Настройки

| Ключ | По умолчанию | Смысл |
|------|--------------|--------|
| `msyandexcommerce_yapay_webhook_enabled` | `false` | Включить приём вебхука |
| `msyandexcommerce_yapay_merchant_id` | пусто | UUID мерчанта; сверяется с `merchantId` в payload |
| `msyandexcommerce_status_paid_id` | `0` | Статус MS2 при `CAPTURED`. При `0` берётся `ms2_status_paid`, если он задан, иначе статус не меняется |

Нужны также `msyandexcommerce_enabled=true` и HTTPS (как у остального API).

### Матч заказа

`order.orderId` из JWT (то же значение, что указали при оформлении заказа в Pay):

1. Сессия по `external_order_id`.
2. Заказ по `msOrder.properties.ycp_acquiring_id`.
3. Если строка целиком цифры: сессия по `order_id`, иначе `msOrder` по `msOrder.id`.
4. Ничего не найдено: `404` + `reasonCode: ORDER_NOT_FOUND`.

До первого живого вебхука неизвестно, что именно пришлёт YCP в Pay: внешний id, `acquiring_id` или `msOrder.id`. Lookup закрывает все три варианта.

### Повторы и вебхук раньше placed

Яндекс Пэй повторяет вебхук при любом ответе кроме `200`, каждый раз с новым JWT. По документации Яндекса повторы идут с растущей паузой до 15 минут, всего 24 часа. Ответ `200` останавливает повторы.

Если заказ ещё не создан (вебхук пришёл раньше `placed`), пакет отвечает `404` + `reasonCode: ORDER_NOT_FOUND`. Ответ `200` навсегда потерял бы событие оплаты, поэтому ключ дедупа при `404` не записывается и повтор обрабатывается заново.

Своего лимита по `eventTime` пакет не вводит. Повторы останавливает Яндекс через 24 часа.

В `msyandexcommerce.log` пишется событие без заказа с полями `orderId`, `eventId`, `event`, `paymentStatus`, `eventTime`, `ageSeconds`. Уровень `warning` виден только при `log_level` = `warning` или ниже. Для `CAPTURED` без заказа у конца окна повторов пишется `error` с просьбой проверить вручную, он не зависит от уровня логов.

```mermaid
sequenceDiagram
  autonumber
  participant Y as Яндекс Пэй
  participant W as api.php /v1/webhook
  participant J as JWKS
  participant M as msOrder
  Y->>W: JWT ORDER_STATUS_UPDATED
  W->>J: verify ES256
  J-->>W: ok
  W->>W: merchantId
  W->>M: найти заказ
  alt уже ycp_pay_event_id
    W-->>Y: 200 без смены статуса
  else CAPTURED
    W->>M: properties + changeOrderStatus paid
    W->>W: ms2ycpOnPaymentNotification
    W-->>Y: 200
  end
```

### Поведение

| `paymentStatus` | Действие |
|-----------------|----------|
| `CAPTURED` | properties + `changeOrderStatus(status_paid_id)`, если id > 0 |
| остальные (`FAILED`, `REFUNDED`, …) | только properties + событие |

В `properties` пишутся: `ycp_pay_order_id`, `ycp_pay_status`, `ycp_pay_event_time`, `ycp_pay_event`, при наличии ключа — `ycp_pay_event_id`.

Успех: HTTP `200`. Ошибки JWT и ошибки до обработчика (HTTPS, слишком большое тело, DISABLED): HTTP `403` + тело `{"reasonCode":"…"}` (`FORBIDDEN` / `UNAUTHORIZED` / `TOKEN_EXPIRED`). `PAYLOAD_TOO_LARGE` и `HTTPS_REQUIRED` мапятся в `reasonCode: FORBIDDEN` (HTTP 403). Формат YCP `error.code` на `/v1/webhook` не используется.

### Идемпотентность вебхука

Ключ события: `eventId` / `event_id` из JWT, иначе SHA-256 от `event|eventTime|orderId|paymentStatus`. Первый раз пишется в `msOrder.properties.ycp_pay_event_id`. Повтор с тем же ключом → HTTP `200` без повторного `changeOrderStatus` и без повторного `ms2ycpOnPaymentNotification`.

`IdempotencyMiddleware` на `/v1/webhook` не действует — дедуп только через `ycp_pay_event_id`.

### Событие `ms2ycpOnPaymentNotification`

После обработки (и при CAPTURED, и при FAILED) пакет вызывает событие. При дедупе по `event_id` событие **не** вызывается.

Параметры: `payload`, `ms_order_id`, `pay_order_id`, `payment_status`, `event`, `event_id`, `status_changed`.

Плагин может вызвать Yapay или сменить статус сам. GET merchant order API в v1 пакет не вызывает.

## Конфликт id с Yapay

`mspYapay` ищет заказ по `externalId` = `msOrder.id`.

У YCP внешний номер — `properties.ycp_external_order_id`. Если нотификация уйдёт в Yapay с номером Яндекса, Yapay заказ не найдёт. Этот пакет матчит через сессию / numeric id сам.
