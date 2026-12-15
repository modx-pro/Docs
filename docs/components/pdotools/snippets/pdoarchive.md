---
title: Сниппет pdoArchive
description: 'Выводит архив документов сайта с разбивкой на годы, месяцы и дни.'
---

# pdoArchive

Выводит архив документов сайта с разбивкой на годы, месяцы и дни.

![Дерево архива с годами и месяцами](/components/pdotools/screenshots/pdoarchive.png)

## Чанки

- **tpl**: чанк оформления ресурса. Если не указан, содержимое полей ресурса выводится на экран.

```modx
@INLINE <li>[[+date]] <a href="[[+link]]">[[+menutitle]]</a></li>
```

- **tplYear**: шаблон оформления года

```modx
@INLINE <h3>[[+year]] <sup>([[+count]])</sup></h3><ul>[[+wrapper]]</ul>
```

- **tplMonth**: шаблон оформления месяца

```modx
@INLINE <li><h4>[[+month_name]] <sup>([[+count]])</sup></h4><ul>[[+wrapper]]</ul></li>
```

- **tplDay**: шаблон оформления дня

```modx
@INLINE <li><h5>[[+day]] <sup>([[+count]])</sup></h5><ul>[[+wrapper]]</ul></li>
```

- **tplWrapper**: чанк-обёртка для всех результатов. Доступны `[[+output]]` и дополнительные параметры вызова, не входящие в properties сниппета.

В чанках строк также доступны `[[+idx]]` (порядковый номер внутри дня) и `[[+month]]` (номер месяца). Пустой `[[+menutitle]]` заменяется значением `pagetitle`. Плейсхолдер `[[+date]]` форматируется из той же даты, что строит дерево архива.

*Чтобы убрать вывод года, месяца или дня, передайте пустые строки в соответствующих чанках.*

```mermaid
flowchart TD
  W[tplWrapper: обёртка всех результатов] --> Y[tplYear: год и число документов]
  Y --> M[tplMonth: месяц и число документов]
  M --> D[tplDay: день и число документов]
  D --> R[tpl: строка документа]
```

## Параметры

Сниппет **принимает** [общие параметры pdoTools](/components/pdotools/general-properties).

| Параметр | По умолчанию | Описание |
|---|---|---|
| **tplWrapper** | | Чанк-обёртка для всех результатов. Доступны `[[+output]]` и дополнительные параметры вызова, не входящие в properties сниппета. |
| **wrapIfEmpty** | | Выводит чанк-обёртку (tplWrapper), даже если результатов нет. |
| **dateField** | `createdon` | Поле ресурса с датой документа: createdon, publishedon или editedon. |
| **dateFormat** | `%H:%M` | Формат даты для плейсхолдера `[[+date]]`. В 3.x дата форматируется через `formatDateTime()` (`IntlDateFormatter`, запасной вариант `date()`): работают и форматы вида `H:i`. В 2.x используется `formatDate()` без устаревших вызовов `strftime()` у PHP 8.1+. |
| **showLog** | `0` | В 3.x лог попадает в плейсхолдер `[[+pdoArchiveLog]]`, в 2.x дописывается в HTML (`<pre class="pdoArchiveLog">`). Нужна сессия mgr. [Подробнее](/components/pdotools/general-properties#showlog). |
| **sortby** | `createdon` | Любое поле ресурса для сортировки, включая ТВ-параметр из `includeTVs`. Можно передать JSON-строку с массивом нескольких полей. Для случайной сортировки укажите `RAND()`. |
| **sortbyTV** | | Сортировка по ТВ-параметру. Если его нет в `&includeTVs`, он подключается автоматически. |
| **sortbyTVType** | | Тип сортировки по ТВ-параметру: string, integer, decimal или datetime. Если пусто, ТВ сортируется по типу: как текст, число или дата. |
| **sortdir** | `DESC` | Направление сортировки: по убыванию или возрастанию. |
| **sortdirTV** | | Направление сортировки ТВ: по убыванию или возрастанию. Пусто — как `&sortdir`. |
| **limit** | `0` | Ограничение количества результатов выборки. Можно указать `0`. |
| **offset** | `0` | Пропуск результатов от начала. |
| **depth** | `10` | Глубина поиска дочерних ресурсов от родителя. |
| **outputSeparator** | `\n` | Необязательная строка-разделитель результатов. |
| **toPlaceholder** | | Если не пусто, все данные сохраняются в плейсхолдер с этим именем вместо вывода на экран. |
| **parents** | | Список родителей через запятую для поиска. По умолчанию выборка ограничена текущим родителем, `0` её не ограничивает. Если id родителя начинается с дефиса, его потомки исключаются; сам родитель исключается только при `&includeParents`. |
| **includeContent** | `0` | Включает поле `content` в результат. По умолчанию выключен: без `&includeContent=1` поля `content` в строках нет, хотя для вычисления `[[+link]]` оно выбирается и затем удаляется. |
| **includeTVs** | | Список ТВ-параметров для выборки через запятую. Например, `action,time` дадут плейсхолдеры `[[+tv.action]]` и `[[+tv.time]]` (префикс `tv.` у pdoArchive по умолчанию). |
| **prepareTVs** | `1` | Список ТВ-параметров для подготовки перед выводом. По умолчанию `1`: готовятся все ТВ из `&includeTVs`. |
| **processTVs** | | Список ТВ-параметров для обработки перед выводом. `1` обрабатывает все ТВ из `&includeTVs`. По умолчанию пуст. |
| **tvPrefix** | `tv.` | Префикс для ТВ-параметров. |
| **where** | | Массив дополнительных параметров выборки, закодированный в JSON. |
| **showUnpublished** | | Показывать неопубликованные ресурсы. |
| **showDeleted** | | Показывать удалённые ресурсы. |
| **showHidden** | `1` | Показывать ресурсы, скрытые в меню. |
| **hideContainers** | | Отключает вывод контейнеров (ресурсов с isfolder = 1). |
| **context** | | Ограничивает выборку контекстом ресурсов. |
| **totalVar** | `total` | Имя плейсхолдера для общего количества результатов. Работает при включённом `&setTotal` (в pdoPage он включается автоматически; в standalone-вызове в 2.x — автоматически, если явно не задан `&setTotal=0`). |
| **resources** | | Список ресурсов через запятую для вывода. Если id ресурса начинается с дефиса, ресурс исключается из выборки. |
| **select** | | Список полей для выборки через запятую или JSON-строка с массивом, например {"modResource":"id,pagetitle,content"}. |
| **scheme** | | Схема формирования ссылок: `uri` подставляет поле uri документа (очень быстро) или параметр для modX::makeUrl(). |
| **useWeblinkUrl** | `1` | Генерировать ссылку с учётом класса ресурса. При выключенном параметре плейсхолдер `[[+link]]` всегда пуст. |

## Примеры

Обычный вызов:

::: code-group

```modx
[[!pdoArchive?
  &parents=`0`
]]
```

```fenom
{'!pdoArchive' | snippet : ['parents' => 0]}
```

:::

Вызов через pdoPage:

::: code-group

```modx
[[!pdoPage?
  &element=`pdoArchive`
  &parents=`0`
]]

[[!+page.nav]]
```

```fenom
{'!pdoPage' | snippet : [
  'element' => 'pdoArchive',
  'parents' => 0,
]}

{$_modx->getPlaceholder('page.nav')}
```

:::

Пример вывода тикетов, как на картинке в начале страницы:

::: code-group

```modx
[[!pdoPage?
  &element=`pdoArchive`
  &parents=`0`
  &limit=`1000`
  &maxLimit=`1000`
  &scheme=`uri`
  &sortby=`publishedon`
  &dateField=`publishedon`
  &where=`{"class_key":"Ticket"}`
  &tplYear=``
  &tplMonth=`@INLINE <h4>{$month_name} {$year} <sup>({$count})</sup></h4><ul>{$wrapper}</ul>`
  &tpl=`@INLINE <li>{$date} <a href="{$link}">{$menutitle}</a> / <small>{$section}</small></li>`
  &leftJoin=`{
    "Parent": {
      "class": "modResource"
    }
  }`
  &select=`{
    "modResource": "*",
    "Parent":"Parent.pagetitle as section"
  }`
]]
```

```fenom
{'!pdoPage' | snippet : [
  'element' => 'pdoArchive',
  'parents' => 0,
  'limit' => 1000,
  'maxLimit' => 1000,
  'scheme' => 'uri',
  'sortby' => 'publishedon',
  'dateField' => 'publishedon',
  'where' => '{"class_key":"Ticket"}',
  'tplYear' => '',
  'tplMonth' => '@INLINE <h4>{$month_name} {$year} <sup>({$count})</sup></h4><ul>{$wrapper}</ul>',
  'tpl' => '@INLINE <li>{$date} <a href="{$link}">{$menutitle}</a> / <small>{$section}</small></li>',
  'leftJoin' => '{"Parent":{"class":"modResource"}}',
  'select' => '{"modResource":"*","Parent":"Parent.pagetitle as section"}',
]}

{$_modx->getPlaceholder('page.nav')}
```

:::

Пример выше иллюстративный: `leftJoin` без условия `on` и значение `class_key` для Ticket зависят от линии MODX и установленного пакета Tickets. Проверяйте на стенде.
