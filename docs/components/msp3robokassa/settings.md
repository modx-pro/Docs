---
title: Системные настройки
description: Ключи msp3Robokassa, пароли, валюта, чеки и URL возврата
---

# Системные настройки msp3Robokassa

Установка и ключи: [Быстрый старт](quick-start).

Ключ в MODX: `msp3robokassa_<имя>`. В properties способа оплаты имя указывается без префикса. Непустое значение в properties перекрывает системную настройку для `send()`, вкладки и `webhook.php`.

Где взять пароли: [Быстрый старт](quick-start#keys).

<!-- MEDIA: screenshot-admin | must | Панель системных настроек MODX с фильтром `msp3robokassa`: видны группы ключей login, pass1/pass2/pass3, test_mode, currency, payment_receipt | Тестовый стенд: Настройки → Системные настройки, фильтрация по пространству имён msp3robokassa -->

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `msp3robokassa_login` | text | пусто | Логин магазина Robokassa. Обязателен вместе с `pass1`. |
| `msp3robokassa_pass1` | password | пусто | Пароль счёта (Password#1). Подписывает JWT создания счёта и контрольные суммы Success/Fail. |
| `msp3robokassa_pass2` | password | пусто | Пароль операции (Password#2). Проверяет ResultURL, `OpStateExt`. |
| `msp3robokassa_pass3` | password | пусто | Пароль возврата (Password#3). Подписывает Refund API. |
| `msp3robokassa_pass1_test` | password | пусто | Тестовый Password#1 для счётов с `IsTest=1`. Используется в тестовом режиме, если в properties не задан `pass1_test`. |
| `msp3robokassa_pass2_test` | password | пусто | Тестовый Password#2 для ResultURL и `OpStateExt`. |
| `msp3robokassa_pass3_test` | password | пусто | Тестовый Password#3. Refund API работает только в боевом контуре. |
| `msp3robokassa_test_mode` | bool | да | Тестовый контур Robokassa (счёт, оплата). |
| `msp3robokassa_currency` | text | `RUB` | Валюта попытки и возврата. Properties `currency` важнее. Если обе пусты, тестовый режим даёт `TST`, боевой `RUB`. |
| `msp3robokassa_payment_receipt` | bool | нет | Отправка чеков 54-ФЗ. Нужен email покупателя. |
| `msp3robokassa_vat_type` | text | `none` | `Tax` для позиций чека. Допустимые значения: `none`, `vat0`, `vat5`, `vat7`, `vat10`, `vat20`, `vat22`, `vat105`, `vat107`, `vat110`, `vat120`, `vat122`. В MODX 3 тип `list` не работает, поэтому поле текстовое; при обновлении старый `list` меняется на `textfield`. |
| `msp3robokassa_payment_method` | text | `full_payment` | `PaymentMethod` для чека. Допустимые значения: `full_payment`, `full_prepayment`, `partial_payment`, `credit`, `credit_payment`. Тоже текстовое поле. |
| `msp3robokassa_payment_object_delivery` | number | `4` | Числовой `PaymentObject` строки доставки. Код `1` → `commodity`, `4` → `service`, прочие числа передаются как есть. По умолчанию `4` (`service`). |
| `msp3robokassa_inc_curr_label` | text | пусто | `IncCurrLabel` — валюта, в которой оплачивается заказ. |
| `msp3robokassa_culture` | text | `ru` | Язык платёжной страницы Robokassa. Допустимые значения: `ru`, `en`. Поле текстовое. |
| `msp3robokassa_invoice_ttl` | number | 86400 | Срок жизни счёта Invoice API, секунд. |
| `msp3robokassa_success_url` | text | пусто | URL успешной оплаты. Пусто — `webhook.php?action=success`. |
| `msp3robokassa_fail_url` | text | пусто | URL неуспешной оплаты. Пусто — `webhook.php?action=fail`. |
| `msp3robokassa_check_ip` | bool | нет | Блокировать ResultURL с IP вне белого списка Robokassa (`185.59.216.65`, `185.59.217.65`). Посторонний IP получает ответ 403. |
| `msp3robokassa_debug` | bool | нет | Подробное логирование в MODX (`PackageLogger`). |

## Приоритет properties и системных настроек

Для большинства ключей `Settings` сначала читает одноимённое значение из `msPayment.properties`, затем системную настройку `msp3robokassa_<имя>`.

- `login`: `properties.login` → `msp3robokassa_login`.
- `test_mode`: `properties.test_mode` → `msp3robokassa_test_mode` (по умолчанию `1`).
- Пароли выбираются по режиму. В тестовом: `properties.pass1_test` / `pass2_test` / `pass3_test` → системные `msp3robokassa_pass1_test` / `pass2_test` / `pass3_test`. В боевом: `properties.pass1` / `pass2` / `pass3` → системные `msp3robokassa_pass1` / `pass2` / `pass3`.
- `currency`: `properties.currency` → `msp3robokassa_currency` → (`TST` в тестовом режиме, иначе `RUB`).
- `inc_curr_label`, `culture`, `invoice_ttl`, `success_url`, `fail_url`, `payment_receipt`, `vat_type`, `payment_method`, `payment_object_delivery`, `check_ip`, `debug`: properties → системная настройка.
- `isConfigured()`: `true`, если заполнены `login`, `pass1` и `pass2` выбранного контура. `pass3` для создания счёта не нужен.

### Тестовые и боевые пароли {#test-passwords}

В тестовом режиме пакет читает только ключи с суффиксом `_test`, в боевом — только ключи без суффикса. Если в properties способа задан боевой `pass1`, а включён тестовый режим, пакет не станет использовать его вместо `pass1_test`: заполните тестовый пароль в properties или в системной настройке.

### Проверка паролей

ResultURL подписан `MD5(OutSum:InvId:Pass2)`. Если подпись не совпадает, проверьте `pass2` (или `pass2_test` в test mode) и `Shp_*`. Success/Fail подписаны `MD5(OutSum:InvId:Pass1)`.
