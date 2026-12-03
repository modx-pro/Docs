---
title: msProductDiscounts
description: Создание скидок на товары с широкими возможностями настройки

author: shevartv
modstore: https://modstore.pro/packages/discounts/msproductdiscounts

items: [
  { text: 'Создание скидок', link: 'discounts' },
  { text: 'Создание промокодов', link: 'promocodes' },
  { text: 'Javascript', link: 'javascript' },
  { text: 'Кейсы', link: 'cases' },
]

dependencies: [ 'miniShop2', 'SendIt' ]
categories: discounts
---

# msProductDiscounts

`msProductDiscounts` предназначен для управления скидками на товары интернет-магазина на базе `miniShop2`. Работает с модификациями товаров созданными с помощью компонента `msOptionsPrice2`.

## Возможности

1. Скидки на отдельные категории товаров.
2. Скидки для отдельных групп пользователей.
3. Скидки на отдельные товары.
4. Скидки на товары с определенными значениями опций (например, только на товары красного цвета).
5. Скидки на отдельные модификации товара (требуется компонент `msOptionsPrice2`).
6. Скидки ограниченные по времени (от 1 часа).
7. Скидки в определенные дни недели.
8. Скидки на каждый N-ый товар в корзине.
9. Несколько скидок на один товар.
10. Задание своих условий применения скидок.
11. Разделение скидок по контекстам.
12. Создание промокодов.
13. Ограничение количества применений промокодов.
14. Ограничение периода действия промокодов.
15. Привязка нескольких скидок к одному промокоду.
16. Журнал действий менеджеров со скидками и промокодами.

## Разделение доступа в менеджере

Начиная с версии `2.7.0-rc`, установщик создаёт шаблон политик
`msproductdiscountsTemplate` и две готовые политики:

| Политика | Что разрешает |
|---|---|
| `msproductdiscountsFull` | Управление скидками и промокодами |
| `msproductdiscountsPromocodes` | Управление только промокодами |

Назначьте нужную политику группе пользователей в разделе управления доступом вместе с
обычной политикой входа в менеджер. Минимальной ролью в записи ACL можно разделить доступ
внутри одной группы: например, полную политику выдать роли Super User, а политику только
для промокодов — роли Member.

MODX объединяет разрешения всех подходящих записей ACL. Поэтому не назначайте пользователю
другую политику, содержащую разрешение `mspd_discounts`, если он должен работать только с
промокодами. Пользователь `sudo` по правилам MODX сохраняет полный доступ.

## Системные настройки

| Ключ                           | Значение                            | Для чего                                                                                                                                                                                              |
|--------------------------------|-------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **mspd_base_ctx**              | `web`                               | чтобы строить дерево категорий и товаров, если оставить пустым будет предложен выбор при добавлении скидки.                                                                                           |
| **mspd_cart_sort_direction**   | `DESC`                              | чтобы применять скидку сначала к более дорогим товарам, поставьте `ASC` для применения скидки в первую очередь к более дешёвым товарам.                                                               |
| **mspd_tpls_with_cart**        |                                     | чтобы работала актуализация корзины, укажите ID шаблонов, в которых отображается корзина.                                                                                                             |
| **mspd_catalog_root_id**       |                                     | чтобы корректно строилось дерево категорий в интерфейсе управления скидкой                                                                                                                            |
| **mspd_debug**                 | `Нет`                               | для включения режима отладки, данные будут выводится в Журнал ошибок                                                                                                                                  |
| **mspd_hidden_class**          | `d-none`                            | чтобы скрывать не нужную информацию, но в комплекте стилей для фронтенда нет, поэтому определять класс скрытия нужно самостоятельно                                                                   |
| **mspd_frontend_js**           | значение под таблицей<sup>*</sup>   | чтобы можно было указать путь к кастомному файлу JS.                                                                                                                                                  |
| **mspd_many_behaviour**        | `3`                                 | для возможности применять несколько скидок сразу и управлять порядком применения скидок                                                                                                               |
| **mspd_product_limit**         | `10`                                | для ограничения количества результатов поиска товаров в админке, если оставить пустым некоторые запросы могут подвесить браузер                                                                       |
| **mspd_product_search_fields** | значение под таблицей<sup>**</sup>  | список полей, по которым будет происходить поиск товаров при добавлении условий применения скидки                                                                                                     |
| **mspd_productdata_fields**    | значение под таблицей<sup>***</sup> | для задания условий применения скидки в зависимости от свойств товара                                                                                                                                 |
| **mspd_reload_interval**       | `01:00-01:01`                       | для актуализации "забытых" корзин раз в сутки в указанный интервал                                                                                                                                    |
| **mspd_root_resource_ids**     |                                     | для указания списка акций. иногда требуется, чтобы у скидки(акции) была отдельная станица, если акций несколько их объединяют в раздел, вот тут можно указать ID этого раздела, для удобства привязки |
| **mspd_use_msearch2**          | `Нет`                               | для поиска категорий и товаров в админке с помощью `mSearch2`. ставьте "Да" только если компонент `mSearch2` установлен на вашем сайте, используются настройки стандартного пресета.                  |
| **mspd_info_tpl**              | `DiscountInfoTpl`                   | определяет внешний вид данных о скидке в карточке и превью товара                                                                                                                                     |
| **mspd_round_precision**       | `1`                                 | позволяет указать точность округления цены после применения скидки                                                                                                                                    |
| **mspd_show_for_all**          | `Да`                                | показывать доступные скидки в карточка товаров даже если корзина пуста                                                                                                                                |
| **mspd_show_discount_info**    | `Да`                                | выводить ли описание акции (шаблон `mspd_info_tpl`) у скидок, где настройка `Описание акции` оставлена в значении `По умолчанию`                                                                      |
| **mspd_status_cancel**         | `4`                                 | чтобы пересчитать количество применений промокода при отмене заказа                                                                                                                                   |
| **mspd_check_common_conditions_on_show** | `Нет` | при показе цены со скидкой (`mspd_show_for_all` = `Да`) проверять общие условия скидки — минимальную сумму, количество; скидки с невыполненными условиями в показе не участвуют |
| **mspd_gift_price** | `0` | цена, по которой товар-подарок добавляется в корзину |
| **mspd_gift_link_field** |  | поле `msProductData` (например `article`), по которому товар-подарок ищется в текущем контексте; если пусто — подарок добавляется по ID |
| **mspd_log_level** | `error` | минимальный уровень записей в журнал: `debug`, `info`, `warning`, `error`. Требует mxLogger |
| **mspd_discount_tabs** | все вкладки<sup>****</sup> | видимые вкладки на странице скидки: ключи через запятую, порядок ключей — порядок вкладок, первая открыта; убранная вкладка скрывается, панель без вкладок — тоже |
| **mspd_discount_modal_tabs** | все вкладки<sup>****</sup> | то же для модалки создания и редактирования скидки на странице промокода |
| **mspd_status_new**            | `1`                                 | чтобы пересчитать количество применений промокода при создании заказа                                                                                                                                 |
| **mspd_min_discount_price**    | `0`                                 | чтобы ограничить минимальную цену товара со скидкой                                                                                                                                                   |
| **mspd_name_field**            | `pagetitle`                         | чтобы указать поле из которого брать название товара                                                                                                                                                  |

:::details <sup>*</sup>Значение mspd_product_search_fields

```text
assets/components/msproductdiscounts/js/web/index.js
```

:::

:::details <sup>**</sup>Значение mspd_product_search_fields

```text
modResource.pagetitle,modResource.longtitle,modResource.menutitle,Data.article
```

:::

:::details <sup>***</sup>Значение mspd_productdata_fields

```json
{
  "article": "Артикул",
  "price": "Цена",
  "old_price": "Старая Цена",
  "weight": "Вес",
  "vendor": "Производитель",
  "made_in": "Страна",
  "new": "Новый",
  "popular": "Популярный",
  "favorite": "Особый",
  "tags": "Тег",
  "color": "Цвет",
  "size": "Размер"
}
```

:::

:::details <sup>****</sup>Значение mspd_discount_tabs и mspd_discount_modal_tabs

```text
quantity,apply,audience,display,periods,conditions,categories,products,options,data,modifications
```

Панель «Настройки скидки»: `quantity` — количество и объём, `apply` — порядок применения, `audience` — кому и когда, `display` — описание и отображение. Панель «Условия»: `periods`, `conditions`, `categories`, `products`, `options`, `data` (свойства товара), `modifications`. Поля скрытой вкладки остаются в форме и сохраняются вместе с ней.

:::

Необходимость изменения тех или иных настроек, Вы определяете самостоятельно, со стандартными настройками компонент тоже будет работать, но, скорее всего, не так, как вы ожидаете.

## Меню и выбор контекста

С версии `2.9.0-rc` пункты пакета собраны в группы «Скидки» и «Промокоды», в каждой — список и «Создать…». При обновлении группа встаёт туда, где на сайте лежал прежний пункт (если его переносили из «Компонентов» — в тот же раздел и на ту же позицию), и забирает пункты в себя. Уже существующие группы при следующих обновлениях не трогаются.

Контекст новой скидки или промокода берётся из адреса, затем из `mspd_base_ctx`, затем — если контекст на сайте один — он сам. Если контекстов несколько, а `mspd_base_ctx` пуст, «Создать…» открывает список с окном выбора контекста.

Работа с формами в менеджере — вкладки, условия до сохранения, автосохранение, поиск и фильтры — описана на страницах [Создание скидок](discounts) и [Создание промокодов](promocodes).

## Журнал действий менеджера

Начиная с версии `2.4.0-rc` компонент ведёт журнал того, кто и когда менял скидки и промокоды.
Записываются семь действий: создание, изменение, удаление и дублирование скидки, а также
создание, изменение и удаление промокода.

Журнал ведётся через компонент [mxLogger](https://modstore.pro/packages/users/mxlogger) — записи
видны в его разделе в админке. Если `mxLogger` на сайте не установлен, журнал просто не ведётся:
на работу скидок и промокодов это никак не влияет. Отдельной настройки у журнала нет, режим
отладки `mspd_debug` для него включать не нужно.

Что попадает в запись:

| Действие | Что сохраняется |
|---|---|
| Любое | пользователь (id и логин), время, действие, объект: id и название скидки или код промокода |
| Создание, дублирование | все значения объекта; при дублировании ещё и исходная скидка |
| Изменение | только изменённые поля — парами «было / стало», у промокода так же смена привязанных скидок |
| Удаление | полное состояние удалённого объекта |

Значения полей сохраняются целиком, поэтому по журналу можно восстановить прежние настройки
скидки.

Как найти нужные записи в `mxLogger`:

* все действия со скидками и промокодами — фильтр по тэгам `msproductdiscounts` и `audit`;
* только скидки или только промокоды — добавьте тэг `discount` или `promocode`;
* конкретное действие — тэг `create`, `update`, `remove` или `duplicate`;
* вся история одной скидки или одного промокода — процесс `mspd_discount_<id>` или
  `mspd_promocode_<id>`, где `<id>` — идентификатор объекта.

::: warning
Записи хранятся столько, сколько задано в настройках `mxLogger` (`mxlogger.log_lifetime`,
по умолчанию — неделя). Если журнал действий нужен на больший срок, увеличьте это значение.
:::

## Панель отладки скидок

Начиная с версии `2.21.0-rc` на витрине можно включить панель, которая показывает, как компонент
пересчитал скидки корзины. Панель — сворачиваемый блок в правом нижнем углу страницы. Её видит
только браузер, в котором открыли специальную ссылку; покупатели панель не видят, и для них
журнал пересчёта не ведётся.

### Как включить

1. В системной настройке `mspd_debug_code` задайте длинный случайный код. Пустое значение —
   панель выключена полностью.
2. Откройте любую страницу сайта со ссылкой вида `https://сайт/?debugpanel=<код>`. Сайт поставит
   браузеру cookie `mspd_debug` (недоступную скриптам страницы) и перенаправит на тот же адрес без
   параметра. Неверный код ничего не делает.
3. Cookie действует `mspd_debug_ttl` часов (по умолчанию `24`), после этого ссылку нужно открыть
   заново.

Чтобы выключить панель, очистите `mspd_debug_code`. Смена или очистка кода сразу отключает все
выданные ранее cookie.

::: tip
Если настройку меняете не в админке, а скриптом, после этого сбросьте кэш MODX полностью:
частичный сброс только системных настроек не обновляет настройки контекста, и панель продолжит
видеть старое значение.
:::

### Что показывает панель

* По каждой строке корзины — какие скидки проверялись, какие сработали (сумма скидки и число
  единиц) и почему отсеяны остальные: условие товара, опции, обработчик события
  `mspdOnCheckDiscount`, ступень, эксклюзивная скидка, общие условия по сумме или количеству,
  настройка `mspd_many_behaviour`, правило «все кроме этой», подарок.
* Цену и сумму строки.
* Скидки, отсеянные ещё до проверки товаров: выключена, не наступил или истёк срок, не тот день
  недели, не та группа пользователя, действует только по промокоду, отклонена обработчиком сайта.
* Применён ли промокод, что он дал и сумму его скидок, а также итог корзины.

Панель обновляется после каждого изменения корзины (добавление, изменение, удаление товара,
промокод) и по кнопке «Пересчитать». Тексты панели — на русском или английском, по языку контекста.

::: warning Безопасность

* Ссылка с кодом открывает панель любому, у кого она есть, а панель раскрывает состав скидок и
  условия их отбора. Не публикуйте ссылку, не оставляйте её в переписке с клиентами и в логах,
  делайте код длинным и после отладки очищайте `mspd_debug_code`.
* Сам код промокода панель не выводит, но названия скидок показывает как есть. Если код промокода
  записан в названии скидки (например, «Скидка по коду FRIDAY»), он станет виден в панели.
* На боевом сайте держите `mspd_debug_code` пустым, включайте панель только на время отладки.

:::

## Описание дополнительной разметки

Дополнительная разметка используются для корректной работы JavaScript, который отображает информацию о скидках пользователю и отправляет данных на сервер.

### Разметка карточки товара

```html:line-numbers
<form method="post" class="ms2_form" data-mspd-product="p-{$id}">
    <input type="hidden" name="id" value="{$id}">
    <input type="hidden" name="count" value="1">
    <a href="{$id | url}">{$pagetitle}</a>
    <span data-mspd-prop="price_str">{$price}</span>
    <span>{'ms2_frontend_currency' | lexicon}</span>
    <s data-mspd-prop-wrap="d-none" class="{!$old_price ? 'd-none' : ''}">
        <span data-mspd-prop="old_price_str">{$old_price}</span>
        {'ms2_frontend_currency' | lexicon}
    </s>
    <div data-mspd-info="p-{$id}"></div>
    <button type="submit" name="ms2_action" value="cart/add">
        {'ms2_frontend_add_to_cart' | lexicon}
    </button>
</form>
```

* `[data-mspd-product]` - обозначает корневой элемент товара; в качестве значение должен содержать уникальный ключ;
если выводите список модификаций, то помимо id самого товара в ключ следует добавить ещё и id модификации.
* `[name="id"]` -  поле содержащее id товара, даже если выводите список модификаций в поле нужно указывать id товара, а не отдельной модификации.
* `[name="count"]` - опционально количество можно не передавать, тогда по умолчанию будет принято значение 1.
* `[data-mspd-prop="price_str"]` - блок вывода отформатированной цены товара, если нужна неотформатированная цена укажите в качестве значения `price`.
* `[data-mspd-prop="old_price_str"]` - блок вывода отформатированной старой цены товара, если нужна неотформатированная старая цена укажите в качестве значения `old_price`.
* `[data-mspd-prop-wrap="d-none"]` - атрибут блока-обёртки свойства, в качестве значения должен принимать список классов добавляемых если свойство меньше 0, и удаляемых если больше.
* `[data-mspd-info]` - блок вывода дополнительной информации о скидках, в качестве значения должен содержать ключ товара такой же как в `[data-mspd-product]`

### Разметка опций товара

Компонент использует стандартную для `miniShop2` разметку опций, с той лишь разницей, что полям ввода содержащим опции,
влияющие на размер скидки, необходимо добавить атрибут `data-mspd-prop` без значения

```html
<select name="options[{$name}]" class="form-control col-md-6" id="option_{$name}" data-mspd-prop></select>
```

### Разметка товара в корзине

Разметка товара в корзине отличается от разметки карточки товара корневым атрибутом

* `[data-mspd-cart-product]` - обозначает корневой элемент товара; в качестве значение должен содержать ключ товара в корзине;

А также отсутствием необходимости размещать поле с id товара.

### Разметка формы ввода промокода

```html:line-numbers
<form data-mspd-promocode-form action="{$.session.mspd.promocode.id ? 'cancelpromocode': 'applypromocode'}">
    <input type="text" name="promocode" value="{$.session.mspd.promocode.code}" placeholder="promocode">
    <p data-si-error="promocode"></p>
    {set $applyText = 'mspd_promocode_apply_text' | lexicon}
    {set $cancelText = 'mspd_promocode_cancel_text' | lexicon}
    <button type="submit" data-mspd-text="{!$.session.mspd.promocode.id ? $cancelText : $applyText}">{$.session.mspd.promocode.id ? $cancelText: $applyText}</button>
</form>
```

* `[data-mspd-promocode-form]` - атрибут корневого элемента формы
* `[name="promocode"]` - поле ввода промокода
* `[data-si-error="promocode"]` - блок вывода ошибок (опционально)
* `[data-mspd-text]` - атрибут текста кнопки, зависит от того применён промокод или нет.

## Устаревшие данные

Показ цены со скидкой происходит автоматически, если в чанк товара добавлены соответствующие атрибуты. Так вся информация о товаре должна быть внутри блока с атрибутом `data-mspd-product="{$id}"`  где `$id` - идентификатор товара в админке. Блок вывода цены должен содержать атрибут `data-mspd-price` в качестве значения
нужно указать цену товара, для старой цены `data-mspd-old-price` - значение старая цена. Свойства и опции влияющие на цену нужно обозначать соответственно `data-mspd-data` (свойство: артикул, цвет, вес) и `data-mspd-option` (любая кастомная опция). При этом, если html элемент, которому вы добавляете эти атрибуты НЕ содержит атрибута name, то необходимо в качестве значения указать ключ опции или свойства, например так: `data-mspd-data="color"` или `data-mspd-option="length"`. Такие свойства как:

* Производитель
* Страна изготовитель
* Новый
* Особый
* Популярный
* Старая цена

можно не обозначать и не передавать в корзину, они проверяются по умолчанию. Чтобы нулевая старая цена скрывалась необходимо обернуть весь блок вывода старой цены в элемент с атрибутом `data-mspd-old-price-wrap` и убедиться, что в стилях описан класс `d-none`, либо, если за визуальное скрытие элементов у вас отвечает другой класс, указать свой класс в системных настройках компонента. Так же важно отметить, что при использовании компонента `msOptionsPrice2`, который предусматривает свою разметку, очень важно НЕ ИСПОЛЬЗОВАТЬ классы `msoptionsprice-cost` и `msoptionsprice-old-cost`, поскольку в
случае их добавления, в разметке появятся инлайновые стили, препятствующие корректному скрытию данных. Кроме того, при использовании модификаций ОБЯЗАТЕЛЬНО указывать:

```html
<input type="text" name="options[modification]" value="0" data-mspd-option>
```

Для вывода информации о скидке, добавьте в разметку блок с атрибутом `data-mspd-info`, он также должен быть внутри блока с атрибутом `data-mspd-product="{$id}"`. Сам шаблон блока с информацией о скидке задаётся в системной настройке `mspd_info_tpl`. Внутри шаблона доступны плейсхолдеры `name`, `url`, `id`, `relation`, `count`, `value`, `unit`, `user_groups`, `resource`, `start`, `end`, `week_days`, `priority`, `min_sum`, `by_position`, `active`, `properties`.

Карточка товара может выглядеть так:

```fenom
{'!msOptionsPrice.initialize' | snippet : []}

<div class="text-center text-md-left mb-2 mb-md-0">
  {if $_modx->resource.new?}
  <span class="badge badge-secondary badge-pill col-auto">{'ms2_frontend_new' | lexicon}</span>
  {/if}
  {if $_modx->resource.popular?}
  <span class="badge badge-secondary badge-pill col-auto">{'ms2_frontend_popular' | lexicon}</span>
  {/if}
  {if $_modx->resource.favorite?}
  <span class="badge badge-secondary badge-pill col-auto">{'ms2_frontend_favorite' | lexicon}</span>
  {/if}
</div>
<div id="msProduct" class="row align-items-center" itemtype="http://schema.org/Product" itemscope>
  <meta itemprop="name" content="{$_modx->resource.pagetitle}">
  <meta itemprop="description" content="{$_modx->resource.description ?: $_modx->resource.pagetitle}">
  <div class="col-12 col-md-6">
    {'!msGallery' | snippet : []}
  </div>
  <div class="col-12 col-md-6" itemtype="http://schema.org/AggregateOffer" itemprop="offers" itemscope data-mspd-observe>
    <meta itemprop="category" content="{$_modx->resource.parent | resource: 'pagetitle'}">
    <meta itemprop="offerCount" content="1">
    <meta itemprop="price" content="{$price | replace:' ':''}">
    <meta itemprop="lowPrice" content="{$price | replace:' ':''}">
    <meta itemprop="priceCurrency" content="RUR">

    <form class="form-horizontal ms2_form msoptionsprice-product" method="post" data-mspd-product="{$_modx->resource.id}">
      <input type="text" name="options[modification]" value="0" data-mspd-option>
      <h1 class="text-center text-md-left msoptionsprice-name msoptionsprice-[[*id]]">{$_modx->resource.pagetitle}</h1>
      <input type="hidden" name="id" value="{$_modx->resource.id}"/>

      <div class="form-group row align-items-center">
        <label class="col-6 col-md-3 text-right text-md-left col-form-label">{'ms2_product_article' | lexicon}:</label>
        <div class="col-6 col-md-9 msoptionsprice-article msoptionsprice-[[*id]]">
          {$article ?: '-'}
        </div>
      </div>
      <div class="form-group row align-items-center">
        <label class="col-6 col-md-3 text-right text-md-left col-form-label">{'ms2_product_price' | lexicon}:</label>
        <div class="col-6 col-md-9">
          <span class="msoptionsprice-[[*id]]" data-mspd-price="{$_modx->resource.price}">{$_modx->resource.price}</span>
          {'ms2_frontend_currency' | lexicon}<sup data-mspd-sup class="d-none" style="color:red;">*</sup>
          <span data-mspd-old-price-wrap class="old_price {$old_price == 0 ? 'd-none' : ''}">
          <span class=" ml-2 msoptionsprice-[[*id]]" data-mspd-old-price="{$_modx->resource.old_price}">{$_modx->resource.old_price}</span>
          {'ms2_frontend_currency' | lexicon}
          </span>

        </div>
      </div>
      <div class="mb-3" data-mspd-info=""></div>
      <div class="form-group row align-items-center">
        <label class="col-6 col-md-3 text-right text-md-left col-form-label" for="product_price">{'ms2_cart_count' | lexicon}:</label>
        <div class="col-6 col-md-9">
          <div class="input-group">
            <input type="number" name="count" id="product_price" class="form-control col-md-6" value="1"/>
            <div class="input-group-append">
              <span class="input-group-text">{'ms2_frontend_count_unit' | lexicon}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="form-group row align-items-center">
        <label class="col-6 col-md-3 text-right text-md-left col-form-label">{'ms2_product_weight' | lexicon}:</label>
        <div class="col-6 col-md-9">
          <span class="msoptionsprice-mass msoptionsprice-[[*id]]" data-mspd-data="weight">{$weight}</span> {'ms2_frontend_weight_unit' | lexicon}
        </div>
      </div>

      <div class="form-group row align-items-center">
        <label class="col-6 col-md-3 text-right text-md-left col-form-label">{'ms2_product_made_in' | lexicon}:</label>
        <div class="col-6 col-md-9">
          {$made_in ?: '-'}
        </div>
      </div>

      {'msOptions' | snippet : [
        'options' => 'colors,list,list_multiple'
      ]}

      {'msProductOptions' | snippet : []}

      <div class="form-group row align-items-center">
        <div class="col-12 offset-md-3 col-md-9 text-center text-md-left">
          <button type="submit" class="btn btn-primary" name="ms2_action" value="cart/add">
            {'ms2_frontend_add_to_cart' | lexicon}
          </button>
        </div>
      </div>
    </form>

  </div>
</div>
```

Превью товара в каталоге может выглядеть так:

```fenom
<div class="ms2_product mb-5 mb-md-3" itemtype="http://schema.org/Product" itemscope>
  <meta itemprop="description" content="{$description = $description ?: $pagetitle}">
  <meta itemprop="name" content="{$pagetitle}">

  <form method="post" class="ms2_form d-flex flex-column flex-md-row align-items-center no-gutters" data-mspd-product="{$id}">
    <input type="hidden" name="id" value="{$id}">
    <input type="hidden" name="count" value="1">
    <input type="hidden" name="options" value="[]">
    <div class="col-md-2 text-center text-md-left">
      <a href="{$id | url}">
        {if $thumb?}
        <img src="{$thumb}" class="mw-100" alt="{$pagetitle}" title="{$pagetitle}" itemprop="image"/>
        {else}
        <img src="{'assets_url' | option}components/minishop2/img/web/ms2_small.png"
            srcset="{'assets_url' | option}components/minishop2/img/web/ms2_small@2x.png 2x"
            class="mw-100" alt="{$pagetitle}" title="{$pagetitle}"/>
        {/if}
      </a>
    </div>
    <div class="col-md-10 d-flex flex-column flex-md-row align-items-center no-gutters" itemtype="http://schema.org/AggregateOffer" itemprop="offers" itemscope>
      <meta itemprop="category" content="{$_modx->resource.parent | resource: 'pagetitle'}">
      <meta itemprop="offerCount" content="1">
      <meta itemprop="price" content="{$price | replace:' ':''}">
      <meta itemprop="lowPrice" content="{$price | replace:' ':''}">
      <meta itemprop="priceCurrency" content="RUR">

      <div class="col-12 col-md-8 mt-2 mt-md-0 flex-grow-1">
        <div class="d-flex justify-content-around justify-content-md-start">
          <a href="{$id | url}" class="font-weight-bold">{$pagetitle}</a>
          <span class="price ml-md-3" data-mspd-price="{$price}">{$price}</span> <span>{'ms2_frontend_currency' | lexicon}<sup data-mspd-sup class="d-none" style="color:red;">*</sup></span>
          <span data-mspd-old-price-wrap class="{!$old_price ? 'd-none' : ''} old_price">
            <span class="ml-md-3" data-mspd-old-price="{$old_price}">{$old_price}</span>
            {'ms2_frontend_currency' | lexicon}
          </span>
        </div>
        <div class="mb-3" data-mspd-info=""></div>
        <div class="flags mt-2 d-flex justify-content-around justify-content-md-start">
          {if $new?}
          <span class="badge badge-secondary badge-pill mr-md-1">{'ms2_frontend_new' | lexicon}</span>
          {/if}
          {if $popular?}
          <span class="badge badge-secondary badge-pill mr-md-1">{'ms2_frontend_popular' | lexicon}</span>
          {/if}
          {if $favorite?}
          <span class="badge badge-secondary badge-pill mr-md-1">{'ms2_frontend_favorite' | lexicon}</span>
          {/if}
        </div>
        {if $introtext}
        <div class="mt-2 text-center text-md-left">
          <small>{$introtext | truncate : 200}</small>
        </div>
        {/if}
      </div>
      <div class="col-12 col-md-4 mt-2 mt-md-0 text-center text-md-right">
        <button class="btn btn-primary" type="submit" name="ms2_action" value="cart/add">
          {'ms2_frontend_add_to_cart' | lexicon}
        </button>
      </div>
    </div>
  </form>
</div>
```

В корзине используются другие атрибуты, а так же есть вывод размера скидки за единицу товара, за всё количество товара и общая скидка по всей корзине. При чём размер скидки за общее количество отдельного товара и общая скидка выводятся внутри блока с атрибутом `data-mspd-cart-wrap`. Для иллюстрации ниже приведёт пример чанка корзины.

```fenom
<div id="msCart">
  {if $products | length == 0}
  <div class="alert alert-warning">
    {'ms2_cart_is_empty' | lexicon}
  </div>
  {else}
  <div class="table-responsive">
    <table class="table table-striped">
      <tr class="ms-header">
        <th class="ms-title">{'ms2_cart_title' | lexicon}</th>
        <th class="ms-count">{'ms2_cart_count' | lexicon}</th>
        <th class="ms-weight">{'ms2_cart_weight' | lexicon}</th>
        <th class="ms-price">{'ms2_cart_price' | lexicon}</th>
        <th class="ms-cost">{'ms2_cart_cost' | lexicon}</th>
        <th class="ms-remove"></th>
      </tr>

      {foreach $products as $product}
        {var $image}
        {if $product.thumb?}
        <img src="{$product.thumb}" alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
        {else}
        <img src="{'assets_url' | option}components/minishop2/img/web/ms2_small.png"
            srcset="{'assets_url' | option}components/minishop2/img/web/ms2_small@2x.png 2x"
            alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
        {/if}
        {/var}
        <tr id="{$product.key}">
          <td class="ms-title">
            <div class="d-flex">
              <div class="ms-image mw-100 pr-3">
                {if $product.id?}
                <a href="{$product.id | url}">{$image}</a>
                {else}
                {$image}
                {/if}
              </div>
              <div class="title">
                {if $product.id?}
                <a href="{$product.id | url}">{$product.pagetitle}</a>
                {else}
                {$product.name}
                {/if}
                {if $product.options?}
                <div class="small">
                  {$product.options | join : '; '}
                </div>
                {/if}
              </div>
            </div>
          </td>
          <td class="ms-count">
            <form method="post" class="ms2_form" role="form">
              <input type="hidden" name="key" value="{$product.key}"/>
              <div class="form-group">
                <div class="input-group input-group-sm">
                  <input type="number" name="count" value="{$product.count}" class="form-control"/>
                  <div class="input-group-append">
                    <span class="input-group-text">{'ms2_frontend_count_unit' | lexicon}</span>
                  </div>
                </div>
                <button class="btn btn-sm" type="submit" name="ms2_action" value="cart/change">&#8635;</button>
              </div>
            </form>
          </td>
          <td class="ms-weight">
            <span class="text-nowrap">{$product.weight} {'ms2_frontend_weight_unit' | lexicon}</span>
          </td>
          <td class="ms-price">
            <span class="mr-2 text-nowrap" data-mspd-cart-price>{$product.price}</span> {'ms2_frontend_currency' | lexicon}
            <span class="text-nowrap {!$product.old_price ? 'd-none' : ''}" data-mspd-cart-wrap>
              <span class="old_price"><span data-mspd-cart-old-price>{$product.old_price}</span> {'ms2_frontend_currency' | lexicon}</span> <br>
              Скидка за шт: <span data-mspd-cart-discount-price>{$product.discount_price}</span> {'ms2_frontend_currency' | lexicon}
            </span>
          </td>
          <td class="ms-cost">
            <span class="mr-2 text-nowrap">
              <span class="ms2_cost" data-mspd-cart-cost>{$product.cost}</span> {'ms2_frontend_currency' | lexicon}<br>
              <span data-mspd-cart-wrap>
                Экономия: <span data-mspd-cart-discount-cost>{$product.discount_cost}</span>
                {'ms2_frontend_currency' | lexicon}
              </span>
            </span>
          </td>
          <td class="ms-remove">
            <form method="post" class="ms2_form text-md-right">
              <input type="hidden" name="key" value="{$product.key}">
              <button class="btn btn-sm btn-danger" type="submit" name="ms2_action" value="cart/remove">&times;</button>
            </form>
          </td>
        </tr>
      {/foreach}

      <tr class="ms-footer">
        <th class="total">{'ms2_cart_total' | lexicon}:</th>
        <th class="total_count">
          <span class="ms2_total_count">{$total.count}</span>
          {'ms2_frontend_count_unit' | lexicon}
        </th>
        <th class="total_weight text-nowrap" colspan="2">
          <span class="ms2_total_weight">{$total.weight}</span>
          {'ms2_frontend_weight_unit' | lexicon}
        </th>
        <th class="total_cost text-nowrap" colspan="2">
          <span class="ms2_total_cost">{$total.cost}</span>
          {'ms2_frontend_currency' | lexicon}
          <span data-mspd-cart-wrap class="d-none">
            Общая экономия: <span data-mspd-cart-total-discount>{$total.discount}</span>
            {'ms2_frontend_currency' | lexicon}
          </span>
        </th>
      </tr>
    </table>
  </div>

  <form method="post" class="ms2_form">
    <button type="submit" name="ms2_action" value="cart/clean" class="btn btn-danger">
      {'ms2_cart_clean' | lexicon}
    </button>
  </form>
  {/if}
</div>
```

## Алгоритм работы

Для того, чтобы скидка могла быть применена, она должна быть активирована. Вручную можно активировать только бессрочные скидки. Если же для скидки задан хотя бы один `Период действия`, то скидка будет активироваться и деактивироваться автоматически, при этом завершившийся интервал будет удален. Когда интервалы закончатся, скидка деактивируется.

Фактический расчёт скидки происходит только при добавлении товара в корзину и изменении состава корзины, а так же при загрузке страницы корзины. Все данные о стоимости получаемые, например, на странице товара, являются ознакомительными. Что это означает? Представим, что вы создали скидку на каждый второй товар в корзине с учётом общего количества товаров в ней. Пока корзина пуста, мы не можем знать сколько товаров будет в ней к моменту оформления заказа, и поэтому не можем произвести точный расчёт. В связи с этим, на странице товара и в каталоге выводится та цена, которая была бы у товара, если бы он подходил под все условия скидки, включая количество. В общем, скрипт получает все активные на данный момент скидки и корзину. А потом в цикле проверяет каждый товар на соответствие условиям каждой скидки. При этом сначала проверяется наличие исключений, потом соответствие вхождениям. Порядок проверки такой:

* исключенные категории;
* включенные категории;
* исключенные товары;
* включенные товары;
* исключенные модификации;
* включенные модификации;
* исключенные свойства и опции;
* включенные свойства и опции;

Этот порядок и определяет приоритет правил применения скидки, т.е. если для скидки указана исключаемая категория "Инструменты" и указано, что она (скидка) доступна для инструмента "Дрель", то вся категория, в том числе и "Дрель", скидку не получат, так как после проверки исключаемых категорий, дальнейшие проверки проводится не будут. Подходящие скидки записываются в сессию, а затем происходит перерасчёт корзины. Если пользователь оставил корзину, не закрыл вкладку браузера с ней, не выключил компьютер, то страница всё равно будет перезагружена в указанное вами время и корзина будет пересчитана.
Стоит отметить, что предусмотрены разные варианты расчёта скидок в зависимости от количества. Первое, это `Отношение к кол-ву`. Тут есть два варианта:

1. `кратно` - означает, что скидка будет применена к каждому N-му товару, соответствующему условиям скидке;
2. `больше или равно` - означает, что скидка будет применена ко всем товарам, если общее количество товаров которым доступна скидка больше или равно указанному количеству.

Это свойство скидки неразрывно связано с другим `Какое кол-во учитывать?`, у которого есть три варианта:

1. `Общее кол-во товаров в корзине` - означает, что количество товаров со скидкой будет определено в зависимости от общего количества товаров в корзине;
2. `Кол-во уникальных товаров в корзине` - означает, что количество товаров со скидкой будет определено в зависимости от количества уникальных товаров в корзине;
3. `Учитывать кол-во каждого товара отдельно` - означает, что количество товаров со скидкой будет определено в зависимости от количества каждого отдельного товара в корзине.

Рассмотрим абстрактный пример, в котором будем менять только 3 настройки `Отношение к кол-ву`, `Кол-во`, `Какое кол-во учитывать?`, никаких других ограничений нет. Есть Корзина следующего состава:

| Товар   | Кол-во | Цена | Сумма |
|---------|--------|------|-------|
| Товар А | 2      | 100  | 200   |
| Товар Б | 1      | 150  | 150   |
| Товар В | 1      | 200  | 200   |
| Товар С | 1      | 300  | 300   |

| Отношение к кол-ву | Кол-во | Какое кол-во учитывать?                  | Товары со скидкой |
|--------------------|--------|------------------------------------------|-------------------|
| кратно             | 1      | Общее кол-во товаров в корзине           | А, Б, В, С        |
| кратно             | 2      | Общее кол-во товаров в корзине           | А, В              |
| кратно             | 3      | Общее кол-во товаров в корзине           | Б                 |
| кратно             | 1      | Кол-во уникальных товаров в корзине      | А, Б, В, С        |
| кратно             | 2      | Кол-во уникальных товаров в корзине      | Б, С              |
| кратно             | 3      | Кол-во уникальных товаров в корзине      | В                 |
| кратно             | 1      | Учитывать кол-во каждого товара отдельно | А, Б, В, С        |
| кратно             | 2      | Учитывать кол-во каждого товара отдельно | А                 |
| кратно             | 3      | Учитывать кол-во каждого товара отдельно |                   |
| больше или равно   | 1      | Общее кол-во товаров в корзине           | А, Б, В, С        |
| больше или равно   | 2      | Общее кол-во товаров в корзине           | А, Б, В, С        |
| больше или равно   | 3      | Общее кол-во товаров в корзине           | А, Б, В, С        |
| больше или равно   | 1      | Кол-во уникальных товаров в корзине      | А, Б, В, С        |
| больше или равно   | 2      | Кол-во уникальных товаров в корзине      | А, Б, В, С        |
| больше или равно   | 3      | Кол-во уникальных товаров в корзине      | А, Б, В, С        |
| больше или равно   | 1      | Учитывать кол-во каждого товара отдельно | А, Б, В, С        |
| больше или равно   | 2      | Учитывать кол-во каждого товара отдельно | А                 |
| больше или равно   | 3      | Учитывать кол-во каждого товара отдельно |                   |

## Исключения и Включения

* Категории включаются или исключаются со всеми дочерними категориями.
* Товары включаются и исключаются со всеми модификациями. При этом если есть включенные категории добавить товары из других не получится.
* При установке скидки на определенную модификацию, информация о скидке будет выводиться, только если передан идентификатор модификации.
* Опции и Свойства исключаются только по значению равному указанному в настройках, т.е. если исключена опция `width` со значением `10`, то товар с `width` равным `20` пройдёт проверку. При включении Опции или Свойства можно указать знак сравнения, при этом у товара значение опции должно быть задано явно, иначе товар проверку не пройдёт, `0` считается действительным значением.
* С версии `2.1.19-rc` включаемых Опций и Свойств может быть несколько, и проверяются все: условия группируются по ключу — внутри одного ключа достаточно совпадения любого значения («ИЛИ»), а условия по разным ключам должны выполняться одновременно («И»). Например, два условия `color = red` и `color = green` разрешат скидку и красным, и зелёным товарам, а пара `color = red` и `width = 10` — только красным товарам с шириной `10`. В более ранних версиях проверялось только первое включаемое условие. Это позволяет, в частности, ограничить скидку несколькими контекстами через свойство `context_key`.

## Максимальная сумма заказа

Вы можете ограничить применение скидки минимальной суммой заказа, в этом случае даже если все остальные условия выполнены, скидка не будет применена пока сумма товаров в корзине по реальным ценам ни станет больше или равна указанной Вами как минимальной.

## Выбор скидки или порядок применения скидок

Это определяется системной настройкой `mspd_many_behaviour`. По умолчанию она имеет значение `3`, это означает, что к товару соответствующему нескольким скидкам будут применены они все в порядке уменьшения приоритета. Если указать значение `2`, то будет применена одна скидка с наименьшим абсолютным значением. Другими словами, если одному товару подходит скидка в 50% и 40%, но скидка в 50% кратна двум, то применится именно она, т.к. при заказе двух товаров за 100 руб. при применении скидки 50% ко второму товару стоимость каждого будет равна 75 руб., а при применении скидки 40% в обоим - каждый товар будет стоить 60 руб. Поэтому первая скидка имеет меньшее значение, чем вторая.
Значение `1` приведёт к обратному результату, т.е. будет применена скидка в 40% к каждому товару. Значение `0`, приведёт к тому, что применится скидка с максимальным приоритетом, при равенстве оных, применится та, у которой больше id.

У каждой скидки есть также поле «Тип применения» (учитывается при `mspd_many_behaviour` = `3`):

* «На общих условиях» — скидка участвует в общем порядке применения;
* «Только эту скидку» — если товару подходит такая скидка, к нему применяется только она;
* «Все кроме этой» — с версии `2.1.20-rc` такая скидка применяется после остальных и только к товарам, **фактически не получившим** скидку в текущем пересчёте корзины (в более ранних версиях она отбрасывалась при наличии у товара любых других подходящих по условиям скидок, даже если те не дали ему выгоды). Удобно для промокодов: код даёт выгоду только товарам, оставшимся без акции, и не складывается с ней на одном товаре. В превью карточек такая скидка не стекуется с другими.
* «Суммируется с другими» — с версии `2.1.22-rc` такая скидка не участвует в эксклюзивном отсечении: если товару подходит скидка «Только эту скидку», суммируемая всё равно применяется поверх неё. Порядок применения в корзине: обычные скидки → «Все кроме этой» → «Суммируется с другими». Благодаря такому порядку суммируемая скидка не отбирает у «Все кроме этой» её товары — товар по-прежнему считается «без скидки», если получил только суммируемую. Математика — каскад от текущей цены: `1000` руб. при основной скидке `10%` и суммируемой `5%` даёт `855` руб., а не `850`.

## Показ скидки в каталоге и карточке товара

С версии `2.2.0-rc` у каждой скидки есть три настройки показа: `Показ в каталоге`, `Показ в карточке` и `Описание акции`. Каждая принимает одно из трёх значений:

* `По умолчанию` — поведение определяют системные настройки, как и раньше: `mspd_show_for_all` и `mspd_check_common_conditions_on_show` для цены, `mspd_show_discount_info` для описания акции;
* `Показывать` — скидка участвует в расчёте цены для показа **независимо от корзины**: цена со скидкой и зачёркнутая старая цена видны, даже если корзина пуста, а общие условия скидки (минимальная сумма, количество) ещё не выполнены;
* `Не показывать` — скидка не участвует в показе совсем, в том числе при `mspd_show_for_all` = `Да`.

До появления этих настроек показом управляли только системные настройки, то есть включить показ ради одной акции и не включать его для остальных было нельзя. Типичный сценарий: акция «Товары недели» показывает в каталоге старую и новую цену, а скидка «−20% на вторую единицу» в списке товаров не показывается, потому что её цена зависит от состава корзины.

Настройки влияют **только на показ**. Корзина по-прежнему считает фактические скидки по общим правилам, поэтому у скидки, скрытой в каталоге, цена в корзине может отличаться от показанной в списке товаров.

Каталог и карточка товара различаются атрибутом `data-mspd-scope`: значение `product` на обёртке товара или на любом его предке означает карточку товара, всё остальное (и отсутствие атрибута) — каталог. Шаблоны без этого атрибута работают как раньше — запрос считается запросом из каталога.

```html
<!-- страница товара: сюда попадают настройки «Показ в карточке» -->
<div data-mspd-scope="product">
    <form method="post" class="ms2_form" data-mspd-product="p-{$id}">
        ...
    </form>
</div>
```

## Название акции и Ресурс

Вы можете указать ресурс, содержащий подробное описание акции. Чтобы не искать по всем ресурсам, можете ограничить выборку одним ресурсом, указав его `id` в системной настройке `mspd_root_resource_ids`. При этом название акции заполнится автоматически, однако вы можете его изменить.
