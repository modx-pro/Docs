---
title: eCommSender
description: Электронная коммерция для miniShop2 — события dataLayer (GA4, Яндекс Метрика, GTM) и серверная отправка покупок по Measurement Protocol.
categories: other
outline: [ 2,3 ]
lastUpdated: true
logo: https://modstore.pro/assets/extras/ecommsender/logo.jpg
author: ShevArtV
modstore: https://modstore.pro/packages/integration/ecommsender
repository: https://github.com/ShevArtV/ecommsender
items: [
  { text: 'Начало работы', link: 'index' },
  { text: 'Системные события', link: 'events' },
]
---

# eCommSender

Отправка данных электронной коммерции из магазина на miniShop2 в системы аналитики:
просмотры и клики по товарам, работа с корзиной, оформление и оплата заказа. Данные
формируются чанками, поэтому структуру события под GA4, Яндекс Метрику или
серверный GTM вы задаёте сами.

- События в браузере уходят в `dataLayer` (имя массива настраивается).
- Покупка и создание заказа дополнительно отправляются **с сервера** по Measurement
  Protocol — даже если покупатель не вернулся на сайт после оплаты.
- Контакты покупателя (email, телефон) передаются только sha256-хешами.

## Требования

- MODX 2.6–2.8, PHP 7.4+;
- miniShop2, pdoTools;
- [UniversalEventBus](https://modstore.pro/packages/utilities/universaleventbus) 1.4.0-rc+ — шина
  событий, через которую серверные события доставляются в браузер.

## Быстрый старт

1. Установите пакет из modstore.
2. Скопируйте `core/components/ecommsender/services/config.inc.php` в своё место (например,
   в каталог своего компонента) и укажите путь к копии в настройке `ecs_config_path`.
3. Скопируйте чанки пакета (`ecsSingleProductTpl`, `ecsListProductsTpl`, `ecsOrderTpl`,
   `ecsMeasurementTpl`) под своими именами, поправьте структуру данных и укажите их имена
   в конфигурации.
4. Установите на сайт код счётчика (Метрика, GTM или gtag).

## Конфигурация

Файл конфигурации — PHP-массив:

| Ключ | Назначение |
|---|---|
| `chunks` | событие → имя чанка. Чанк должен вернуть валидный JSON. Пустое имя — событие не отправляется |
| `templateIds` | id шаблонов ключевых страниц: `orderForm`, `cart`, `successPay` |
| `payedStatuses` | id способа оплаты → id статуса (или массив статусов), при переходе в который заказ считается оплаченным |
| `paymentKeyParams` | id способа оплаты → параметр ссылки на оплату, в котором лежит ключ оплаты |
| `savedCookiesOnCreatingOrder` | куки аналитики, которые сохраняются в свойства заказа при его создании (`_ga`, `_ym_uid`, `_fbp` и т. п.) |
| `hashedKeys` | поля покупателя и заказа, которые передаются sha256-хешами (`email`, `phone` …) |
| `orderFormFields` | с 1.4.1: дополнительные поля формы оформления, которые попадают в данные заказа для чанков и слушателей (см. ниже) |
| `redefinedSubmit` | переопределять ли отправку формы заказа miniShop2, чтобы `order_created` успел попасть в `dataLayer` |
| `measurementProtocol` | серверная отправка: `events` (событие → чанк), `requestUrl`, `token`, `counterId`, `clientIdKey`, `sessionIdKey` |

Для GTM в `requestUrl` можно использовать плейсхолдер `{site_url}`:
`{site_url}/tm42/g/collect`.

### События

`click`, `detail`, `impressions`, `add`, `remove`, `view_minicart`, `view_cart`,
`initiate_fast_order`, `initiate_checkout`, `add_shipping_info`, `add_payment_info`,
`order_created`, `dl_purchase`, `purchase`.

::: warning
`dl_purchase` и `purchase` взаимоисключающие: если отправлено одно, второе для этого
заказа не отправляется.
:::

`add_shipping_info` отправляется, когда выбрана доставка и заполнены все её обязательные
поля (`msDelivery.requires`). Список полей можно подменить событием
[`ecsOnGetRequires`](events#ecsongetrequires).

### Поля формы заказа

С версии 1.4.1 при изменении формы оформления (`ecsOnAddToOrder`) в данные заказа (`orderData`)
попадают только поля из белого списка: `receiver`, `email`, `phone`, `payment`, `delivery`,
`comment`, поля `msOrderAddress`, обязательные поля выбранной доставки
([`ecsOnGetRequires`](events#ecsongetrequires)) и ключи `hashedKeys`. Свои поля формы, которые
читают чанки или слушатели, перечислите в `orderFormFields`:

```php
'orderFormFields' => ['phone_code'],
```

Поля `id`, `num`, `status`, `cost`, `cart_cost`, `delivery_cost`, `weight`, `context`,
`properties`, `user_id`, `order_id`, `createdon`, `updatedon` из формы не берутся никогда:
раньше скрытое поле `id` в форме (например, id товара) подменяло id заказа, и аналитика
записывалась в чужой заказ.

## Системные настройки

| Настройка | Назначение |
|---|---|
| `ecs_config_path` | путь к файлу конфигурации |
| `ecs_frontend_js` | путь к скрипту фронтенда |
| `ecs_product_selector` | CSS-селектор карточки товара (по умолчанию `.ms2_form`) |
| `ecs_product_link_selector` | CSS-селекторы ссылок на товар для события `click`; пусто — клики не отслеживаются |
| `ecs_list_attr_name` | data-атрибут списка товаров (по умолчанию `data-ecs-list`) |
| `ecs_data_param_name` | имя массива, в который пишутся события (по умолчанию `dataLayer`) |
| `ecs_redirect_timeout` | задержка перед переходом на оплату или страницу «Спасибо», мс |
| `ecs_debug`, `ecs_log_level` | логирование через mxLogger (если установлен) |
| `ecs_protected_order_keys` | с 1.4.2: ключи `properties` заказа, которые защищает плагин `ecsOrderGuard` (по умолчанию `analytics,order_created,purchase,dl_purchase`) |
| `ecs_mp_blocked_hosts` | с 1.5.0: шаблоны хостов через запятую (`*.prod.site.com`), с которых не уходят хиты Measurement Protocol. Пусто — запрета нет |
| `ecs_mp_blocked_contexts` | с 1.5.0: ключи контекстов через запятую (`mgr`), из которых не уходят хиты Measurement Protocol. Пусто — запрета нет |

## Хеши данных покупателя

С версии 1.5.0 после события [`ecsOnBeforeHashUserData`](events#ecsonbeforehashuserdata),
кроме `hash_<ключ>` из `hashedKeys`, в чанках доступны дополнительные плейсхолдеры. Значение —
SHA-256, 64 hex-символа в нижнем регистре; поле, пустое после нормализации, не хешируется.
Для работы нужен непустой `hashedKeys` в конфиге.

| Плейсхолдер | Нормализация |
|---|---|
| `hash_<ключ телефона>_e164` (`orderData.hash_phone_e164`, `userData.hash_phone_e164`, `userData.hash_mobilephone_e164`) | телефон в E.164: `+` и все цифры. Пишется, только если номер начинается с `+` или `00` (код страны), иначе хеша нет |
| `orderData.hash_first_name`, `orderData.hash_last_name` | нижний регистр, без пунктуации и символов, без пробелов по краям; пробелы внутри остаются |
| `orderData.hash_city` | нижний регистр, без пунктуации, символов и пробелов |
| `orderData.hash_state` | для США — двухбуквенный код штата (`california` → `ca`), для остальных стран — как город |
| `orderData.hash_zip` | нижний регистр, без пробелов и дефисов; для США — первые 5 цифр |
| `orderData.hash_country` | ISO 3166-1 alpha-2 в нижнем регистре; значение не из двух латинских букв не хешируется |

`hash_phone` по-прежнему считается только из цифр (формат Meta), `hash_phone_e164` — с `+`
(формат Google Ads). Номер без кода страны приведите к E.164 в `ecsOnBeforeHashUserData`.

Источники: ключи `first_name`, `last_name`, `city`, `state`, `zip`, `country` в `orderData`
(их можно вернуть из `ecsOnBeforeHashUserData`) главнее полей адреса заказа `address_city`,
`address_region`, `address_index`, `address_country`. Страна берётся только из адреса доставки.

::: warning
Без `first_name`/`last_name` имя и фамилия берутся из `address_receiver`: первое слово
и остаток. Для формата «Фамилия Имя» поля перепутаются — надёжнее отдать их через событие:

```php
$modx->event->returnedValues['orderData'] = [
    'first_name' => $props['firstname'],
    'last_name' => $props['lastname'],
];
```

:::

## Запрет отправки Measurement Protocol

С версии 1.5.0 серверную отправку можно запретить со стендов и из админки:

- `ecs_mp_blocked_hosts` — шаблоны хоста через запятую, например `*.prod.site.com`. Хост —
  `HTTP_HOST` запроса; без него (CLI, cron) — системная настройка `http_host`;
- `ecs_mp_blocked_contexts` — ключи контекстов через запятую. `mgr` — оформление и смена
  статуса заказа в админке; запрос админки и её коннекторов распознаётся, даже если шина
  переключила контекст по cookie `ueb_context`.

При совпадении хиты MP не уходят, а в mxLogger пишется запись уровня error (видна при
штатном `ecs_log_level`) `MP skipped <событие>: host|context <значение>` с содержимым хитов
(`ms` замаскирован). Событие заказа при этом считается отправленным: флаг в `properties`
заказа ставится, и повторно событие не уйдёт. По умолчанию настройки пустые — отправка
как раньше.

::: warning
Запрет касается только Measurement Protocol. Пуши в `dataLayer` (браузер → GTM) этими
настройками не останавливаются.
:::

## Разметка

Просмотр списка товаров (`impressions`) — атрибуты на обёртке списка:

```html
<div data-ecs-list="catalog|Каталог" data-ueb-event="show" data-ueb-once="1">
  …карточки товаров…
</div>
```

Открытие мини-корзины в модальном окне и окна быстрого заказа:

```html
<button data-ueb-event="open" data-ueb-params="eventName:ecsViewMiniCart">Корзина</button>
<button data-ueb-event="open" data-ueb-params="eventName:ecsFastOrderWithCart">Купить в 1 клик</button>
```

Отключить отслеживание целиком можно, сняв привязку плагина `ecsEventWatcher` к нужным
системным событиям.

## Защита от дублей

С версии 1.2.0:

- События, привязанные к заказу (`order_created`, `dl_purchase`, `purchase`),
  захватываются атомарно: под блокировкой MySQL (`GET_LOCK`) флаг заказа перечитывается
  из базы и ставится до отправки. Параллельные запросы — вебхук платёжной системы и
  возврат покупателя на сайт — больше не отправляют покупку дважды.
- Каждый пуш получает поля `event_uid` (уникальный идентификатор) и `event_time` (время
  формирования на сервере, мс). Скрипт не кладёт в `dataLayer` пуш, `event_uid` которого
  уже встречался в этой вкладке (`sessionStorage`, ключ `ecsSeenEvents`), и пуш старше
  30 минут. Так повторная доставка из очереди шины при перезагрузке страницы или в новой
  вкладке не создаёт дублей.
- Measurement Protocol кодирует строку запроса по RFC 3986 (пробел — `%20`).
- С версии 1.4.0 в `dataLayer` попадают только события своей вкладки: какой вкладке они
  принадлежат, решает шина (`detail.own`, UniversalEventBus 1.4.0-rc+). События рендера
  страницы (`view_item`, `view_cart`, `begin_checkout`, `dl_purchase`) шина адресует по id
  страницы. Метка `event_page` и `ecsConfig.pageId` из 1.3.1 убраны.
- С версии 1.4.0 ответ на оформление заказа хранится в памяти вкладки, которая отправила заказ,
  и на оплату переходит только она. Если событие заказа от шины не пришло за 5 с после того, как
  шина приняла его (`fallbackRedirectTimeout` в `ecsConfig`), переход выполняется по таймеру.

::: tip
Поле называется `event_uid`, а не `event_id`: `event_id` зарезервирован для склейки
браузерного и серверного событий в системах аналитики.
:::

## Порядок плагинов на событиях корзины

С версии 1.2.0 плагин `ecsEventWatcher` подписан на `msOnAddToCart`, `msOnChangeInCart`
и `msOnRemoveFromCart` с приоритетом `10` — после скидочных плагинов, которые меняют цену
позиции на тех же событиях. Благодаря этому `add` уходит с ценой уже со скидкой.

## Защита данных аналитики в заказе

С версии 1.4.2 плагин `ecsOrderGuard` на `msOnBeforeSaveOrder` (приоритет `100`) не даёт
стереть данные аналитики в `properties` заказа. Типичный случай — платёжка: она получает
объект заказа, загруженный до того, как eCommSender записал `analytics` и отметку
`order_created`, добавляет свой ключ и сохраняет `properties` целиком.

При сохранении существующего заказа с изменёнными `properties` плагин читает их из базы.
Ключ из настройки `ecs_protected_order_keys`, который есть в базе, но отсутствует
в сохраняемом объекте, возвращается целиком. Ключи, которые в объекте есть (в том числе
ключи платёжек), не перезаписываются. Новые заказы и сохранения без изменения `properties`
плагин пропускает без запроса к базе. Возврат пишется в лог MODX уровнем INFO: id заказа,
`mode`, способ оплаты и список ключей.

Свои ключи добавляются в настройку через запятую. Плагин не зависит от классов eCommSender
и может работать отдельно от пакета.

::: warning
Прямой SQL `UPDATE` защиту обходит. Вложенные поля ключа не сливаются: если ключ есть
в объекте, сохраняется его значение. Удалить защищённый ключ сохранением объекта нельзя —
уберите ключ из настройки или удалите его запросом к базе.
:::
