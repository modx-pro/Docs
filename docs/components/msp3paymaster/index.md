---
title: msp3Paymaster
description: "Приём оплаты через PayMaster для MiniShop3: счёт, webhook, возврат, отмена и чеки 54-ФЗ"
author: Ibochkarev
dependencies: miniShop3
categories: payment

compatibility:
  - modx3
  - php82
  - minishop3
items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Интеграция и сценарии', link: 'integration' },
  { text: 'FAQ', link: 'faq' },
]
---

# msp3Paymaster

**msp3Paymaster** подключает [PayMaster](https://info.paymaster.ru/) к [MiniShop3](/components/minishop3/) в MODX Revolution 3. Покупатель переходит на платёжную страницу PayMaster. MiniShop3 выставляет статус «оплачен» по webhook. Пакет не меняет статус заказа.

Версия пакета: **1.0.0-pl**.

Запросы идут через **PayMaster REST API v2** (`https://paymaster.ru/api/v2`). Авторизация — Bearer-токен. Уведомления приходят в JSON на `callbackUrl`.

Пространство имён настроек: **`msp3paymaster`**. Точка входа для уведомлений — `assets/components/msp3paymaster/webhook.php`.

## Возможности

- Счёт: `POST /api/v2/invoices` создаёт платёж и возвращает ссылку на оплату. Покупатель переходит на страницу PayMaster.
- Webhook: HMAC-SHA256 по сырому телу, если кабинет присылает подпись. Без подписи пакет сверяет уведомление с API PayMaster.
- Синхронизация статуса: `GET /api/v2/payments/{id}`.
- Возврат: `POST /api/v2/refunds` с опросом `GET /api/v2/refunds/{id}`.
- Отмена платежа: `PUT /api/v2/payments/{id}/cancel`.
- Тестовый режим PayMaster: флаг `testMode` в теле запроса.
- Чеки 54-ФЗ: опционально, нужен email покупателя.
- Идемпотентность создания счёта: заголовок `Idempotency-Key`.

## Системные требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.x |
| MiniShop3 | 1.14.0-beta1 и новее |
| PHP | 8.2+ |
| pdoTools (установщик пакета) | 3.0.0 и новее |
| Сайт | HTTPS на webhook без 301 |

Сниппетов в пакете нет. pdoTools есть в зависимостях транспорта, в коде не вызывается.

Для чека 54-ФЗ нужен email покупателя, если включена `msp3paymaster_payment_receipt`. Без email счёт создаётся, блок `receipt` в запрос не уходит.

### Зависимости

- [MiniShop3](/components/minishop3/): заказы и способы оплаты.

## Установка

<!-- MEDIA: screenshot-admin | must | Окно «Управление пакетами → Провайдеры» с добавленным modstore.pro | MODX → Система → Управление пакетами → Провайдеры: добавить modstore.pro -->

1. Установите **MiniShop3**.
2. Добавьте провайдер **modstore.pro** (**Система → Управление пакетами → Провайдеры**): URL `https://modstore.pro/extras/`, email и API-ключ из личного кабинета modstore.
3. Установите пакет **msp3Paymaster** через **Управление пакетами** (в **Show Details** выберите провайдер **modstore.pro**).
4. **Очистите кэш** MODX.

При установке пакет создаёт способ оплаты:

| Название | Класс |
| --- | --- |
| Оплата через PayMaster | `Msp3Paymaster\Payment\PaymasterPayment` |

Транспорт собран с `EncryptedVehicle`. При установке из репозитория modstore.pro нужен провайдер `modstore.pro`, иначе установка падает с `Package provider not found. Please ensure modstore.pro is configured as provider.`

Плагин **`msp3paymaster_bootstrap`**: события `OnMODXInit` (autoload) и `msOnManagerCustomCssJs` (вкладка заказа).

## Быстрая настройка webhook

<!-- MEDIA: screenshot-admin | must | Настройки callback URL в кабинете PayMaster | Личный кабинет PayMaster → настройки уведомлений: поле callback URL -->

В кабинете PayMaster один URL уведомлений — `callbackUrl`. Пакет берёт его из `msp3paymaster_callback_url`; если настройка пуста — из `/assets/components/msp3paymaster/webhook.php` на текущем сайте.

```text
https://ваш-домен.ru/assets/components/msp3paymaster/webhook.php
```

Требования к URL: HTTPS, без Basic Auth и редиректов.

Если кабинет умеет несколько URL, можно указать маршрут ядра MiniShop3:

```text
https://ваш-домен.ru/assets/components/minishop3/api.php/api/v1/payment/webhook/{ID_СПОСОБА}
```

## Архитектура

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

## Быстрые ссылки

| Нужно | Документ |
| --- | --- |
| Установить и принять первый платёж | [Быстрый старт](quick-start) |
| Все ключи `msp3paymaster_*` | [Системные настройки](settings) |
| Webhook, чеки, возврат, вкладка заказа | [Интеграция](integration) |
| Заказ не оплачен, webhook 401 | [FAQ](faq) |
| Оформление заказа MS3 | [MiniShop3: заказ](/components/minishop3/frontend/order) |
