---
title: Поля шаблонов
description: Полный справочник путей, доступных в HTML-шаблоне документа ms3Documents
---

# Поля шаблонов

Путь пишется через точку: <code v-pre>{{ order.num }}</code>. Один и тот же набор данных используется в предпросмотре и в документе реального заказа.

Внутри блока <code v-pre>{{#items}}</code> контекстом становится текущая строка. К полям родительского блока ведёт `../`: <code v-pre>{{ ../order.num }}</code>. Во вложенном блоке работает `../../`.

Как вставить поле: [Шаблоны документов](templates#variables). Готовые фрагменты: [Рецепты шаблонов](template-recipes).

![Панель полей документа в редакторе](/components/ms3documents/screenshots/field-picker.png)

## Документ

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `document.title` | строка | Название шаблона |
| `document.number` | строка | Номер документа |
| `document.date` | строка | Дата документа, `дд.мм.гггг` |
| `document.generated_at` | строка | Дата и время формирования, `дд.мм.гггг чч:мм` |
| `document.is_preview` | логическое | `true` в предпросмотре |

## Компания

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `company.name` | строка | Название продавца |
| `company.address` | строка | Адрес |
| `company.phone` | строка | Телефон |
| `company.email` | строка | Email |
| `company.inn` | строка | ИНН |
| `company.kpp` | строка | КПП |
| `company.bank_name` | строка | Банк |
| `company.bank_account` | строка | Расчётный счёт |
| `company.bank_bik` | строка | БИК |
| `company.bank_corr` | строка | Корреспондентский счёт |
| `company.director_title` | строка | Должность руководителя |
| `company.director_name` | строка | ФИО руководителя |
| `company.accountant_name` | строка | ФИО бухгалтера |
| `company.logo_src` | строка | Логотип как `data:` URI или пусто |
| `company.stamp_src` | строка | Печать как `data:` URI или пусто |
| `company.has_logo` | логическое | Логотип задан |
| `company.has_stamp` | логическое | Печать задана |
| `company.has_director` | логическое | Задано ФИО руководителя |
| `company.has_accountant` | логическое | Задано ФИО бухгалтера |
| `company.has_bank` | логическое | Задан хотя бы один банковский реквизит |

Логические поля удобно использовать в блоках: <code v-pre>{{#company.has_bank}} ... {{/company.has_bank}}</code>.

## Покупатель

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `customer.name` | строка | Имя покупателя |
| `customer.contact` | строка | Контактное лицо, сейчас совпадает с `customer.name` |
| `customer.first_name` | строка | Имя |
| `customer.last_name` | строка | Фамилия |
| `customer.email` | строка | Email |
| `customer.phone` | строка | Телефон |
| `customer.address` | строка | Адрес одной строкой |
| `customer.index` | строка | Индекс |
| `customer.country` | строка | Страна |
| `customer.region` | строка | Регион |
| `customer.city` | строка | Город |
| `customer.metro` | строка | Метро |
| `customer.street` | строка | Улица |
| `customer.building` | строка | Дом |
| `customer.entrance` | строка | Подъезд |
| `customer.floor` | строка | Этаж |
| `customer.room` | строка | Квартира или офис |
| `customer.address_comment` | строка | Комментарий к адресу |
| `customer.inn` | строка | ИНН покупателя |
| `customer.kpp` | строка | КПП покупателя |

Незаполненное поле в заказе даёт пустую строку.

## Заказ

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `order.num` | строка | Номер заказа |
| `order.date` | строка | Дата заказа, `дд.мм.гггг` |
| `order.updated_at` | строка | Дата изменения, `дд.мм.гггг чч:мм`, или пусто |
| `order.status` | строка | Название статуса |
| `order.context` | строка | Ключ контекста, например `web` |
| `order.comment` | строка | Комментарий к заказу |
| `order.weight` | строка | Вес заказа |
| `order.currency` | строка | Символ валюты из `ms3_currency_symbol` |
| `order.cost_formatted` | строка | Итоговая сумма заказа |
| `order.cart_cost_formatted` | строка | Сумма товаров |
| `order.delivery_cost_formatted` | строка | Стоимость доставки |

## Позиции

Блок <code v-pre>{{#items}}</code> повторяется для каждой строки заказа.

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `items.position` | строка | Номер строки с 1 |
| `items.name` | строка | Наименование |
| `items.sku` | строка | Артикул |
| `items.count` | строка | Количество |
| `items.weight` | строка | Вес позиции |
| `items.vendor` | строка | Производитель |
| `items.made_in` | строка | Страна производства |
| `items.old_price_formatted` | строка | Старая цена или пусто |
| `items.tags` | строка | Метки |
| `items.color` | строка | Цвет из опций |
| `items.size` | строка | Размер из опций |
| `items.options_text` | строка | Все опции одной строкой |
| `items.price_cents` | число | Цена в копейках |
| `items.cost_cents` | число | Сумма в копейках |
| `items.price_formatted` | строка | Цена с валютой |
| `items.cost_formatted` | строка | Сумма с валютой |
| `items.options` | список | Опции позиции для блока <code v-pre>{{#options}}</code> |
| `items.option_<ключ>` | строка | Значение опции, например `items.option_material` |

Внутри <code v-pre>{{#options}}</code> доступны поля:

| Путь | Что содержит |
| --- | --- |
| `key` | Ключ опции |
| `caption` | Название опции из MiniShop3 или ключ |
| `value` | Значение |

```html
{{#items}}
<p>{{ position }}. {{ name }} — {{ count }} × {{ price_formatted }} = {{ cost_formatted }}</p>
{{#options}}<span>{{ caption }}: {{ value }}</span>{{/options}}
{{/items}}
```

Поля `option_<ключ>` создаются для каждой опции заказа, кроме `article`, `sku`, `color`, `size` и `product_key`. У цвета и размера есть отдельные поля.

## Доставка и оплата

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `delivery.name` | строка | Название способа доставки |
| `delivery.cost_formatted` | строка | Стоимость доставки с валютой |
| `payment.name` | строка | Название способа оплаты |
| `payment.link` | строка | Платёжная ссылка или пусто |

`payment.link` печатается, только если в шаблоне включён `include_payment_link` и MiniShop3 уже сохранил ссылку на оплату для открытой попытки заказа. Генерация документа оплату не начинает.

## Итоги

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `totals.cart_formatted` | строка | Сумма товаров |
| `totals.delivery_formatted` | строка | Сумма доставки |
| `totals.adjustment_formatted` | строка | Корректировка |
| `totals.has_adjustment` | логическое | Корректировка не равна нулю |
| `totals.gross_formatted` | строка | Итого с НДС |
| `totals.net_formatted` | строка | Сумма без НДС |
| `totals.vat_formatted` | строка | Сумма НДС |
| `totals.item_count` | число | Число строк заказа |
| `totals.item_count_word` | строка | Слово «наименование» в нужной форме |
| `totals.amount_words` | строка | Сумма прописью |

## НДС

| Путь | Тип | Что содержит |
| --- | --- | --- |
| `vat.rate` | строка | Ставка в процентах |
| `vat.label` | строка | Подпись ставки |
| `vat.prices_include_vat` | логическое | Цены включают НДС |
| `vat.delivery_taxable` | логическое | Доставка облагается |
| `vat.net_cents` | число | Нетто в копейках |
| `vat.vat_cents` | число | НДС в копейках |
| `vat.gross_cents` | число | Брутто в копейках |
| `vat.net_formatted` | строка | Нетто |
| `vat.vat_formatted` | строка | НДС |
| `vat.gross_formatted` | строка | Брутто |
| `vat.cart_net_formatted` | строка | Товары без НДС |
| `vat.cart_vat_formatted` | строка | НДС товаров |
| `vat.delivery_net_formatted` | строка | Доставка без НДС |
| `vat.delivery_vat_formatted` | строка | НДС доставки |
| `vat.adjustment_vat_formatted` | строка | НДС корректировки |

## Блоки и условия

```html
{{! Комментарий не попадает в PDF }}

{{#items}}
  {{ position }}. {{ name }}
{{/items}}

{{^items}}
  <p>В заказе нет позиций.</p>
{{/items}}

{{#totals.has_adjustment}}
  <p>Корректировка: {{ adjustment_formatted }}</p>
{{/totals.has_adjustment}}

{{#company.has_stamp}}
  <img src="{{ stamp_src }}" alt="Печать">
{{/company.has_stamp}}
```

<code v-pre>{{#...}}</code> показывает блок для непустого значения, списка или объекта. <code v-pre>{{^...}}</code> — для пустого значения, `null`, `false`, пустой строки и пустого списка.

## Форматирование

- Поля `*_formatted` уже содержат разделители разрядов и символ валюты в позиции из `ms3_currency_position`.
- Поля `*_cents` — целые числа в копейках, без форматирования.
- Даты приходят строками: `дд.мм.гггг` для даты и `дд.мм.гггг чч:мм` для даты со временем.
- Все значения экранируются. Сырой HTML из данных заказа в шаблон вставить нельзя.

Служебные ключи заказа (`token`, `uuid`, `idempotency_key`, `password`, `user_id`, `customer_id`, `payment_link`) в шаблон не передаются.
