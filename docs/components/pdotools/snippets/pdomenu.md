---
title: Сниппет pdoMenu
description: 'Сниппет генерирует меню и заменяет Wayfinder, предлагая более гибкие параметры.'
---

# pdoMenu

Сниппет генерирует меню и заменяет Wayfinder, предлагая более гибкие параметры. Строит его сразу из нескольких родителей: вместе или отдельными ветками.

## Параметры

pdoMenu принимает [общие параметры pdoTools](/components/pdotools/general-properties) и собственные:

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **&parents** | Текущий ресурс | Список родителей через запятую для выборки. `` &parents=`0` `` снимает ограничение. Если id родителя начинается с дефиса, он и его потомки исключаются из выборки. |
| **&level** | `0` (не ограничено) | Уровень генерируемого меню. |
| **&resources** | | Список ресурсов для вывода, через запятую. Если id ресурса начинается с дефиса, ресурс исключается из выборки. |
| **&templates** | | Список шаблонов для фильтрации, через запятую. Если id шаблона начинается с дефиса, ресурсы с этим шаблоном исключаются из выборки. |
| **&where** | | Массив дополнительных параметров выборки, закодированный в JSON. |
| **&displayStart** | `0` | Показывать начальные узлы меню. Полезно, если в **&parents** указано несколько родителей. |
| **&context** | Текущий ресурс | Ограничивает выборку контекстом ресурсов. Без параметра используется контекст текущего ресурса; для кросс-контекстного меню укажите контекст явно. |
| **&showHidden** | `0` | Показывать ресурсы, скрытые в меню. |
| **&showUnpublished** | `0` | Показывать неопубликованные ресурсы. |
| **&previewUnpublished** | `0` | Показывать неопубликованные ресурсы, если у пользователя есть разрешение. |
| **&hideSubMenus** | `0` | Скрыть неактивные ветки меню. |
| **&select** | | Список полей для выборки, через запятую. Можно указать JSON-строку с массивом, например `` &select=`{"modResource":"id,pagetitle,content"}` ``. |
| **&sortby** | `menuindex` | Любое поле ресурса для сортировки, включая ТВ-параметр, если он указан в **&includeTVs**. Например, `` &sortby=`{"tvname":"ASC","pagetitle":"DESC"}` ``. Для случайной сортировки укажите `` &sortby=`RAND()` ``. |
| **&sortdir** | `ASC` | Направление сортировки. Если **&sortby** и **&sortdir** пусты, сортировка идёт по порядку ресурсов в **&resources**. |
| **&limit** | `0` | Ограничение количества результатов выборки. |
| **&offset** | `0` | Пропуск результатов от начала. Используйте вместе с явно указанным **&limit**. |
| **&checkPermissions** | | Какие разрешения нужно проверять у пользователя при выводе ресурсов, например `` &checkPermissions=`list` ``. |
| **&countChildren** | `0` | Подсчёт опубликованных неудалённых потомков в плейсхолдер [[+children]]. Считается для каждого ресурса на любой глубине в 3.x (в 2.x — до глубины 1000), требует дополнительных запросов в БД, поэтому отключён по умолчанию. |
| **&toPlaceholder** | | Если не пусто, сниппет сохраняет все данные в плейсхолдер с этим именем вместо вывода на экран. |
| **&plPrefix** | `wf.` | Префикс для выставляемых плейсхолдеров. |
| **&showLog** | `0` | В 3.x лог пишется в плейсхолдер [[+pdoMenuLog]], в 2.x дописывается в HTML (`<pre class="pdoMenuLog">`). Нужна сессия mgr. [Подробнее](/components/pdotools/general-properties#showlog). |
| **&fastMode** | `0` | Быстрая обработка чанков. Все необработанные теги (условия, сниппеты и т.п.) вырезаются. |
| **&cache** | `0` | Кэширование результатов работы сниппета. |
| **&cacheTime** | `3600` | Время актуальности кэша в секундах. |
| **&cacheAnonymous** | | Кэшировать результат для анонимных посетителей, даже если **&cache** не включён. |
| **&scheme** | | Пусто — системная настройка `link_tag_scheme` (по умолчанию `-1`). Схема формирования URL передаётся в `modX::makeUrl()`. Возможные варианты смотрите [здесь](https://docs.modx.com/current/en/extending-modx/modx-class/reference/modx.makeurl). Особый тип `uri` подставляет значение uri ресурса без запуска функции. |
| **&useWeblinkUrl** | `1` | Генерирует ссылку с учётом класса ресурса. |
| **&rowIdPrefix** | | Префикс для `id=""` в чанке. |
| **&hereId** | | id текущего ресурса для генерируемого меню. Указывайте, только если сниппет определяет его неверно, например при выводе меню из чанка другого сниппета. |
| **&titleOfLinks** | | Поле ресурса для текста ссылки ([[+title]]). Без параметра используется `pagetitle`. |
| **&includeTVs** | | Список ТВ-параметров для выборки, через запятую. Например, `` &includeTVs=`action,time` `` дадут плейсхолдеры [[+action]] и [[+time]]. |
| **&prepareTVs** | | Список ТВ-параметров с файлами из источников медиа для генерации полных путей. При `` &prepareTVs=`1` `` подготавливаются все ТВ из **&includeTVs**. |
| **&processTVs** | | Список ТВ-параметров для обработки и вывода по настройкам в менеджере системы. При `` &processTVs=`1` `` обрабатываются все ТВ из **&includeTVs**. Замедляет работу. |
| **&tvPrefix** | | Префикс для ТВ-параметров. |

### Параметры шаблонов

| Название | Описание |
| --- | --- |
| **&tplOuter** | Чанк оформления всего блока меню. По умолчанию: `@INLINE <ul[[+classes]]>[[+wrapper]]</ul>` |
| **&tpl** | Чанк оформления пункта меню. Если не указан, содержимое полей ресурса выводится на экран. По умолчанию: `@INLINE <li[[+classes]]><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>` |
| **&tplHere** | Чанк оформления текущего пункта меню. |
| **&tplStart** | Чанк оформления корневого пункта при включённом **&displayStart**. По умолчанию: `@INLINE <h2[[+classes]]>[[+menutitle]]</h2>[[+wrapper]]` |
| **&tplParentRow** | Чанк оформления родителя с потомками, не подпадающего под условия `&tplCategoryFolder`. Например: `@INLINE <li class="submenu_wrap [[+classnames]]"><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>` |
| **&tplParentRowHere** | Чанк оформления текущего документа, если у него есть потомки. |
| **&tplParentRowActive** | Чанк оформления родителей с потомками в активной ветке меню. |
| **&tplCategoryFolder** | Специальный чанк оформления категории. Категория — это родитель с потомками, у которого пустой шаблон или подстрока `category` в поле `link_attributes`. Алиас с опечаткой `&tplCategoryFolders` тоже работает, но считается устаревшим (в актуальных версиях пишется предупреждение). |
| **&tplInner** | Чанк оформления всего блока подпунктов меню. Если пуст, используется **&tplOuter**. Например: `@INLINE <ul class="submenu [[+classnames]]">[[+wrapper]]</ul>`. Также доступен [[+children]] (число потомков) с **3.1.0+ (MODX 3)** и **2.14.0+ (MODX 2)**. |
| **&tplInnerRow** | Чанк оформления подпункта меню. Например: `@INLINE <li class="submenu_item [[+classnames]]"><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>` |
| **&tplInnerHere** | Чанк оформления активного подпункта меню. |

### Совместимые алиасы Wayfinder

Сниппет читает прежние параметры Wayfinder как алиасы собственных.

| Алиас Wayfinder | Параметр pdoMenu |
| --- | --- |
| `startId` | **&parents** |
| `includeDocs` | **&resources** |
| `excludeDocs` | **&resources** |
| `contexts` | **&context** |
| `ph` | **&toPlaceholder** |
| `sortOrder` | **&sortdir** |
| `sortBy` | **&sortby** |
| `permissions` | **&checkPermissions** |
| `cacheResults` | **&cache** |
| `ignoreHidden` | **&showHidden** |
| `outerTpl` | **&tplOuter** |
| `rowTpl` | **&tpl** |
| `parentRowTpl` | **&tplParentRow** |
| `parentRowHereTpl` | **&tplParentRowHere** |
| `hereTpl` | **&tplHere** |
| `innerTpl` | **&tplInner** |
| `innerRowTpl` | **&tplInnerRow** |
| `innerHereTpl` | **&tplInnerHere** |
| `activeParentRowTpl` | **&tplParentRowActive** |
| `categoryFoldersTpl` | **&tplCategoryFolder** |
| `startItemTpl` | **&tplStart** |

Вызовы Wayfinder с этими параметрами продолжают работать после замены имени сниппета на `pdoMenu`.

### Параметры CSS классов

Эти параметры задают значения плейсхолдеров [[+classnames]] и [[+classes]] для элементов меню. [[+classnames]] выводит только название класса, без атрибута **class=""**, в отличие от [[+classes]]. Пустое значение класса атрибут `class=""` не выводит.

| Название | Описание |
| --- | --- |
| **&firstClass** | Класс первого пункта меню. По умолчанию: **first** |
| **&lastClass** | Класс последнего пункта меню. По умолчанию: **last** |
| **&hereClass** | Класс активного пункта меню. По умолчанию: **active** |
| **&parentClass** | Класс категории меню. |
| **&rowClass** | Класс пункта меню. |
| **&outerClass** | Класс обёртки блока меню. |
| **&innerClass** | Класс обёртки блока подпунктов меню. |
| **&levelClass** | Класс уровня меню. Например, при значении `level` получатся `level1`, `level2` и т.д. |
| **&selfClass** | Класс текущего ресурса в меню. |
| **&webLinkClass** | Класс ресурса-ссылки. |

## Плейсхолдеры строки {#row-placeholders}

::: tip 3.1.0+ · MODX 3
Булевы флаги как `0` / `1` в чанках пунктов меню. Уже заданные чанки `tpl*` по-прежнему работают. Ветвиться можно по этим плейсхолдерам вместо CSS-классов или вместе с ними.
:::

| Плейсхолдер | Смысл |
| --- | --- |
| `isFirst` | Первый пункт на уровне (с учётом `&offset`) |
| `isLast` | Последний пункт на уровне |
| `isActive` | Текущий ресурс (`hereId`) |
| `hasChildren` / `hasChilds` | Есть вложенные потомки (второй ключ для старых шаблонов) |
| `isHere` | Пункт на пути к текущему ресурсу |
| `isStart` | Корневой узел при включённом **&displayStart** |
| `isCategory` | Родитель с потомками и пустым шаблоном или `category` в `link_attributes` |
| `isInner` | Вложенный уровень (`level > 1`) |

Пример:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 1,
  'tpl' => '@INLINE <li {$classes} data-first="{$isFirst}" data-active="{$isActive}"><a href="{$link}">{$menutitle}</a></li>',
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`1`
  &tpl=`@INLINE <li [[+classes]] data-first="[[+isFirst]]" data-active="[[+isActive]]"><a href="[[+link]]">[[+menutitle]]</a></li>`
]]
```

:::

## Примеры

Меню из корня сайта в один уровень:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 1
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`1`
]]
```

:::

Меню с исключёнными родителями и проверкой разрешений пользователя:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => '-10,-15',
  'level' => 2,
  'checkPermissions' => 'load,list,view',
]}
```

```modx
[[pdoMenu?
  &parents=`-10,-15`
  &level=`2`
  &checkPermissions=`load,list,view`
]]
```

:::

Меню из двух родителей с показом корневых узлов:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => '10,15',
  'displayStart' => 1,
]}
```

```modx
[[pdoMenu?
  &parents=`10,15`
  &displayStart=`1`
]]
```

:::

Два уровня меню с подсчётом вложенных ресурсов:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 2,
  'tplInner' => '@INLINE {$wrapper}',
  'tplParentRow' => '@INLINE <li {$classes}><a href="{$link}" {$attributes}>{$menutitle}</a> ({$children})</li>{$wrapper}',
  'countChildren' => 1,
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`2`
  &tplInner=`@INLINE [[+wrapper]]`
  &tplParentRow=`@INLINE <li [[+classes]]><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a> ([[+children]])</li>[[+wrapper]]`
  &countChildren=`1`
]]
```

:::
