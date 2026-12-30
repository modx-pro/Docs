---
title: Быстрый старт
description: Установка msp3Paymaster, токен API, webhook и боевой режим
---

# Быстрый старт

Как принять первый платёж через PayMaster на сайте с MiniShop3.

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.x |
| MiniShop3 | 1.14.0-beta1 и новее |
| PHP | 8.2+ |
| Сайт | HTTPS на webhook без 301 |

Сниппетов в поставке нет.

Для чека 54-ФЗ нужен email в заказе, если включена `msp3paymaster_payment_receipt`. Без email пакет создаёт счёт, а блок `receipt` в запрос не отправляет.

## Шаг 1: Провайдер modstore и установка пакета

1. **Система → Управление пакетами → Провайдеры** → добавьте **modstore.pro**:
   - URL: `https://modstore.pro/extras/`
   - Email и API-ключ из личного кабинета modstore.pro
2. Убедитесь, что установлен **MiniShop3**.
3. **Управление пакетами** → установите **msp3Paymaster**. В **Show Details** выберите провайдер **modstore.pro**.
4. **Управление → Очистить кэш**.

<!-- MEDIA: screenshot-admin | must | Установка msp3Paymaster: окно Show Details с выбором провайдера modstore.pro | MODX → Управление пакетами → Show Details: провайдер modstore.pro, кнопка Install -->

При установке пакет создаёт способ оплаты:

| Название | Класс |
| --- | --- |
| Оплата через PayMaster | `Msp3Paymaster\Payment\PaymasterPayment` |

Пакет собран с `EncryptedVehicle`. Если в кабинете пакетов указан провайдер не modstore.pro, установка падает с ошибкой `Package provider not found. Please ensure modstore.pro is configured as provider.`

`token`, `merchant_id`, секреты и `test_mode` положите в `msPayment.properties` или в системные настройки. Непустые properties перекрывают системные ключи для `send()`, вкладки и `webhook.php`.

## Шаг 2: Ключи PayMaster {#keys}

### Токен API

**`msp3paymaster_token`** (или `token` в properties) — Bearer-токен API-пользователя или BOT из личного кабинета PayMaster. Уходит в заголовок `Authorization: Bearer {token}`.

Без токена `send()` возвращает ошибку `Payment is not configured`.

### merchantId

**`msp3paymaster_merchant_id`** (или `merchant_id` в properties). Если пусто, пакет берёт `login` (`msp3paymaster_login` или `login` в properties). Уходит в тело запроса как `merchantId`.

### Секрет webhook

**`msp3paymaster_secret_key`** (или `secret` / `secret_key` / `webhook_secret` в properties). Секрет нужен для HMAC-SHA256 webhook, если кабинет присылает подпись. В тестовом режиме пакет сначала читает `secret_test` в properties или `msp3paymaster_test_secret_key`.

Без секрета пакет проверяет уведомления через API PayMaster (`GET /api/v2/payments/{id}` или `/refunds/{id}`).

### Тестовый режим

**`msp3paymaster_test_mode`** (или `test_mode` в properties). По умолчанию включён. В запрос создания счёта уходит `testMode: true`. Валюта остаётся `RUB`.

### callback URL

**`msp3paymaster_callback_url`** (или `callback_url` в properties). Если пусто — `/assets/components/msp3paymaster/webhook.php` на текущем сайте. Этот URL пакет отправляет PayMaster как `callbackUrl`.

`success_url`: единственный URL возврата покупателя после оплаты, пакет передаёт его как `returnUrl`. Пусто — страница благодарности MiniShop3 (`ms3_order_redirect_thanks_id`) с `msorder`. Отдельного `fail_url` у PayMaster нет: настройка `msp3paymaster_fail_url` удалена, кабинет принимает один `returnUrl`.

`invoice_ttl`: время жизни счёта в секундах, по умолчанию 86400.

<!-- MEDIA: screenshot-admin | must | Системные настройки MODX с фильтром msp3paymaster, заполненные token, merchant_id, secret_key | MODX → Система → Системные настройки: фильтр msp3paymaster -->

## Шаг 3: URL webhook в кабинете

В кабинете PayMaster укажите URL уведомлений:

```text
https://ваш-домен.ru/assets/components/msp3paymaster/webhook.php
```

Требования: HTTPS, без Basic Auth и редиректов. Кабинет шлёт JSON. `webhook.php` принимает и form-urlencoded.

Если кабинет умеет несколько URL, можно указать маршрут ядра MiniShop3:

```text
https://ваш-домен.ru/assets/components/minishop3/api.php/api/v1/payment/webhook/{ID_СПОСОБА}
```

<!-- MEDIA: screenshot-admin | must | Настройки callback URL в кабинете PayMaster | Личный кабинет PayMaster → уведомления: callback URL -->

## Шаг 4: Включить способ в MiniShop3

1. В админке MiniShop3 откройте **Настройки → Оплаты**.
2. Включите **Оплата через PayMaster**.
3. Привяжите способ к сценарию оформления заказа.

<!-- MEDIA: screenshot-admin | must | MiniShop3 → Настройки → Оплаты: способ «Оплата через PayMaster» включён | MiniShop3 → Настройки → Оплаты: включить способ -->

## Шаг 5: Боевой режим

1. Боевые `token`, `merchant_id` и секрет webhook.
2. Выключите `msp3paymaster_test_mode`.
3. Контрольный платёж. Проверьте ответ webhook (HTTP 200) и статус заказа.
4. Выключите `msp3paymaster_debug`.
