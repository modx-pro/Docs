---
title: События GA4
description: События электронной коммерции GA4 от ms3GoogleEcommerce — view_item, view_item_list, add_to_cart, purchase и промо с примерами payload
---

# События GA4

Примеры сняты со стенда MODX + MiniShop3 и приведены для транспорта `gtm`: события лежат в `dataLayer` объектом `{event, ecommerce}`. Перед каждым событием пакет кладёт в `dataLayer` сброс `{"ecommerce": null}`. Длинные списки позиций в примерах сокращены, общее число указано в тексте.

Транспорт `gtag` отправляет те же параметры верхним уровнем, без обёртки `ecommerce`: `gtag('event', 'view_item', {...})`. Пример для `gtag` — в разделе [view_item](#view_item).

Правило едино для списка, клика, карточки, корзины и покупки: у позиции один `item_id` — артикул, если он задан, иначе ID ресурса. Для штатных карточек сервер подставляет артикулы по ID ресурса в `window.ms3ecArticles`. В своей вёрстке задавайте артикул атрибутом `data-ms3ye-article` ([Интеграция и разметка](integration#markup)).

## Соответствие событий

| Событие витрины | GA4 | Когда уходит | Переключатель |
| --- | --- | --- | --- |
| Просмотр товара | `view_item` | Открытие карточки товара | `ms3ga4_send_detail` |
| Просмотр списка | `view_item_list` | Показ каталога или списка товаров на экране | `ms3ga4_send_impressions` |
| Клик по товару в списке | `select_item` | Клик по карточке, до перехода на страницу товара | `ms3ga4_send_click` |
| Добавление в корзину | `add_to_cart` | Добавление товара и изменение его количества | `ms3ga4_send_add` |
| Удаление из корзины | `remove_from_cart` | Удаление товара и очистка корзины | `ms3ga4_send_remove` |
| Покупка | `purchase` | Создание заказа на сайте | `ms3ga4_send_purchase` |
| Просмотр промо | `view_promotion` | Промо-блок появился на экране | `ms3ga4_send_promo_view` |
| Клик по промо | `select_promotion` | Клик по промо-блоку | `ms3ga4_send_promo_click` |

## view_item_list

Уходит при показе списка товаров. `index` — позиция карточки в списке, `discount` — размер скидки по старой цене.

```json
{"event": "view_item_list", "ecommerce": {"currency": "RUB", "value": 262059.3, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "discount": 4706, "index": 1},
  {"item_id": "ART-000073", "item_name": "Смартфон Siemens Mini 256GB", "price": 48606.3, "quantity": 1, "item_brand": "Siemens", "discount": 5400.7, "index": 2}
]}}
```

В событии на стенде было 6 позиций. `value` — сумма `price * quantity` по позициям списка.

## select_item

Уходит при клике по карточке в списке, до перехода на карточку товара. В событие попадает одна позиция.

```json
{"event": "select_item", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "discount": 4706, "index": 1}
]}}
```

## view_item

Уходит при открытии карточки товара. Категории товара лежат в полях `item_category` … `item_category5`, по числу уровней из настройки глубины категорий.

```json
{"event": "view_item", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "Графические планшеты"}
]}}
```

Тот же вызов при транспорте `gtag`:

```json
{"args": ["event", "view_item", {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "Графические планшеты"}
]}]}
```

## add_to_cart

Уходит при добавлении товара в корзину и при изменении его количества. `quantity` — добавленное количество. События корзины (`add_to_cart` и `remove_from_cart`) плагин обрабатывает с приоритетом 10. Снимок берётся после плагинов скидок, которые пересчитывают строки на тех же событиях, поэтому цены и скидки в событии уже итоговые.

```json
{"event": "add_to_cart", "ecommerce": {"currency": "RUB", "value": 95007, "items": [
  {"item_id": "ART-000190", "item_name": "Кофемашина Electrolux Series X", "price": 95007, "quantity": 1, "item_brand": "Electrolux", "item_category": "Электроника"}
]}}
```

## remove_from_cart

Уходит при удалении товара из корзины и при очистке корзины. `quantity` — сколько единиц удалено.

```json
{"event": "remove_from_cart", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "Графические планшеты", "discount": 4706}
]}}
```

При удалении трёх единиц `quantity` равен `3`, а `value` — сумме за удалённое количество.

## purchase

Уходит один раз на заказ при создании заказа на сайте. `transaction_id` — номер заказа. `value` — сумма `price * quantity` по позициям, без доставки. Стоимость доставки при ненулевом значении уходит отдельным полем `shipping`, купон — полем `coupon`, если задан.

```json
{"event": "purchase", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "Графические планшеты", "discount": 4706}
], "transaction_id": "2612/8"}}
```

Пример с доставкой. Стоимость заказа — 42854 (42354 за товар + 500 за доставку), `value` остаётся суммой позиций:

```json
{"event": "purchase", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1, "item_brand": "Lenovo", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "Графические планшеты", "discount": 4706}
], "transaction_id": "2612/1", "shipping": 500}}
```

Если у покупателя заполнен email или телефон, к покупке добавляется объект `user_data` рядом с `ecommerce`. Туда уходят только SHA-256-хеши: `email_address` для email и `phone_number` для телефона. Исходные значения сервер не передаёт.

```json
{"event": "purchase", "ecommerce": {"currency": "RUB", "value": 42354, "items": [
  {"item_id": "ART-000053", "item_name": "Пылесос Lenovo Neo", "price": 42354, "quantity": 1}
], "transaction_id": "2612/8"}, "user_data": {"email_address": "6a6c26195c3682faa816966af789717c3bfa834eee6c599d667d2b3429c27cfd", "phone_number": "aaa3a8d51bbd45911d65744e547c0b7094464669438951c04b8a86c56e1ce8db"}}
```

В примере контакты покупателя: `buyer@example.com` и `+7 999 123-45-67`. Email обрезается по краям и приводится к нижнему регистру. Телефон нормализуется к E.164: префикс `00` заменяется на `+`, номер без кода страны (`+`) или короче семи цифр не хешируется. При транспорте `gtag` объект `user_data` передаётся параметром события верхним уровнем, вместе с остальными параметрами.

Пакет отправляет `purchase` только для заказов, созданных на сайте. Заказ из менеджера MODX в `purchase` не попадает.

### Большая покупка {#large-purchase}

GA4 принимает не больше 200 позиций в одном событии. Заказ на 225 позиций уходит двумя событиями с одним `transaction_id`. Для каждой части `value` пересчитывается по её позициям.

```json
{"event": "purchase", "ecommerce": {"currency": "RUB", "value": 15289329.2, "items": [
  {"item_id": "ART-ACER-PLUS-156", "item_name": "Ноутбук Acer Plus 15.6\"", "price": 103068, "quantity": 1, "item_brand": "Acer", "item_category": "Электроника", "item_category2": "Аудиотехника", "item_category3": "Саундбары"}
], "transaction_id": "2612/6"}}
```

```json
{"event": "purchase", "ecommerce": {"currency": "RUB", "value": 2153771.4, "items": [
  {"item_id": "ART-000236", "item_name": "Тренажёр Sony Air", "price": 98608, "quantity": 1, "item_brand": "Sony", "item_category": "Электроника", "item_category2": "Планшеты", "item_category3": "iPad"}
], "transaction_id": "2612/6"}}
```

| Событие | Позиций | `value` |
| --- | --- | --- |
| Часть 1 | 200 | 15289329.2 |
| Часть 2 | 25 | 2153771.4 |
| Итого | 225 | 17443100.6 |

Сумма `value` частей совпадает с суммой строк заказа. В примерах показана одна позиция, в реальном событии их 200 и 25.

## view_promotion

Уходит, когда промо-блок с разметкой `data-ms3ye-promo-*` появился на экране. Поля промо лежат на уровне события, а не позиции.

```json
{"event": "view_promotion", "ecommerce": {"promotion_id": "stand-sale", "promotion_name": "Stand Sale", "creative_name": "Banner1", "creative_slot": "stand"}}
```

## select_promotion

Уходит при клике по промо-блоку.

```json
{"event": "select_promotion", "ecommerce": {"promotion_id": "stand-sale", "promotion_name": "Stand Sale", "creative_name": "Banner1", "creative_slot": "stand"}}
```
