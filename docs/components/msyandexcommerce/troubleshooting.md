---
title: Устранение неисправностей
description: Типовые коды ошибок YCP, Pay webhook и частые вопросы
---

# Устранение неисправностей

## Ошибки и симптомы

Примеры тел ошибок:

```json
{"error":"Missing Bearer token"}
```

```json
{"reasonCode":"FORBIDDEN"}
```

| Симптом | Что проверить |
|---------|----------------|
| `503 MS2_UNAVAILABLE` | miniShop2 установлен, `$modx->getService('miniShop2')` работает |
| `503 DISABLED` | `msyandexcommerce_enabled` = да |
| `503` + `UNAUTHORIZED` | Пустой `msyandexcommerce_api_token` в настройках |
| `401` / `SESSION_REQUIRED` | Bearer = `msyandexcommerce_api_token`; для placed/cancel нужен `session_id` |
| `400 INVALID_CART` / `INVALID_JSON` | Тело JSON; в `basket/check` — непустой `items` |
| `403 BUTTON_DISABLED` | Кнопка express выключена в настройках (`button_enabled`). Это ошибка сниппета, не маршрута `api.php` |
| `413` / `PAYLOAD_TOO_LARGE` | Тело больше `max_request_bytes`. На `/v1/webhook` ответ `403` + `reasonCode: FORBIDDEN` |
| `422 EMPTY_CART` | Сессия без товаров |
| `422 BASKET_CHECK_FAILED` | Товар опубликован, не удалён, хватает остатка минус soft-reserve. Откуда читается остаток: [stock](stock) |
| `502 ORDER_CREATE_FAILED` | Логи `msyandexcommerce.log`, события `msOnBeforeCreateOrder` / `msOnCreateOrder` |
| Пустой `tables` в ответе диагностики | Переустановить пакет / resolver schema |
| Нет кнопки «Обновить склады через YCP» в MODX | Кнопка в кабинете Яндекса при способе YCP/API. [configuration](configuration#warehouses-in-cabinet). Проверка: `GET …/api/v1/warehouses` + Bearer |
| `422 NO_DELIVERY` | Активный `msDelivery`, id в `delivery_*_id`, плагин не вернул пустой список без `id`. [delivery](delivery) |
| Плагин доставки не срабатывает | Событие `ms2ycpOnDeliveryOptions` отмечено у плагина. Пакет обновлён (resolver_04). Возврат через `$modx->event->returnedValues['options']` |
| Цена доставки в кабинете в сто раз больше | Плагин умножил стоимость на 100. `price` и `cost` трактуются как рубли. [plugins](plugins) |
| Pay webhook `403 FORBIDDEN` | `yapay_webhook_enabled`, `yapay_merchant_id` = UUID из ЛК, HTTPS |
| Pay webhook `403 UNAUTHORIZED` / `TOKEN_EXPIRED` | JWT / JWKS / время сервера. Лог `msyandexcommerce.log` |
| Pay webhook `404 ORDER_NOT_FOUND` | `order.orderId` = `ycp_external_order_id`, acquiring id или numeric `msOrder.id`. Сессия placed? [payment](payment) |
| CAPTURED, статус MS2 не сменился | `status_paid_id` или `ms2_status_paid` > 0 |

`GET …/api.php/health` работает без токена. `POST …/api.php/v1/webhook` не требует Bearer.

## Частые вопросы

### Это Яндекс Пэй?

YCP — checkout (корзина, сессия, заказ). Оплата через Яндекс Пэй приходит отдельно: JWT на `POST /v1/webhook`. Включите `yapay_webhook_enabled`, укажите `yapay_merchant_id`, а в Callback URL — адрес маршрута `…/api.php/v1/webhook`. Подробнее: [payment](payment).

Пакет не является форком `mspYapay`. Если Callback URL Yapay и YCP Pay указывают на один и тот же `/v1/webhook` на хосте — конфликт путей.

### Почему не `$order->submit()`?

`submit()` завязан на сессионную корзину и может вызвать `payment->send()` / редирект / `die()`. YCP без сессии браузера создаёт заказ через xPDO + события MS2 + `changeOrderStatus`.

### Soft-reserve уменьшает remains в каталоге?

Нет. Резерв живёт в `ms_yandexcommerce_reservations` и влияет на `available_quantity` в `basket/check`. Поле остатка в каталоге пакет не декрементирует. Откуда берётся остаток: [stock](stock).

### Остаток только в TV. Это сработает?

Нет. Пакет читает `msProductData.remains`, иначе `ms2_product_remains`. TV не используется. Подробности: [stock](stock).

### Как выбрать Москву / область / СДЭК?

В настройках пакета этого нет. Нужен плагин на событие `ms2ycpOnResolveAddress` или `ms2ycpOnDeliveryOptions`. Примеры: [plugins](plugins). Контракт: [delivery](delivery).

### Почему в option цена странная?

`price` и `cost` в рублях. `350` = 350 ₽. Если плагин умножит стоимость на 100, кабинет увидит 35 000 ₽.

### Есть ли поддержка MiniShop3 / MODX 3?

Нет. Этот пакет только для miniShop2 + MODX 2.

### Пакет не ставится / «Package provider not found»

Добавьте провайдер **modstore.pro** (URL `https://modstore.pro/extras/`, email и API-ключ из ЛК modstore) и в **Show Details** при Install укажите этот провайдер. Подробно: [Установка](installation).
