---
title: msp3Robokassa
description: "Приём оплаты через Robokassa для MiniShop3: Invoice API, ResultURL, возврат и отмена"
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

# msp3Robokassa

**msp3Robokassa** подключает [Robokassa](https://robokassa.ru/) к [MiniShop3](/components/minishop3/) в MODX Revolution 3. Покупатель переходит на страницу оплаты Robokassa. MiniShop3 переводит заказ в статус «оплачен» по ResultURL. Пакет не меняет статус заказа.

Версия пакета: **1.0.0-pl**.

Пакет использует **Invoice API** Robokassa: создание счёта `POST https://services.robokassa.ru/InvoiceServiceWebApi/api/CreateInvoice` и редирект на страницу оплаты. Уведомления приходят form POST на `assets/components/msp3robokassa/webhook.php`.

Пространство имён настроек: **`msp3robokassa`**.

## Возможности

- Счёт: создание invoice и редирект покупателя на платёжную страницу Robokassa.
- ResultURL: form POST с MD5-контрольной суммой, ответ `OK{InvId}`.
- SuccessURL / FailURL: MD5 + редирект 302.
- Синхронизация состояния: `OpStateExt` (только боевой контур).
- Возврат: `RefundService` (только боевой контур).
- Отмена счёта: `DeactivateInvoice`.
- Тестовый режим: `AdditionalParameters.IsTest=1`.
- Чеки 54-ФЗ: опционально, нужен email покупателя.
- Вкладка заказа MiniShop3: попытки, возврат, отмена, синхронизация.

## Системные требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.x |
| MiniShop3 | 1.14.0-beta1 и новее |
| PHP | 8.2+ |
| pdoTools (установщик пакета) | 3.0.0 и новее |
| Сайт | HTTPS на webhook без 301 |

Сниппетов в пакете нет; pdoTools указан в зависимостях транспорта, но в коде не вызывается.

При включённой `msp3robokassa_payment_receipt` нужен email покупателя; без него счёт создаётся, но блок `InvoiceItems` в запрос не отправляется.

### Зависимости

- [MiniShop3](/components/minishop3/): заказы и способы оплаты.

## Установка

1. Установите **MiniShop3**.
2. Добавьте провайдер **modstore.pro** (**Система → Управление пакетами → Провайдеры**): URL `https://modstore.pro/extras/`, email и API-ключ из личного кабинета modstore.
3. Установите пакет **msp3Robokassa** через **Управление пакетами** (в **Show Details** выберите провайдер **modstore.pro**).
4. **Очистите кэш** MODX.

<!-- MEDIA: screenshot-admin | must | Страница «Управление пакетами → Провайдеры» в админке MODX: добавлен провайдер modstore.pro с URL https://modstore.pro/extras/, заполнены поля Email и API-ключ | Тестовый стенд: «Система → Управление пакетами → Провайдеры», нажать «Добавить», вписать название modstore.pro и URL, сохранить -->

При установке пакет создаёт способ оплаты:

| Название | Класс |
| --- | --- |
| Оплата через Robokassa | `Msp3Robokassa\Payment\RobokassaPayment` |

Пакет собран с `EncryptedVehicle`. Если в кабинете пакетов указан провайдер не modstore.pro, установка падает с ошибкой `Package provider not found. Please ensure modstore.pro is configured as provider.`

Плагин **`msp3robokassa_bootstrap`**: события `OnMODXInit` (autoload) и `msOnManagerCustomCssJs` (вкладка заказа).

## Быстрая настройка webhook

В кабинете Robokassa укажите три URL:

- **ResultURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=result`
- **SuccessURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=success`
- **FailURL**: `https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=fail`

<!-- MEDIA: screenshot-cabinet | must | Личный кабинет Robokassa: форма настройки URL-адресов ResultURL, SuccessURL и FailURL с адресами webhook.php?action=result/success/fail | Тестовый стенд: личный кабинет Robokassa, технические настройки магазина, вписать три URL, не сохранять -->

Требования: HTTPS, без Basic Auth и редиректов. ResultURL принимает form POST, Success/Fail — GET или POST.

## Архитектура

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

## Быстрые ссылки

| Нужно | Документ |
| --- | --- |
| Установить и принять первый платёж | [Быстрый старт](quick-start) |
| Все ключи `msp3robokassa_*` | [Системные настройки](settings) |
| Webhook, чеки, возврат, вкладка заказа | [Интеграция](integration) |
| Заказ не оплачен, неверная подпись | [FAQ](faq) |
| Оформление заказа MS3 | [MiniShop3: заказ](/components/minishop3/frontend/order) |
