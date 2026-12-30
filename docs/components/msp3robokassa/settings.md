---
title: Системные настройки
description: Ключи msp3Robokassa, пароли, валюта, чеки и URL возврата
---

# Системные настройки msp3Robokassa

Установка и ключи: [Быстрый старт](quick-start).

Ключ в MODX: `msp3robokassa_<имя>`. В properties способа оплаты имя указывается без префикса. Непустое значение в properties перекрывает системную настройку для `send()`, вкладки и `webhook.php`.

Где взять пароли: [Быстрый старт](quick-start#шаг-2-ключи-robokassa).

<!-- MEDIA: screenshot-admin | must | Панель системных настроек MODX с фильтром `msp3robokassa`: видны группы ключей login, pass1/pass2/pass3, test_mode, currency, payment_receipt | Тестовый стенд: Настройки → Системные настройки, фильтрация по пространству имён msp3robokassa -->

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `msp3robokassa_login` | text | пусто | Логин магазина Robokassa. Обязателен вместе с `pass1`. |
| `msp3robokassa_pass1` | password | пусто | Пароль счёта (Password#1). Подписывает JWT создания счёта и контрольные суммы Success/Fail. |
| `msp3robokassa_pass2` | password | пусто | Пароль операции (Password#2). Проверяет ResultURL, `OpStateExt`. |
| `msp3robokassa_pass3` | password | пусто | Пароль возврата (Password#3). Подписывает Refund API. |
| `msp3robokassa_pass1_test` | password | пусто | Тестовый пароль счёта. Системная настройка есть, но `Settings::secret()` её не читает (см. ниже). |
| `msp3robokassa_pass2_test` | password | пусто | Тестовый пароль операции. То же ограничение, что для `pass1_test`. |
| `msp3robokassa_pass3_test` | password | пусто | Тестовый пароль возврата. То же ограничение, что для `pass1_test`. |
| `msp3robokassa_test_mode` | bool | да | Тестовый контур Robokassa (счёт, оплата). |
| `msp3robokassa_currency` | text | `RUB` | Валюта платежа. В test mode, если properties пусты, по умолчанию `TST`. |
| `msp3robokassa_payment_receipt` | bool | нет | Отправка чеков 54-ФЗ. Нужен email покупателя. |
| `msp3robokassa_vat_type` | list | `none` | `Tax` для позиций чека: `none`, `vat0`, `vat5`, `vat7`, `vat10`, `vat20`, `vat22`, `vat105`, `vat107`, `vat110`, `vat120`, `vat122`. |
| `msp3robokassa_payment_method` | list | `full_payment` | `PaymentMethod` для чека: `full_payment`, `full_prepayment`, `partial_payment`, `credit`, `credit_payment`. |
| `msp3robokassa_payment_object_delivery` | number | `4` | `PaymentObject` для строки доставки. Значение хранится в настройке, но `ReceiptBuilder` для доставки задаёт `service`; настройка не используется. |
| `msp3robokassa_inc_curr_label` | text | пусто | `IncCurrLabel` — валюта, в которой оплачивается заказ. |
| `msp3robokassa_culture` | list | `ru` | Язык интерфейса Robokassa (`ru` или `en`). |
| `msp3robokassa_invoice_ttl` | number | 86400 | Срок жизни счёта Invoice API, секунд. |
| `msp3robokassa_success_url` | text | пусто | URL успешной оплаты. Пусто — `webhook.php?action=success`. |
| `msp3robokassa_fail_url` | text | пусто | URL неуспешной оплаты. Пусто — `webhook.php?action=fail`. |
| `msp3robokassa_check_ip` | bool | нет | Проверка IP ResultURL. Настройка существует, но код её не использует. |
| `msp3robokassa_debug` | bool | нет | Подробное логирование в MODX (`PackageLogger`). |

## Приоритет properties и системных настроек

Секреты и логин: сначала `msPayment.properties`, затем системные настройки.

- `login`: `properties.login` → `msp3robokassa_login`.
- `pass1`: `properties.pass1` → (в test mode, если `properties.pass1` пуст, `properties.pass1_test`) → `msp3robokassa_pass1`. Системные `msp3robokassa_pass1_test` не читаются.
- `pass2`: `properties.pass2` → (в test mode, если пуст, `properties.pass2_test`) → `msp3robokassa_pass2`.
- `pass3`: `properties.pass3` → (в test mode, если пуст, `properties.pass3_test`) → `msp3robokassa_pass3`.
- `test_mode`: `properties.test_mode` → `msp3robokassa_test_mode` (по умолчанию true).
- `currency`: `properties.currency` → (test mode ? `TST` : `RUB`). Системная `msp3robokassa_currency` в `Settings::currency()` не читается — только в `msPayment.properties` resolver.
- `check_ip` и `inc_curr_label`: системная настройка; если задано в properties — берётся из properties.
- `culture`, `invoice_ttl`, `success_url`, `fail_url`, `payment_receipt`, `vat_type`, `payment_method`, `payment_object_delivery`, `debug`: только из системных настроек.
- `isConfigured()`: `true`, если заполнены `login` и `pass1`.

### Особенность test-паролей

`secret()` проверяет `properties.pass1` первым. Если он заполнен, test-пароли игнорируются даже в test mode. Чтобы использовать test-пароли, оставьте `properties.pass1` пустым и заполните `properties.pass1_test`. Системные `msp3robokassa_pass1_test` код не читает.

### Проверка паролей

ResultURL подписан `MD5(OutSum:InvId:Pass2)`. Если подпись не совпадает, проверьте `pass2` (или `pass2_test` в test mode) и `Shp_*`. Success/Fail подписаны `MD5(OutSum:InvId:Pass1)`.
