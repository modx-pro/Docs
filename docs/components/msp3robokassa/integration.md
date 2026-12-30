---
title: Интеграция и сценарии
description: Webhook Robokassa, поток оплаты, вкладка заказа, чеки 54-ФЗ
---

# Интеграция msp3Robokassa

Шаги установки: [Быстрый старт](quick-start).

## API и код

| Метод Robokassa | Назначение |
| --- | --- |
| `POST /InvoiceServiceWebApi/api/CreateInvoice` | Счёт. Ответ содержит `url`, `id`, `invId`. JWT (MD5), secret `MerchantLogin:Password#1`. |
| `POST /InvoiceServiceWebApi/api/DeactivateInvoice` | Отмена неоплаченного счёта. |
| `GET /Merchant/WebService/Service.asmx/OpStateExt` | Состояние операции (XML). Сигнатура `MD5(MerchantLogin:InvoiceID:Pass2)`. |
| `POST /RefundService/Refund/Create` | Возврат. JWT (HS256), secret `Password#3`. |
| `GET /RefundService/Refund/GetState` | Состояние возврата. |
| form POST на `webhook.php?action=result/success/fail` | Уведомления. |

Класс: `Msp3Robokassa\Payment\RobokassaPayment`.

## Webhook

### События пакета

- **`msp3RobokassaOnPrepareReceiptItem`** — позволяет изменить объект позиции чека (`$params['item']`) перед отправкой в Robokassa.
- **`msp3RobokassaOnProviderEvent`** — вызывается, когда получен webhook неизвестного типа. В `payload` передаётся массив данных события.

Оба события резолвер регистрирует при установке и обновлении и удаляет при удалении пакета.

В кабинете Robokassa три URL:

- ResultURL: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=result`
- SuccessURL: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=success`
- FailURL: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=fail`

Требования: HTTPS, без Basic Auth и редиректов. ResultURL принимает form POST. Success/Fail принимают GET или POST.

### ResultURL

Robokassa шлёт form POST с `OutSum`, `InvId`, `SignatureValue` (+ опционально `Shp_*`). Пакет проверяет `MD5(OutSum:InvId:Pass2[:Shp_*])` (hex, верхний регистр). Ответ — `OK{InvId}`. Затем пакет вызывает `lifecycle->applyWebhook()` со статусом `paid`.

Попытку ищут по `external_id = InvId`. Для неизвестного `InvId` возвращается 200, чтобы провайдер не повторял запрос.

`Shp_*` параметры сортируются по ключу и добавляются к контрольной сумме в виде `Shp_key=value`.

Если включена `msp3robokassa_check_ip`, обработчик сверяет IP отправителя с белым списком Robokassa (`185.59.216.65`, `185.59.217.65`) до проверки подписи. Запрос с другого IP получает 403.

```text
OK1234567890
```

### SuccessURL / FailURL

Robokassa шлёт form GET/POST с `OutSum`, `InvId`, `SignatureValue` (+ `Shp_*`). Пакет проверяет `MD5(OutSum:InvId:Pass1[:Shp_*])`. При успехе — HTTP 302 на страницу благодарности MiniShop3 (`ms3_order_redirect_thanks_id` + `msorder={uuid}`) или на настроенный `success_url`. При ошибке — на ту же страницу с `payment_fail=1` или на `fail_url`.

SuccessURL и FailURL только перенаправляют покупателя. Источником истины о статусе оплаты является ResultURL.

### Как проходит оплата

```mermaid
flowchart LR
  Buyer[Покупатель]
  MS3[MiniShop3]
  Pkg[msp3Robokassa]
  RK[Robokassa]
  Buyer -->|оформление| MS3
  MS3 -->|send| Pkg
  Pkg -->|CreateInvoice| RK
  RK -->|url| Pkg
  Pkg -->|redirect| MS3
  Buyer -->|оплата на странице| RK
  RK -->|ResultURL form POST| Pkg
  Pkg -->|lifecycle| MS3
```

`send()` возвращает `payment_link`, `payment_id`, `external_id`, `currency`. `external_id` — это `InvId`, сгенерированный как `orderId * 1000000 + random_int(0, 999999)`.

```text
{
  "redirect": "https://auth.robokassa.ru/...",
  "payment_link": "https://auth.robokassa.ru/...",
  "payment_id": "1234567890123",
  "external_id": "1234567890123",
  "currency": "TST",
  "order_id": 42,
  "order_num": "00042",
  "msorder": "uuid-..."
}
```

Дополнительно пакет вызывает `lifecycle->initiate()` с `external_id = InvId` и payload `{payment_link, inv_id, invoice_id, expires_at, test_mode}`.

Суммы передаются в **рублях** (`OutSum` — десятичное число).

### Состояния (OpStateExt)

`GET https://auth.robokassa.ru/Merchant/WebService/Service.asmx/OpStateExt?MerchantLogin=…&InvoiceID=…&Signature=…` — сигнатура `MD5(MerchantLogin:InvoiceID:Pass2)` (hex, верхний регистр). XML namespace: `http://merchant.roboxchange.com/WebService/`.

Коды: `5` authorized, `10` cancelled, `20` hold, `50` processing, `60` refunded, `80` unknown, `100` paid. `Result.Code = 0` — операция найдена. Доступно только в боевом режиме.

### Статусы заказа

Пакет не пишет `status_id`. Статус заказа после оплаты, отказа и возврата задают настройки MiniShop3: `ms3_status_paid`, `ms3_payment_on_failed_status`, `ms3_payment_on_refunded_status`.

## Возвраты

Вкладка заказа вызывает `RefundProcessor`:

1. Проверяет, что попытка в статусе `paid` или `partially_refunded`.
2. Сумма из формы по умолчанию равна остатку попытки. Сумма больше остатка отклоняется до запроса к API.
3. Получает `OpKey` из `OpStateExt` (если не сохранён в payload попытки).
4. `POST /RefundService/Refund/Create` (JWT HS256, secret `Password#3`) с `OpKey` и `RefundSum`.
5. Сохраняет в payload попытки `refund_request_id` и `refund_amount`. Повторное нажатие не создаёт новую заявку, а опрашивает `GetState` по сохранённым id и сумме.
6. Статус `processing` считается нормальным: вкладка показывает, что возврат выполняется. При `finished` пакет проводит возврат через `lifecycle->refund()` и очищает `refund_request_id`. При `canceled` пакет очищает id и сообщает об отмене. После очистки можно создать следующий частичный возврат.

Возврат из `pending` или `authorized` блокируется до оплаты. Возврат и Sync работают только в боевом режиме.

## Вкладка заказа

Плагин добавляет вкладку через `MS3OrderTabsRegistry` на событии `msOnManagerCustomCssJs`, `page=order`. Handler берётся через `PaymentService::loadPaymentHandler`. Ключ вкладки `robokassa`, позиция 20, на странице создания заказа скрыта.

Запросы идут в `assets/components/msp3robokassa/connector.php` с параметром `action`:

| `action` | Назначение |
| --- | --- |
| `mgr/getlist` | Список попыток оплаты и сохранённая ссылка. |
| `mgr/refund` | Возврат. |
| `mgr/cancel` | Отмена счёта у провайдера. |
| `mgr/sync` | Синхронизация с Robokassa (`OpStateExt`). |

Права: чтение — `msorder_save` / `msorder_view` / `edit_document`; запись — `msorder_save` / `edit_document`. Требуется сессия менеджера.

<!-- MEDIA: screenshot-admin | must | Вкладка заказа MiniShop3: таблица попыток оплаты Robokassa, колонка «Состояние», кнопки «Возврат», «Отмена», «Синхронизация» | Тестовый стенд: карточка заказа MiniShop3, вкладка «Robokassa» -->

### Ограничения Refund

| Статус попытки | Возврат | Сообщение lexicon |
| --- | --- | --- |
| `PENDING` | ❌ | `msp3robokassa.err_refund_pending` |
| `AUTHORIZED` (холд) | ❌ | `msp3robokassa.err_refund_hold` |
| `REFUNDED` | ❌ | `msp3robokassa.err_refund_done` |
| `PAID` | ✅ | — |
| `PARTIALLY_REFUNDED` | ✅ | — |

### Поведение Sync в тестовом режиме

В тестовом режиме Sync возвращает ошибку `msp3robokassa.err_sync_test_only`, так как `OpStateExt` возвращает операции только боевого контура. Возврат в тестовом режиме возвращает `msp3robokassa.err_refund_test_only`.

### Поведение Cancel

Отмена вызывает `DeactivateInvoice`. Если счёт уже оплачен, провайдер возвращает ошибку и пакет не меняет статус. Иначе пакет вызывает `lifecycle->markCancelled()`.

## Чеки 54-ФЗ {#receipt}

При включённой `msp3robokassa_payment_receipt` и непустом email покупателя в запрос создания счёта уходит блок `InvoiceItems`:

- `Name`, `Quantity`, `Cost` (цена за единицу, рубли), `Tax`, `PaymentMethod`, `PaymentObject`.
- Позиции строятся из `msOrderProduct` + доставка. Суммы строк приводятся к `cost` заказа: разница распределяется по всем позициям, а не только по последней строке. Для позиции с количеством больше единицы последняя единица получает остаток, чтобы `Quantity × Cost` совпадало с суммой строки.
- `PaymentObject` товара — `commodity`; для доставки берётся числовой код из `msp3robokassa_payment_object_delivery` (по умолчанию `4` → `service`).
- Событие `msp3RobokassaOnPrepareReceiptItem` правит позицию товара до отправки. Для строки доставки событие не вызывается.
- `AdditionalParameters.Email` передаётся, если найден email покупателя.

Без email покупателя блок `InvoiceItems` не отправляется, счёт создаётся.

## Разбор сбоев

### Payment is not configured

Пустые `login` или `pass1`. Пока провайдер не настроен, `send()` не ходит в шлюз.

### Webhook: invalid signature (401)

MD5-контрольная сумма не совпала: `OutSum:InvId:Pass2` для ResultURL, `OutSum:InvId:Pass1` для Success/Fail. Проверьте секреты `pass2` / `pass1` и параметры `Shp_*`.

### Webhook: Attempt not found (404)

`InvId` в ResultURL не найден в открытых попытках заказа. Сверьте стратегию `InvId` (`orderId * 1000000 + random`).

### Webhook: lifecycle error (409)

Конфликт перехода статусов. Идемпотентность держит `providerEventId`.

### Sync / Refund доступны только в production

`OpStateExt` возвращает операции только боевого контура; `RefundService` — только в production.

### Тестовый режим

По умолчанию включён. В тестовом режиме запросы идут с `IsTest=1` (валюта по умолчанию `TST`). Перед боем выключите `msp3robokassa_test_mode` и заполните боевые пароли.

### Процессоры без id провайдера

Ядро сохранило только `payment_link`. Пакет вызывает `initiate()` в `send()` с `external_id = InvId`; дополнительные id попадают в payload через `persistCreateExtras()`.
