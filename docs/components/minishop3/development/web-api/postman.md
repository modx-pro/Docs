---
title: Postman-коллекция
description: "Готовая коллекция Postman и окружение для интеграционного тестирования Web API MiniShop3"
---

# Postman-коллекция

Коллекция покрывает все 58 маршрутов Web API (`/api/v1`) из `config/routes/web.php`. Она подходит для ручного обхода сценариев и для прогона в Postman Collection Runner / Newman.

## Скачать

- [Коллекция Web API](/components/minishop3/minishop3-web-api.postman_collection.json)
- [Окружение](/components/minishop3/minishop3-web-api.postman_environment.json)

Исходник коллекции живёт в репозитории MiniShop3: `core/components/minishop3/tests/Postman/`. Контрактный тест `tests/Unit/Router/PostmanCollectionContractTest.php` сверяет набор запросов с маршрутами и не даёт коллекции расходиться с кодом.

## Импорт и первый запрос

1. Импортируйте оба JSON-файла в Postman (**Import → File**).
2. Выберите окружение **MiniShop3 Web API - local**.
3. Укажите `baseUrl` — полный путь до `api.php`, например `https://shop.example/assets/components/minishop3/api.php`.
4. Выполните **Customer - Auth → Token get (bootstrap)**. Ответ содержит `data.token`; встроенный test-скрипт сохранит его в переменную `token`.
5. Проверьте **Health** и **Catalog → Product list** — эти методы публичные.

## Переменные

| Переменная | Откуда берётся |
| --- | --- |
| `token` | `data.token` ответов `login`, `token/get`, `token/refresh` (заполняется автоматически) |
| `customerId`, `tokenExpiresAt` | `data.customer.id` и `data.expires_at` тех же ответов |
| `productId`, `categoryId`, `deliveryId`, `paymentId` | ID тестовых сущностей вашего сайта |
| `productKey` | `data.last_key` из ответа **Cart add** |
| `addressId`, `addressHash` | `data.id` и `data.hash` из ответа **Address create** |
| `orderId` | из **Order submit** или **Orders list** |
| `resetToken`, `verificationToken` | токены из писем (вручную) |
| `webhookSignature` | HMAC-подпись raw body от провайдера (вручную) |

В окружении нет паролей и секретов: все чувствительные значения пустые и заполняются во время прогона.

## Структура коллекции

| Раздел | Что проверяет |
| --- | --- |
| Health | доступность API |
| Catalog - Product / Category | каталог, фильтры, галерея, дерево категорий |
| Checkout discovery | активные доставки и оплаты |
| Cart | добавление, изменение, удаление, очистка |
| Order - Checkout | черновик, поля, стоимость, адрес, оформление |
| Customer - Auth | токен, вход, регистрация, сброс пароля, верификация email |
| Customer - Cabinet | профиль, адреса, история заказов и отмена |
| Webhooks | webhook-запросы доставки и оплаты с подписью провайдера |

## Типичный прогон

```text
Token get → Health → Product list → Category tree
→ Delivery list / Payment list (взять реальные ID)
→ Cart add → Cart get → Order set fields → Order cost → Order submit
→ Login → Me → Addresses list → Address create → Orders list
→ Token refresh
```

## Ограничения

- HttpOnly-куку `ms3_token` Postman-скрипт не читает: токен берётся только из тела ответа. Поэтому нужен bootstrap через `/customer/token/get`.
- По умолчанию действует лимит 60 запросов/минуту с IP (`ms3_rate_limit_max_attempts`). Для полного прогона поднимите настройку на тестовом сайте.
- `/order/submit` требует непустую корзину и совместимую пару доставка/оплата.
- Webhook-запросы содержат пример тела: формат и заголовок зависят от провайдера, без верной подписи ответ будет `401`.

Подробнее о формате запросов и ответов: [Карта эндпоинтов](endpoints), [Примеры](examples), [Ошибки](errors).
