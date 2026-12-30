---
title: Интеграция и сценарии
description: Webhook PayMaster, поток оплаты, вкладка заказа, чеки 54-ФЗ
---

# Интеграция msp3Paymaster

Шаги установки: [Быстрый старт](quick-start).

## API и код

| Метод PayMaster | Назначение |
| --- | --- |
| `POST /api/v2/invoices` | Счёт. Ответ содержит `paymentId` и ссылку на оплату. Заголовок `Idempotency-Key`. |
| `GET /api/v2/payments/{id}` | Статус платежа (sync на вкладке и проверка webhook). |
| `PUT /api/v2/payments/{id}/confirm` | Capture (финализация авторизованного платежа). Метод есть в `ApiClient`, в пакете не подключён к вкладке. |
| `PUT /api/v2/payments/{id}/complete` | Завершение платежа с внешним подтверждением (3DS). Метод есть в `ApiClient`, в пакете не подключён. |
| `PUT /api/v2/payments/{id}/cancel` | Отмена платежа. Вызывается из вкладки заказа (`mgr/cancel`). |
| `POST /api/v2/refunds` | Возврат по `paymentId`. |
| `GET /api/v2/refunds/{id}` | Состояние возврата. |
| POST JSON на `webhook.php` | Уведомление об оплате. |

Класс: `Msp3Paymaster\Payment\PaymasterPayment`.

## Webhook

### События пакета

- **`msp3PaymasterOnPrepareReceiptItem`** — изменить объект позиции чека (`$params['item']`) перед отправкой в PayMaster.
- **`msp3PaymasterOnProviderEvent`** — вызывается при webhook неизвестного типа после успешной проверки. В `payload` передаётся массив данных события.

Оба события резолвер регистрирует в MODX при установке и обновлении и удаляет при удалении пакета.

В кабинете PayMaster один URL уведомлений:

```text
https://ваш-домен.ru/assets/components/msp3paymaster/webhook.php
```

Требования: HTTPS, без Basic Auth и редиректов. Кабинет обычно шлёт JSON, но `webhook.php` принимает и `application/x-www-form-urlencoded`. Ядро MiniShop3 ждёт JSON по `/api/v1/payment/webhook/{id}`. Этот маршрут подходит для PayMaster, если кабинет умеет несколько URL.

### Проверка подписи

Кабинет может присылать подпись. Пакет ищет её в заголовках `X-Signature`, `X-Webhook-Signature`, `Signature` или в поле `signature` JSON. Префикс `sha256=` отбрасывается. Подпись проверяется как HMAC-SHA256 по сырому телу (`PaymentWebhookHmac::verify`); при несовпадении — как base64-дайджест.

Если подписи нет, пакет сверяет уведомление с API PayMaster: `GET /api/v2/payments/{id}` или `GET /api/v2/refunds/{id}` для возвратов. Сверяются сумма (точность 0.009), валюта и статус. Статусы сравниваются по рангу: уведомление не может опережать состояние провайдера.

### Как проходит оплата

```mermaid
flowchart LR
  Buyer[Покупатель]
  MS3[MiniShop3]
  Pkg[msp3Paymaster]
  PM[PayMaster]
  Buyer -->|оформление| MS3
  MS3 -->|send| Pkg
  Pkg -->|POST invoices| PM
  PM -->|paymentId и url| Pkg
  Pkg -->|redirect| MS3
  Buyer -->|оплата на странице| PM
  PM -->|JSON webhook| Pkg
  Pkg -->|lifecycle| MS3
```

`send()` возвращает `payment_link`, `payment_id`, `external_id`, `currency`. `external_id` равен `paymentId`. Дополнительно вызывается `lifecycle->initiate()` с `external_id = paymentId`: процессоры возврата и отмены получают id платежа. Ядро в `recordAttemptFromSend()` сохраняет только `payment_link`.

```text
{
  "redirect": "https://paymaster.ru/...",
  "payment_link": "https://paymaster.ru/...",
  "payment_id": "12769",
  "external_id": "12769",
  "currency": "RUB",
  "order_id": 42,
  "order_num": "00042",
  "msorder": "uuid-..."
}
```

Суммы передаются в **рублях с копейками** (`amount.value` — десятичное число, например `19.99`).

Пока счёт открыт, повторный вызов `send()` для того же заказа использует тот же `Idempotency-Key` и возвращает существующую ссылку. После отказа, отмены или истечения `invoice.expires` ключ меняется, и PayMaster создаёт новый счёт. Предыдущую открытую попытку пакет закрывает как отменённую.

### Статусы PayMaster

| PayMaster | MiniShop3 |
| --- | --- |
| `Settled`, `Paid` | `paid` |
| `Authorized` | `authorized` |
| `Cancelled` | `cancelled` |
| `Rejected` | `failed` |
| `Confirmation`, `Pending` | `pending` |
| refund `Success` | `refunded` / `partially_refunded` |

Повтор того же `providerEventId` не ломает заказ: lifecycle дедуплицирует события.

Пакет не пишет `status_id`. Статус заказа после оплаты, отказа и возврата задают настройки MiniShop3: `ms3_status_paid`, `ms3_payment_on_failed_status`, `ms3_payment_on_refunded_status`.

### Ответ webhook

`webhook.php` отвечает JSON `{success, message}` с HTTP-кодами:

| Код | Причина |
| --- | --- |
| 200 | Событие применено, неизвестный тип (ignored), попытка не найдена (unmatched). |
| 400 | Пустое тело или невалидный payload (нужен JSON или form-urlencoded). |
| 401 | Проверка подписи или сверка с API не прошла. |
| 409 | Конфликт перехода статусов в lifecycle. |
| 500 | Сервис `ms3_payment_lifecycle` не зарегистрирован. |

```json
{"success": true, "message": "applied"}
```

Неизвестный тип события после валидной подписи: пакет отвечает 200 `ignored` и вызывает событие `msp3PaymasterOnProviderEvent`.

## Возвраты

Вкладка заказа вызывает `RefundProcessor`:

1. Проверяет, что попытка в статусе `paid` или `partially_refunded`.
2. Сумму берёт из формы. Пустое или нулевое значение означает полный остаток попытки. Запятая читается как десятичный разделитель, нечисловой ввод отклоняется ошибкой `err_refund_amount_invalid`, а не превращается в полный возврат. Сумма больше остатка отклоняется до запроса к API.
3. `POST /api/v2/refunds` с `paymentId`, `amount.value`, `amount.currency` и `Idempotency-Key`.
4. Сохраняет в payload попытки `refund_request_id`, `refund_amount` и `refund_reason`. Отдельного поля причины в `POST /api/v2/refunds` нет, поэтому причина хранится только в попытке.
5. Сразу проверяет состояние `GET /api/v2/refunds/{id}`. Если статус не `Success` и не `Rejected`, возврат остаётся в обработке и вкладка показывает `err_refund_processing`. Повторное нажатие и Sync опрашивают сохранённую заявку, но новый возврат не создают.
6. При `Success` вызывает `lifecycle->refund()` и очищает `refund_request_id`. При `Rejected` пакет очищает заявку и сообщает об отказе.

Возврат из `pending` или `authorized` блокируется до оплаты или capture — это правило MiniShop3.

## Вкладка заказа

Плагин добавляет вкладку через `MS3OrderTabsRegistry` на событии `msOnManagerCustomCssJs`, `page=order`. Handler получают через `PaymentService::loadPaymentHandler`. Ключ вкладки `paymaster`, позиция 20; на странице создания заказа вкладка скрыта.

Запросы идут в `assets/components/msp3paymaster/connector.php` с параметром `action`:

| `action` | Назначение |
| --- | --- |
| `mgr/getlist` | Список попыток оплаты и сохранённая ссылка. |
| `mgr/refund` | Возврат. |
| `mgr/cancel` | Отмена платежа у провайдера. |
| `mgr/sync` | Синхронизация с API PayMaster. |

Права: чтение — `msorder_save` / `msorder_view` / `edit_document`; запись — `msorder_save` / `edit_document`. Требуется сессия менеджера.

### Ограничения Refund

| Статус попытки | Возврат | Сообщение lexicon |
| --- | --- | --- |
| `PENDING` | ❌ | `msp3paymaster.err_refund_pending` |
| `AUTHORIZED` (холд) | ❌ | `msp3paymaster.err_refund_hold` |
| `REFUNDED` | ❌ | `msp3paymaster.err_refund_done` |
| `PAID` | ✅ | — |
| `PARTIALLY_REFUNDED` | ✅ | — |

### Поведение Sync без полной конфигурации

Если `token` пуст (`isConfigured()` ложно), кнопка **Sync** возвращает `success` со списком локальных попыток и нотой `msp3paymaster.err_not_configured`. Запросы к PayMaster не отправляются.

Для попыток в статусе `refunded` или `partially_refunded` Sync не применяет статус платежа из `GET /payments/{id}`: PayMaster после возврата продолжает отдавать `Settled`, и попытка не должна откатываться в `paid` или `pending`. Вместо этого Sync проверяет сохранённую заявку возврата и проводит возврат через lifecycle, если провайдер вернул `Success`.

### Поведение Cancel

Отмена блокируется для статусов `paid`, `partially_refunded`, `cancelled`, `refunded`, `failed`. Иначе вызывается `PUT /api/v2/payments/{id}/cancel`, затем `lifecycle->markCancelled()`.

## Чеки 54-ФЗ

При включённой `msp3paymaster_payment_receipt` и непустом email покупателя в запрос создания счёта уходит блок `receipt`:

- `client`: `email`, при наличии — `phone`.
- `items`: `name`, `quantity`, `price`, `sum`, `vatType`, `paymentSubject`, `paymentMethod`.
- Позиции строятся из `msOrderProduct` + доставка (`Delivery`). Суммы выравниваются по `cost` заказа (последняя позиция получает разницу).
- `paymentSubject` товара — `Commodity`, доставки — `Service`.
- Событие `msp3PaymasterOnPrepareReceiptItem` правит позицию товара до отправки. Для строки доставки событие не вызывается.

Без email покупателя блок `receipt` не отправляется, счёт создаётся.

## Разбор сбоев

### Payment is not configured

Пустой `token`. `webhook_secret` нужен только для HMAC-подписи; без него уведомления проверяются через API PayMaster.

### Webhook 401 Unauthorized

Не прошла проверка webhook. Если кабинет присылает подпись — проверьте, что `webhook_secret` совпадает с секретом кабинета и что HMAC считается по сырому телу без переформатирования JSON. Если подписи нет, пакет не смог подтвердить платёж через API: проверьте `token`, `merchant_id` и доступность `paymaster.ru`.

### Webhook 400 Invalid JSON

`webhook.php` ждёт JSON. Form POST обрабатывайте отдельным скриптом или используйте маршрут ядра.

### Возврат: дождитесь webhook

Попытка ещё `pending`. Сначала paid-событие или capture. Это правило MiniShop3.

### Тестовый режим

По умолчанию включён. В тестовом режиме запросы идут с `testMode: true` (валюта остаётся `RUB`). Перед боем выключите `msp3paymaster_test_mode` и заполните боевой `token`.

### Процессоры без id провайдера

Ядро сохранило только `payment_link`. Пакет вызывает `initiate()` в `send()` с `external_id = paymentId`; если create вернул дополнительные id, они попадут в payload через `persistCreateExtras()`.
