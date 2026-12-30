---
title: ms3Dellin
description: Доставка «Деловые линии» для MiniShop3 — расчёт, терминалы, вебхуки отгрузок, вкладка заказа
author: Ibochkarev
logo: https://modstore.pro/assets/extras/ms3dellin/logo.png
modstore: https://modstore.pro/packages/delivery/ms3dellin
dependencies: [miniShop3, VueTools]
categories: delivery
compatibility:
  - modx3
  - php82
  - minishop3
  - vue3
items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Чекаут и сниппеты', link: 'checkout' },
  { text: 'Терминалы и карта', link: 'terminals' },
  { text: 'Вебхуки и менеджер', link: 'integration' },
  { text: 'FAQ', link: 'faq' },
]
---

# ms3Dellin

**ms3Dellin** подключает [API «Деловых линий»](https://dev.dellin.ru/) к [MiniShop3](/components/minishop3/) на MODX 3. Покупатель считает стоимость и выбирает тариф на чекауте: от адреса до адреса, до терминала или терминал-терминал. Менеджер видит сводку доставки на вкладке заказа, а вебхуки статусов обновляют отгрузку (`msShipment`) в MiniShop3 1.15+. MiniShop3 меняет статус заказа по своим правилам.

Пространство имён: **`ms3dellin`**. Класс доставки: `ms3dellin\Delivery\DellinDelivery`. Режимы API: `public_v1` (публичный калькулятор + app_key) и `session_v2` (авторизация по логину/паролю + app_key). Вебхук статусов: `POST /api/v1/delivery/webhook/{delivery_id}` (требует MiniShop3 1.15+ и `ms3_shipment_enabled`).

С чего начать: [Быстрый старт](quick-start).

## Возможности

- Четыре способа доставки MiniShop3 с разными `dellin_mode`: `door_door`, `door_terminal`, `terminal_door`, `terminal_terminal`. Создаются при установке/обновлении.
- Расчёт стоимости и сроков через API Dellin: публичный калькулятор v1 и сессионный v2 с кэшем sessionID (`session_cache_ttl`).
- Виджет чекаута: КЛАДР/индекс прибытия → список тарифов с ценами и сроками → выбор метода. Стоимость доставки в заказ отдаёт класс `DellinDelivery::getCost()`. Плагин **ms3Dellin Delivery** на событии `msOnGetDeliveryCost` передаёт в него черновик заказа.
- Терминалы Dellin: официальный API `v3/public/terminals.json`, фильтр по городу, iframe карты терминалов.
- Карта КЛАДР (опционально): Яндекс.Карты 2.1, обратное геокодирование на сервере (`geocode_coords`) через Яндекс Геокодер или DaData.
- Автоподстановка КЛАДР по городу и индексу через установленный пакет **mxDadata** (настройка `ms3dellin_resolve_kladr_mxdadata`).
- Габариты и вес: значения по умолчанию, коэффициенты, индивидуальные поля товара (`product_length_key` и т.п.), агрегация по корзине.
- Вкладка «Деловые линии» в карточке заказа MiniShop3 (Vue 3 + PrimeVue, требует VueTools).
- Вебхуки отгрузок MS3 1.15+: `ShipmentProviderInterface`, HMAC-SHA256, маппинг статусов Dellin в `preparing` / `shipped` / `in_transit` / `delivered` / `cancelled` / `returned` / `failed`.
- Локализация: ru, en, uk. Тексты берутся из лексиконов MODX.

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | >= 3.0.3 |
| PHP | >= 8.2 |
| MiniShop3 | >= 1.15.0-beta1 (ShipmentProviderInterface) |
| VueTools | Для CMP **Extras → Деловые линии** и вкладки заказа |
| mxDadata | Опционально, для автоподстановки КЛАДР |

## Способы доставки при установке

Resolver `ms3dellin_sync_delivery_methods()` создаёт **четыре** записи в **MiniShop3 → Настройки → Доставки** с классом `ms3dellin\Delivery\DellinDelivery`:

| `dellin_mode` | Название по умолчанию | Сценарий |
| --- | --- | --- |
| `door_door` | Dellin - от адреса до адреса | От двери отправителя до двери получателя |
| `door_terminal` | Dellin - от адреса до терминала | От двери отправителя до терминала получателя |
| `terminal_door` | Dellin - от терминала до адреса | От терминала отправителя до двери получателя |
| `terminal_terminal` | Dellin - от терминала до терминала | Терминал-терминал |

Новые доставки создаются **выключенными** (`active = 0`) и с нулевой ценой. Включите нужные в **MiniShop3 → Настройки → Доставки**: стоимость на чекауте подставляет расчёт тарифа, а не поле цены доставки. Уже существующие доставки синхронизация не выключает.

Повторный запуск не дублирует записи: синхронизация ищет доставку по `dellin_mode` и не перезаписывает пользовательские названия, поля и `validation_rules`. Подробнее: [Синхронизация доставок](settings#sinhronizaciya-dostavok).

Настройка `ms3dellin_delivery_id` **не обязательна**, resolver её не заполняет. Пустое значение означает авторежим: все доставки класса `DellinDelivery`. Если таких доставок нет, виджет работает при любой доставке.

## Установка

1. Установите MiniShop3 (1.15+) и VueTools.
2. Подключите провайдер **modstore.pro** в **Extras → Installer → Download Extras** (без него установка платного пакета падает с `Package provider not found`).
3. Скачайте и установите **ms3Dellin**.
4. Очистите кэш MODX.
5. В **Системные настройки → `ms3dellin`** задайте обязательные: `ms3dellin_derival_point`, `ms3dellin_api_mode`, `ms3dellin_app_key` (и `ms3dellin_login` / `ms3dellin_password` для `session_v2`). Всего пакет создаёт 42 настройки, полный список: [Системные настройки](settings).
6. Включите нужные способы доставки в **MiniShop3 → Настройки → Доставки**.
7. На странице чекаута вызовите сниппеты и чанки: [Чекаут и сниппеты](checkout).

После установки в меню **Extras** появляются два пункта. **Деловые линии** открывает CMP с вкладками «Тестовый расчёт», «Журнал запросов» и «Справочники». **Деловые линии → Системные настройки** ведёт на страницу настроек пространства имён `ms3dellin`.

## Разделы

| Страница | Содержание |
| --- | --- |
| [Быстрый старт](quick-start) | Установка, ключи API, первые доставки, проверка расчёта |
| [Системные настройки](settings) | Все 42 ключа `ms3dellin_*`, синхронизация доставок, события MODX |
| [Чекаут и сниппеты](checkout) | `ms3Dellin`, чанки, события JS, JS API, `ms3Dellin.Order` и `ms3Dellin.Product.cost` |
| [Терминалы и карта](terminals) | Селекты терминалов, iframe карты, действия коннектора |
| [Вебхуки и менеджер](integration) | Вебхуки отгрузок, вкладка заказа, CMP |
| [FAQ](faq) | Частые ошибки и диагностика |

## Поддержка

- Репозиторий: [modx-pro/ms3Dellin](https://github.com/modx-pro/ms3Dellin)
- Карточка на modstore: [ms3Dellin](https://modstore.pro/packages/delivery/ms3dellin)
- Документация API Dellin: [dev.dellin.ru](https://dev.dellin.ru/)
- Автор: [Ibochkarev](https://modstore.pro/authors/ibochkarev)
