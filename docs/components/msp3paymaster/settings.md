---
title: Системные настройки
description: Ключи msp3Paymaster, токен API, секрет webhook, чеки и URL возврата
---

# Системные настройки msp3Paymaster

Установка и ключи: [Быстрый старт](quick-start).

<!-- MEDIA: screenshot-admin | must | Системные настройки MODX с фильтром msp3paymaster | MODX → Система → Системные настройки: фильтр msp3paymaster -->

Ключ в MODX: `msp3paymaster_<имя>`. В properties способа оплаты используйте то же имя без префикса. Непустое значение в properties перекрывает системную настройку при `send()`, работе вкладки заказа и `webhook.php`.

| Имя в properties | Алиасы |
| --- | --- |
| `token` | — |
| `merchant_id` | `login` |
| `secret` | `secret_key`, `webhook_secret` |
| `test_secret` | — (только в properties) |
| `test_mode` | — |
| `currency` | — (только в properties) |

Системное `msp3paymaster_currency` не существует. Валюта берётся из `currency` в properties; при пустом значении используется `RUB`.

Где взять токен и секрет: [Быстрый старт](quick-start#шаг-2-ключи-paymaster).

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `msp3paymaster_login` | text | пусто | Логин магазина. Используется как запасной `merchantId`, если `msp3paymaster_merchant_id` пуст. |
| `msp3paymaster_merchant_id` | text | пусто | `merchantId` из кабинета PayMaster. Если пусто, берётся `login`. |
| `msp3paymaster_token` | password | пусто | Bearer-токен API-пользователя / BOT. Обязателен: `isConfigured()` возвращает true только при непустом токене. |
| `msp3paymaster_secret_key` | password | пусто | Секрет для HMAC-SHA256 webhook. Проверяется по сырому телу. Без него уведомления сверяются с API PayMaster. |
| `msp3paymaster_test_secret_key` | password | пусто | Секрет для тестового режима (`secret_test` в properties имеет приоритет). |
| `msp3paymaster_test_mode` | bool | да | В запрос создания счёта уходит `testMode: true`. |
| `msp3paymaster_payment_receipt` | bool | нет | Включает отправку блока `receipt` (54-ФЗ). Нужен email покупателя. |
| `msp3paymaster_vat_type` | list | `none` | `vatType` для позиций чека: `none`, `vat0`, `vat5`, `vat7`, `vat10`, `vat20`, `vat22`, `vat105`, `vat107`, `vat110`, `vat120`, `vat122`. |
| `msp3paymaster_payment_method` | list | `full_payment` | `paymentMethod` для чека: `full_payment`, `full_prepayment`, `partial_payment`, `partial_prepayment`, `advance`, `credit`. |
| `msp3paymaster_payment_object_delivery` | number | `4` | `payment_object` для строки доставки. Значение хранится в настройке, но `ReceiptBuilder` для доставки жёстко задаёт `Service`; настройка не применяется. |
| `msp3paymaster_success_url` | text | пусто | URL возврата после успешной оплаты. Пусто — страница благодарности MiniShop3. |
| `msp3paymaster_fail_url` | text | пусто | URL возврата после ошибки. |
| `msp3paymaster_invoice_ttl` | number | 86400 | Время жизни счёта, секунд. Уходит в `invoice.expires`. |
| `msp3paymaster_callback_url` | text | пусто | URL webhook. Пусто — `/assets/components/msp3paymaster/webhook.php`. |
| `msp3paymaster_debug` | bool | нет | Подробное логирование в MODX (`PackageLogger`). |

## Приоритет properties и системных настроек

Источник значения зависит от ключа.

- `token`: `properties.token` → `msp3paymaster_token`.
- `merchant_id`: `properties.merchant_id` → `properties.login` → `msp3paymaster_merchant_id` → `msp3paymaster_login`.
- `test_mode`: `properties.test_mode` → `msp3paymaster_test_mode` (по умолчанию да).
- `secret`: в тестовом режиме сначала `properties.secret_test` → `msp3paymaster_test_secret_key`; иначе `properties.webhook_secret` → `properties.secret` → `properties.secret_key` → `msp3paymaster_secret_key`.
- `currency`: только `properties.currency`; при пустом — `RUB`. Системной настройки нет.
- `callback_url`, `success_url`, `fail_url`, `invoice_ttl`, `payment_receipt`, `vat_type`, `payment_method`: только системные настройки, в properties не читаются.

### Проверка токена

`GET https://paymaster.ru/api/v2/payments?...` с `Authorization: Bearer {token}`. Ответ 401 означает неверный токен. Секрет webhook на этот запрос не влияет.
