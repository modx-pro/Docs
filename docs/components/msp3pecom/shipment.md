---
title: Отправления
description: Вкладка «Отправление ПЭК» в заказе, жизненный цикл отгрузки, права и маршруты отправления
---

# Отправления

## Вкладка «Отправление ПЭК» в заказе

Вкладка `msp3pecom` в карточке заказа MiniShop3 показывает отправление ПЭК: провайдера, код груза, трек-номер, статус, ссылку на накладную, если перевозчик её вернул, и кнопки **«Создать отправление»**, **«Обновить статус»**, **«Оформить возврат»**.

Плагин `msp3pecom` на событии `msOnManagerCustomCssJs` при `page === 'order'` проверяет, что способ доставки заказа принадлежит пакету, и подключает `js/mgr/order-tab.js` и `css/mgr/order-tab.css`. Модуль вкладки импортирует `vue` из Import Map менеджера.

Запросы идут в коннектор MiniShop3 (`assets/components/minishop3/connector.php`), а не в `connector_url` MODX. Параметры: `action=MiniShop3\Processors\Api\Router`, `route=/api/mgr/msp3pecom/orders/{id}/shipment...`, `HTTP_MODAUTH` из `ms3.config.token` или `MODx.siteId`.

## Права

| Действие | Право |
| --- | --- |
| Просмотр отправления | `msorder_view` или `msorder_list` |
| Создание, обновление, возврат | `msorder_save` |

Дополнительно обработчик проверяет, что способ доставки заказа имеет класс `Ibochkarev\Msp3Pecom\...`. Действия с отправлением требуют заполненных `api_login` и `api_key`.

## Маршруты отправления

Фрагмент `core/config/ms3.routes.d/manager/50-msp3pecom.php` подключает `config/routes.manager.php` с middleware `AuthMiddleware($modx, 'mgr')`.

| Метод | Маршрут | Действие |
| --- | --- | --- |
| GET | `/api/mgr/msp3pecom/orders/{id}/shipment` | Текущее отправление заказа |
| POST | `/api/mgr/msp3pecom/orders/{id}/shipment/create` | Создать отправление |
| POST | `/api/mgr/msp3pecom/orders/{id}/shipment/sync` | Обновить статус |
| POST | `/api/mgr/msp3pecom/orders/{id}/shipment/cancel` | Оформить возврат |

Ответ роутера: `{ success, message, data }`. Для отправления `data` содержит публичное представление отправления MiniShop3 (`ShipmentPublicDto`) плюс `external_id` и `label_url` из `meta`. Секреты и `meta` целиком обработчик не отдаёт.

## Жизненный цикл отправления

Отправления работают через сервис MiniShop3 `ms3_shipment_lifecycle` и таблицы `ms3_shipments` / `ms3_shipment_events`. Нужна включённая настройка `ms3_shipment_enabled`.

| Действие пакета | Метод API ПЭК |
| --- | --- |
| Создание | `/preregistration/submit/` |
| Синхронизация статуса | `/cargos/status/` |
| Возврат | `/cargos/cancelandreturncargo/` |

`PecomShipment::create()` сначала заводит локальную строку отправления через lifecycle и только потом вызывает API. После ответа `applyProviderEvent()` записывает `external_id`, трек-номер и `meta`. Если отправление уже есть с `external_id`, повторное создание возвращает его. Отправление в статусе `cancelled`, `failed` или `returned` пересоздать нельзя: ответ 409.

Статусы lifecycle: `preparing`, `shipped`, `in_transit`, `delivered`, `cancelled`, `returned`, `failed`. `StatusMap` переводит названия и id статусов ПЭК в эти значения. Неизвестный статус ПЭК не применяется: действие возвращает ошибку.

У ПЭК нет webhook: статус обновляется кнопкой **«Обновить статус»** или периодическим вызовом маршрута синхронизации.

## Ошибки вкладки

| Ответ | Причина |
| --- | --- |
| 401 | Нет или протух `HTTP_MODAUTH` |
| 403 `Access denied` | Нет прав `msorder_*` |
| 404 `Order not found` | Заказ с таким `id` не найден |
| 400 `Delivery method is not this provider` | У заказа другой способ доставки |
| 400 `Delivery provider is not configured` | Не заполнены `api_login` и `api_key` |
| 500 `Shipment lifecycle is unavailable` | Не зарегистрирован сервис `ms3_shipment_lifecycle`, проверьте `ms3_shipment_enabled` |
| 502 | Перевозчик ответил 401/403 или ошибкой API. Исходный статус перевозчика в `data.provider_status` |
| 409 | Конфликт перехода статуса |

CMP, журнал запросов и кэш: [CMP и журнал](manager).
