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

## Шаг 2: Ключи Robokassa {#keys}

<!-- MEDIA: screenshot-admin | must | Панель системных настроек MODX с фильтром `msp3robokassa`: видны поля `msp3robokassa_login`, `msp3robokassa_pass1`, `msp3robokassa_pass2`, `msp3robokassa_test_mode` | Тестовый стенд: Настройки → Системные настройки, фильтрация по пространству имён msp3robokassa -->

### Логин магазина

**`msp3robokassa_login`** (или `login` в properties) — логин магазина из личного кабинета Robokassa. Уходит в `MerchantLogin`.

Без логина, `pass1` и `pass2` соответствующего контура `send()` возвращает ошибку `Payment is not configured`.

### Пароли

Robokassa использует три пароля:

- **Password#1** (`pass1`) — создание счёта: JWT `MerchantLogin:Password#1` (MD5) и подпись SuccessURL/FailURL.
- **Password#2** (`pass2`) — проверка ResultURL (`MD5(OutSum:InvId:Pass2[:Shp_*])`) и запрос `OpStateExt`.
- **Password#3** (`pass3`) — Refund API, JWT подписан `sha256` (HS256).

Для каждого пароля есть тестовый аналог с суффиксом `_test`: `pass1_test`, `pass2_test`, `pass3_test`. Какой набор читает пакет, зависит от `test_mode`:

- тестовый режим (включён по умолчанию): сначала properties `pass1_test` / `pass2_test` / `pass3_test`, затем системные `msp3robokassa_pass1_test` / `pass2_test` / `pass3_test`;
- боевой режим: сначала properties `pass1` / `pass2` / `pass3`, затем системные `msp3robokassa_pass1` / `pass2` / `pass3`.

В тестовом режиме боевые пароли не подставляются. Для создания счёта и проверки ResultURL нужны `pass1` и `pass2` соответствующего контура, `pass3` нужен только для возврата. Пустой Password#2 в боевом режиме считается ошибкой настройки: счёт без него не создаётся.

### Тестовый режим

**`msp3robokassa_test_mode`** (или `test_mode` в properties). По умолчанию включён; в запрос создания счёта уходит `AdditionalParameters.IsTest=1`. Какие пароли и валюта используются в тестовом режиме, см. разделы «Пароли» и «Валюта».

Синхронизация (`OpStateExt`) и возврат (`RefundService`) работают только в боевом режиме.

### Валюта

**`msp3robokassa_currency`** (или `currency` в properties) — валюта попытки и возврата. Properties `currency` перекрывает системную настройку; если обе пусты, в тестовом режиме используется `TST`, в боевом `RUB`. Сумма счёта передаётся в `OutSum` числом, отдельного поля валюты в Invoice API нет, а `IncCurrLabel` задаётся отдельно.

### Прочие настройки

Эти ключи читаются из properties способа, если заданы там, иначе из системных настроек.

- `inc_curr_label` (`IncCurrLabel`) — валюта, в которой оплачивается заказ.
- `culture` — язык интерфейса (`ru` или `en`).
- `invoice_ttl` — срок жизни счёта, секунд (по умолчанию 86400).
- `success_url`, `fail_url` — URL возврата покупателя. Пусто — `webhook.php?action=success` / `fail`.
- `check_ip` — включает проверку IP отправителя ResultURL по белому списку Robokassa. Запрос с другого IP получает 403.
- `debug` — подробный лог MODX.

`payment_receipt`, `vat_type`, `payment_method`, `payment_object_delivery` — чеки 54-ФЗ (см. [Интеграция](integration#receipt)).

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
2. Выключите `msp3robokassa_test_mode`.
3. Контрольный платёж. Проверьте ответ `OK{InvId}` на ResultURL и статус заказа.
4. Выключите `msp3robokassa_debug`.
