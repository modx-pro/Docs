---
title: Быстрый старт
description: Установка msp3Robokassa, пароли, webhook и боевой режим
---

# Быстрый старт

Как принять первый платёж через Robokassa на сайте с MiniShop3.

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.x |
| MiniShop3 | 1.14.0-beta1 и новее |
| PHP | 8.2+ |
| pdoTools (установщик пакета) | 3.0.0 и новее |
| Сайт | HTTPS на webhook без 301 |

Сниппетов в поставке нет.

Для чека 54-ФЗ нужен email в заказе, если включена `msp3robokassa_payment_receipt`. Без email счёт создаётся, блок `InvoiceItems` в запрос не отправляется.

## Шаг 1: Провайдер modstore и установка пакета

1. **Система → Управление пакетами → Провайдеры** → добавьте **modstore.pro**:
   - URL: `https://modstore.pro/extras/`
   - Email и API-ключ из личного кабинета modstore.pro
2. Убедитесь, что установлен **MiniShop3**.
3. **Управление пакетами** → установите **msp3Robokassa**. В **Show Details** выберите провайдер **modstore.pro**.
4. **Управление → Очистить кэш**.

<!-- MEDIA: screenshot-admin | must | Окно «Провайдеры» в админке MODX: добавлен провайдер modstore.pro с указанием URL и полей Email, API-ключ | Тестовый стенд: откройте Система → Управление пакетами → Провайдеры, нажмите «Создать», введите название и URL, сохранить -->

При установке пакет создаёт способ оплаты:

| Название | Класс |
| --- | --- |
| Оплата через Robokassa | `Msp3Robokassa\Payment\RobokassaPayment` |

Пакет собран с `EncryptedVehicle`. Если в кабинете пакетов указан провайдер не modstore.pro, установка падает с ошибкой `Package provider not found. Please ensure modstore.pro is configured as provider.`

Положите пароли, логин и `test_mode` в `msPayment.properties` или в системные настройки. Непустые properties перекрывают системные ключи для `send()`, вкладки и `webhook.php`.

## Шаг 2: Ключи Robokassa

<!-- MEDIA: screenshot-admin | must | Панель системных настроек MODX с фильтром `msp3robokassa`: видны поля `msp3robokassa_login`, `msp3robokassa_pass1`, `msp3robokassa_pass2`, `msp3robokassa_test_mode` | Тестовый стенд: Настройки → Системные настройки, фильтрация по пространству имён msp3robokassa -->

### Логин магазина

**`msp3robokassa_login`** (или `login` в properties) — логин магазина из личного кабинета Robokassa. Уходит в `MerchantLogin`.

Без логина и `pass1` `send()` возвращает ошибку `Payment is not configured`.

### Пароли

Robokassa использует три пароля:

- **`msp3robokassa_pass1`** (или `pass1` в properties) — пароль счёта (Password#1). Подписывает JWT создания счёта (`MerchantLogin:Password#1`, MD5) и контрольные суммы SuccessURL/FailURL.
- **`msp3robokassa_pass2`** (или `pass2` в properties) — пароль операции (Password#2). Проверяет ResultURL (`MD5(OutSum:InvId:Pass2)`), `OpStateExt` и Success/Fail с `Shp_*`.
- **`msp3robokassa_pass3`** (или `pass3` в properties) — пароль возврата (Password#3). Подписывает Refund API (HS256).

Тестовые пароли `pass1_test`, `pass2_test`, `pass3_test`:

- В properties способа: если `test_mode` включён и в properties есть `pass1_test`, он используется вместо `pass1`. То же для `pass2_test`, `pass3_test`.
- Системные настройки `msp3robokassa_pass1_test` и аналогичные существуют, но `Settings::secret()` их не читает. В test mode при пустом prod-пароле в properties используется системный `msp3robokassa_pass1` без суффикса `_test`. При заполненном prod-пароле в properties test-пароли игнорируются.

### Тестовый режим

**`msp3robokassa_test_mode`** (или `test_mode` в properties). По умолчанию включён; в запрос создания счёта уходит `AdditionalParameters.IsTest=1`, валюта по умолчанию `TST`.

Синхронизация (`OpStateExt`) и возврат (`RefundService`) работают только в боевом режиме.

### Валюта

**`msp3robokassa_currency`** (или `currency` в properties). По умолчанию `RUB` (в test mode — `TST`). Уходит в `OutSum` (рубли).

### Прочие настройки

- `inc_curr_label` (`IncCurrLabel`) — валюта, в которой оплачивается заказ.
- `culture` — язык интерфейса (`ru` или `en`).
- `invoice_ttl` — срок жизни счёта, секунд (по умолчанию 86400).
- `success_url`, `fail_url` — URL возврата покупателя. Пусто — `webhook.php?action=success` / `fail`.
- `check_ip` — проверка IP ResultURL. Настройка существует, но код её не использует.
- `debug` — подробный лог MODX.

`payment_receipt`, `vat_type`, `payment_method`, `payment_object_delivery` — чеки 54-ФЗ (см. [Интеграция](integration#чеки-54-фз)).

## Шаг 3: URL webhook в кабинете Robokassa

<!-- MEDIA: screenshot-cabinet | must | Личный кабинет Robokassa: форма настройки URL-адресов ResultURL, SuccessURL и FailURL с адресами webhook.php?action=result/success/fail | Тестовый стенд: личный кабинет Robokassa, технические настройки магазина, вписать три URL, не сохранять -->

В личном кабинете Robokassa укажите:

- **ResultURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=result`
- **SuccessURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=success`
- **FailURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=fail`

Требования: HTTPS, без Basic Auth и редиректов.

## Шаг 4: Включить способ в MiniShop3

<!-- MEDIA: screenshot-admin | must | Список способов оплаты MiniShop3: включён способ «Оплата через Robokassa», виден переключатель статуса и привязка к доставкам | Тестовый стенд: MiniShop3 → Настройки → Оплаты, включить способ Robokassa -->

1. В админке MiniShop3 откройте **Настройки → Оплаты**.
2. Включите **Оплата через Robokassa**.
3. Привяжите способ к сценарию оформления заказа.

## Шаг 5: Боевой режим

1. Боевой логин и пароли `pass1`, `pass2`, `pass3`.
2. Выключите `msp3robokassa_test_mode` (валюта станет `RUB`).
3. Контрольный платёж. Проверьте ответ `OK{InvId}` на ResultURL и статус заказа.
4. Выключите `msp3robokassa_debug`.
