---
title: Класс pdoFetch
description: 'Класс работает с любыми таблицами базы данных, если у MODX есть к ним доступ и модель.'
outline: [2, 3]
---

# pdoFetch

Класс работает с любыми таблицами базы данных, если у MODX есть к ним доступ и модель. В 3.1.1 есть оговорки. Запросы с классами из настройки `pdotools_denied_classes` и явным выбором чувствительных колонок пользователей отклоняются с пустым результатом (см. проверки 3.1.1 ниже).

pdoFetch создаёт запрос и добавляет параметры через xPDO, а выбирает уже через PDO.

::: tip Доступно в pdoTools 3.1.0+ (MODX 3)
При разборе **&parents** доп. связи товаров идут через MiniShop3 `msCategoryMember` (не miniShop2). Отключение: **&disableMS3**=`1`. См. [общие параметры](/components/pdotools/general-properties).
:::

## Инициализация класса

Объект запроса xPDOQuery создаёт метод **makeQuery()** по переданным в pdoFetch параметрам. По умолчанию запрос строится для modResource, для другого класса укажите его явно.
`modX::getService()` может вернуть уже созданный экземпляр сервиса, если он есть (поведение зависит от ядра MODX): в нём останутся параметры первой инициализации.

Чтобы применить свои параметры, используйте pdoFetch::**setConfig**():

```php
$pdo = $modx->getService('pdoFetch');
$pdo->setConfig(array('class' => 'modUser'));
```

Метод `setConfig` может сразу загружать модели компонентов, чтобы работать с чужими дополнениями. Пример ниже — только для MODX 2 с miniShop2:

```php
$pdo->setConfig(array(
  'class' => 'msResourceFile',
  'loadModels' => 'ms2gallery'
));
```

pdoTools не знает, какой класс принадлежит какому компоненту, поэтому нужно указать директорию дополнения в `/core/components`.
В примере это компонент [ms2Gallery](https://modstore.pro/ms2gallery) с директорией ms2gallery: оттуда загрузится модель, а в логе появится запись.

Когда объекты для выборки определены, можно строить запрос: запускать нужные методы по порядку вручную или выполнить **pdoFetch::run()**, который сделает это за вас.

```mermaid
flowchart TD
  config[setConfig] --> run[run]
  run --> makeQuery[makeQuery]
  makeQuery --> tv[addTVFilters, addTVs]
  tv --> joins[addJoins]
  joins --> group[addGrouping]
  group --> selects[addSelects]
  selects --> where[addWhere]
  where --> sort[addSort]
  sort --> prepare["prepareQuery: limit и подготовка"]
  prepare --> allowed["isQueryAllowed (3.x)"]
  allowed --> execute[Выполнение через PDO]
  execute --> permissions[checkPermissions]
  permissions --> rows[prepareRows]
  rows --> output["Вывод по &return: chunks, data, json, serialize, ids, sql"]
```

## Метод makeQuery

Создаёт объект xPDOQuery и добавляет его в защищённое (`protected`) свойство класса pdoFetch.

Запрос создаётся для указанного класса или по умолчанию для modResource.

Цель pdoFetch - выбрать все данные за один запрос, но если к ресурсу выбираются ещё и ТВ-параметры, запросов приходится делать несколько.

## Методы addTVFilters и addTVs

Эти два метода добавляют в запрос ТВ-параметры и настраивают фильтрацию по ним.

Метод **addTVs** работает только для `modResource` и его наследников: у галереи ТВ нет, поэтому к ней он не относится. **addTVFilters** класс не проверяет и собирает условия по формату `&tvFilters` для любого класса.

Метод **addTVFilters()** преобразует параметр [&tvFilters от getResources](https://docs.modx.com/current/ru/extras/getresources) в понятные для pdoFetch параметры: **where** и **includeTVs**. Сам он ничего не делает: лишь разбирает чужой формат запроса и передаёт параметры дальше.

**Если вы умеете пользоваться параметром `where`, то `tvFilters` вам не нужен.**

Метод **addTVs()** подключает ТВ-параметры, перечисленные в **includeTVs**. Чем больше ТВ указано, тем больше join таблицы `modTemplateVarResource` нужно сделать; на скорость это влияет слабо.

## Метод addJoins

Этот метод получает параметры из конфига и отвечает за все подключения таблиц. Например, `addTVs` сам ничего не подключает: он разбирает `includeTVs` и складывает параметры в `tvsJoin`, а `addJoins` переносит их в `leftJoin`.

Есть пользователь и его профиль - две разные таблицы: `modUser` и `modUserProfile`. Чтобы выбрать пользователей вместе с профилями, одну таблицу присоединяют к другой.

Разберём типы присоединения:

| Тип | Что попадает в выборку | Записи без пары |
|---|---|---|
| `leftJoin` | Все записи левой таблицы и совпавшие записи правой | Остаются (правая часть пуста); так присоединяются ТВ-параметры — ресурс нужен всегда |
| `rightJoin` | Все записи правой таблицы и совпавшие записи левой | Остаются |
| `innerJoin` | Только совпавшие пары обеих таблиц | Исключаются |

Как указать параметры присоединения в pdoFetch?

```php
$pdo->setConfig(array(
  'class' => 'modUser',
  'leftJoin' => array(
    'Profile' => array(
      'class' => 'modUserProfile',
      'on' => 'modUser.id = Profile.internalKey',
    )
  ),
  'select' => array(
    'modUser' => '*',
    'Profile' => 'fullname,email',
  )
));
```

Класс `modUser` попадает в запрос сразу, к нему присоединяется `modUserProfile` под псевдонимом `Profile` по условию `modUser.id = Profile.internalKey`. В `select` для `modUser` указаны все столбцы, для `Profile` - только `fullname` и `email`.

При вызове сниппетов нельзя указывать массивы, поэтому в pdoResources параметры нужно превратить в JSON:

::: code-group

```modx
[[!pdoResources?
  &class=`modUser`
  &leftJoin=`{
    "Profile": {
      "class": "modUserProfile",
      "on": "modUser.id = Profile.internalKey"
    }
  }`
  &select=`{
    "modUser": "*",
    "Profile": "fullname,email"
  }`
  &showLog=`1`
  &sortby=`modUser.id`
  &sortdir=`ASC`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'class' => 'modUser',
  'leftJoin' => [
    'Profile' => [
      'class' => 'modUserProfile',
      'on' => 'modUser.id = Profile.internalKey',
    ],
  ],
  'select' => [
    'modUser' => '*',
    'Profile' => 'fullname,email',
  ],
  'showLog' => 1,
  'sortby' => 'modUser.id',
  'sortdir' => 'ASC',
]}
```

:::

Получаем распечатанные массивы пользователей и такой лог pdoTools (числа времени и памяти в примере условны и зависят от стенда):

::: warning 3.1.1+ · MODX 3
В 3.1.1 выборка `*` выполняется, но чувствительные колонки `modUser` (пароль, хеш, соль и подобные) из неё исключаются. Явный запрос такой колонки отклоняется с пустым результатом; причина пишется в error log MODX и попадает в тайминги сниппета. Лог ниже — прежний вид для 2.x. В **2.14.1 (MODX 2)** выборка не отклоняется: чувствительные выражения вырезаются из `select`, а чувствительные поля — из строк; защиту отключает настройка `pdotools_remove_user_sensitive_data`.
:::

### Проверки безопасности 3.1.1

Проверки этого раздела действуют только в линии MODX 3:

- Подзапросы в `select` и `groupby` отклоняются, если не включён параметр `pdotools_allow_subqueries` (по умолчанию выключен).
- Классы из настройки `pdotools_denied_classes` (по умолчанию `modSession`, `modSystemSetting`, `modUserSetting`) в запросе отклоняются; имена таблиц определяет ядро MODX.
- Чувствительные колонки `modUser`/`modUserProfile` нельзя выбрать явно; из `*` они исключаются (см. предупреждение выше). Очисткой строк управляет настройка `pdotools_remove_user_sensitive_data` (по умолчанию включена).
- Отклонённый запрос возвращает пустой результат; причина пишется в error log MODX, в `run()` она также попадает в тайминги сниппета.

```php
0.0000799: pdoTools loaded
0.0000319: xPDO query object created
0.0005212: leftJoined modUserProfile as Profile
0.0001311: Added selection of modUser: `id`, `username`, `password`, `cachepwd`, `class_key`, `active`, `remote_key`, `remote_data`, `hash_class`, `salt`, `primary_group`, `session_stale`, `sudo`
0.0000789: Added selection of modUserProfile: `fullname`, `email`
0.0000360: Sorted by modUser.id, ASC
0.0000050: Limited to 10, offset 0
0.0000942: SQL prepared "SELECT `modUser`.`id`, `modUser`.`username`, `modUser`.`password`, `modUser`.`cachepwd`, `modUser`.`class_key`, `modUser`.`active`, `modUser`.`remote_key`, `modUser`.`remote_data`, `modUser`.`hash_class`, `modUser`.`salt`, `modUser`.`primary_group`, `modUser`.`session_stale`, `modUser`.`sudo`, `Profile`.`fullname`, `Profile`.`email` FROM `modx_users` AS `modUser` LEFT JOIN `modx_user_attributes` `Profile` ON modUser.id = Profile.internalKey ORDER BY modUser.id ASC LIMIT 10 "
0.0019310: SQL executed
0.0000298: Rows fetched
0.0001581: Returning processed chunks
0.0034399: Total time
3 932 160: Memory usage
```

Сортировку в pdoResources нужно указывать потому, что по умолчанию там стоит publishedon, которого нет в выбираемых таблицах. Неизвестное поле сортировки теперь не даёт ошибки SQL: сортировка откатывается к первичному ключу с записью в логе.

Пример посложнее: ресурс и прикреплённые к нему файлы компонента [ms2Gallery](https://modstore.pro/ms2gallery). Пример ниже - для MODX 2 с miniShop2. В 3.x miniShop2 не поддерживается: остаётся только MiniShop3, он отключается параметром `&disableMS3`. В 2.x разбор категорий miniShop2 отключается параметром `&disableMS2`.
Ресурс один, а файлов несколько: на каждую запись таблицы ресурсов есть несколько записей таблицы галереи.

Выбираем ресурсы и прикрепляем к каждому первую картинку галереи вместе с превьюшкой **120х90**:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &class=`modResource`
  &loadModels=`ms2gallery`
  &leftJoin=`{
    "Image": {
      "class": "msResourceFile",
      "on": "modResource.id = Image.resource_id AND Image.parent = 0"
    },
    "Thumb": {
      "class": "msResourceFile",
      "on": "Image.id = Thumb.parent AND Thumb.path LIKE '%120x90%'"
    }
  }`
  &select=`{
    "modResource": "*",
    "Image": "Image.url as image",
    "Thumb": "Thumb.url as thumb"
  }`
  &showLog=`1`
  &sortby=`id`
  &sortdir=`ASC`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'class' => 'modResource',
  'loadModels' => 'ms2gallery',
  'leftJoin' => [
    'Image' => [
      'class' => 'msResourceFile',
      'on' => 'modResource.id = Image.resource_id AND Image.parent = 0',
    ],
    'Thumb' => [
      'class' => 'msResourceFile',
      'on' => "Image.id = Thumb.parent AND Thumb.path LIKE '%120x90%'",
    ],
  ],
  'select' => [
    'modResource' => '*',
    'Image' => 'Image.url as image',
    'Thumb' => 'Thumb.url as thumb',
  ],
  'showLog' => 1,
  'sortby' => 'id',
  'sortdir' => 'ASC',
]}
```

:::

Здесь одна таблица `msResourceFile` присоединяется дважды: как `Image` и как `Thumb`. `msResourceFile` - не родной класс MODX, о чём говорит префикс **ms** вместо **mod**, поэтому нужно подключить модель **ms2gallery**.

Дальше указываем, как именно присоединять файлы. У превьюшек есть родитель, у оригинальных картинок нет, поэтому в условии нужно указать `Image.parent = 0`.
Превьюшки присоединяются не к ресурсу, а к своим родителям, поэтому условие для Thumb - `Image.id = Thumb.parent`.

Добавляем фильтрацию по размеру превьюшки: он прописывается в её адресе.
Поля для выборки: у ресурса все, у превьюшек только url под разными псевдонимами.

Лог работы:

```php
0.0001011: Loaded model "ms2gallery" from "/components/ms2gallery/model/"
0.0001070: pdoTools loaded
0.0000360: xPDO query object created
0.0003860: leftJoined msResourceFile as Image
0.0003152: leftJoined msResourceFile as Thumb
0.0002568: Added selection of modResource: `id`, `type`, `contentType`, `pagetitle`, `longtitle`, `description`, `alias`, `link_attributes`, `published`, `pub_date`, `unpub_date`, `parent`, `isfolder`, `introtext`, `content`, `richtext`, `template`, `menuindex`, `searchable`, `cacheable`, `createdby`, `createdon`, `editedby`, `editedon`, `deleted`, `deletedon`, `deletedby`, `publishedon`, `publishedby`, `menutitle`, `donthit`, `privateweb`, `privatemgr`, `content_dispo`, `hidemenu`, `class_key`, `context_key`, `content_type`, `uri`, `uri_override`, `hide_children_in_tree`, `show_in_tree`, `properties`
0.0000169: Added selection of msResourceFile: Image.url as image
0.0000129: Added selection of msResourceFile: Thumb.url as thumb
0.0000200: Processed additional conditions
0.0003581: Added where condition: modResource.published=1, modResource.deleted=0
0.0001092: Sorted by modResource.id, ASC
0.0000041: Limited to 10, offset 0
0.0002589: SQL prepared "SELECT `modResource`.`id`, `modResource`.`type`, `modResource`.`contentType`, `modResource`.`pagetitle`, `modResource`.`longtitle`, `modResource`.`description`, `modResource`.`alias`, `modResource`.`link_attributes`, `modResource`.`published`, `modResource`.`pub_date`, `modResource`.`unpub_date`, `modResource`.`parent`, `modResource`.`isfolder`, `modResource`.`introtext`, `modResource`.`content`, `modResource`.`richtext`, `modResource`.`template`, `modResource`.`menuindex`, `modResource`.`searchable`, `modResource`.`cacheable`, `modResource`.`createdby`, `modResource`.`createdon`, `modResource`.`editedby`, `modResource`.`editedon`, `modResource`.`deleted`, `modResource`.`deletedon`, `modResource`.`deletedby`, `modResource`.`publishedon`, `modResource`.`publishedby`, `modResource`.`menutitle`, `modResource`.`donthit`, `modResource`.`privateweb`, `modResource`.`privatemgr`, `modResource`.`content_dispo`, `modResource`.`hidemenu`, `modResource`.`class_key`, `modResource`.`context_key`, `modResource`.`content_type`, `modResource`.`uri`, `modResource`.`uri_override`, `modResource`.`hide_children_in_tree`, `modResource`.`show_in_tree`, `modResource`.`properties`, Image.url as image, Thumb.url as thumb FROM `modx_site_content` AS `modResource` LEFT JOIN `modx_ms2_resource_files` `Image` ON modResource.id = Image.resource_id AND Image.parent = 0 LEFT JOIN `modx_ms2_resource_files` `Thumb` ON Image.id = Thumb.parent AND Thumb.path LIKE '%120x90%' WHERE  ( `modResource`.`published` = 1 AND `modResource`.`deleted` = 0 )  ORDER BY modResource.id ASC LIMIT 10 "
0.0015361: SQL executed
0.0001299: Rows fetched
0.0007241: Returning processed chunks
0.0049288: Total time
3 932 160: Memory usage
```

Параметры выборки ресурсов (`&parents`, `&showHidden` и другие) работают как обычно: к каждому ресурсу присоединятся две картинки, если они есть.

Последний пример с той же галереей. Выберем все большие картинки с превьюшками 120х90 и названиями ресурсов к ним:

::: code-group

```modx
[[!pdoResources?
  &class=`msResourceFile`
  &loadModels=`ms2gallery`
  &where=`{
    "msResourceFile.parent": 0
  }`
  &leftJoin=`{
    "Resource": {
      "class": "modResource",
      "on": "msResourceFile.resource_id = Resource.id"
    },
    "Thumb": {
      "class": "msResourceFile",
      "on": "msResourceFile.id = Thumb.parent AND Thumb.path LIKE '%120x90%'"
    }
  }`
  &select=`{
    "msResourceFile": "*",
    "Resource": "pagetitle",
    "Thumb": "Thumb.url as thumb"
  }`
  &showLog=`1`
  &sortby=`id`
  &sortdir=`ASC`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'class' => 'msResourceFile',
  'loadModels' => 'ms2gallery',
  'where' => [
    'msResourceFile.parent' => 0,
  ],
  'leftJoin' => [
    'Resource' => [
      'class' => 'modResource',
      'on' => 'msResourceFile.resource_id = Resource.id',
    ],
    'Thumb' => [
      'class' => 'msResourceFile',
      'on' => "msResourceFile.id = Thumb.parent AND Thumb.path LIKE '%120x90%'",
    ],
  ],
  'select' => [
    'msResourceFile' => '*',
    'Resource' => 'pagetitle',
    'Thumb' => 'Thumb.url as thumb',
  ],
  'showLog' => 1,
  'sortby' => 'id',
  'sortdir' => 'ASC',
]}
```

:::

Получаем все картинки, к свойствам которых добавлено поле pagetitle от ресурса, и thumb с адресом превьюшки.

Лог работы:

```php
0.0001011: Loaded model "ms2gallery" from "/components/ms2gallery/model/"
0.0000682: pdoTools loaded
0.0000339: xPDO query object created
0.0001562: leftJoined modResource as Resource
0.0001469: leftJoined msResourceFile as Thumb
0.0001209: Added selection of msResourceFile: `id`, `resource_id`, `source`, `parent`, `name`, `description`, `path`, `file`, `type`, `createdon`, `createdby`, `rank`, `url`, `properties`, `hash`, `active`
0.0001709: Added selection of modResource: `pagetitle`
0.0000141: Added selection of msResourceFile: Thumb.url as thumb
0.0001609: Added where condition: msResourceFile.parent=0
0.0000348: Sorted by msResourceFile.id, ASC
0.0000038: Limited to 10, offset 0
0.0001800: SQL prepared "SELECT `msResourceFile`.`id`, `msResourceFile`.`resource_id`, `msResourceFile`.`source`, `msResourceFile`.`parent`, `msResourceFile`.`name`, `msResourceFile`.`description`, `msResourceFile`.`path`, `msResourceFile`.`file`, `msResourceFile`.`type`, `msResourceFile`.`createdon`, `msResourceFile`.`createdby`, `msResourceFile`.`rank`, `msResourceFile`.`url`, `msResourceFile`.`properties`, `msResourceFile`.`hash`, `msResourceFile`.`active`, `Resource`.`pagetitle`, Thumb.url as thumb FROM `modx_ms2_resource_files` AS `msResourceFile` LEFT JOIN `modx_site_content` `Resource` ON msResourceFile.resource_id = Resource.id LEFT JOIN `modx_ms2_resource_files` `Thumb` ON msResourceFile.id = Thumb.parent AND Thumb.path LIKE '%120x90%' WHERE `msResourceFile`.`parent` = 0 ORDER BY msResourceFile.id ASC LIMIT 10 "
0.0007789: SQL executed
0.0000670: Rows fetched
0.0005300: Returning processed chunks
0.0032029: Total time
3 932 160: Memory usage
```

Порядок присоединений задаётся параметром `&joinSequence` — списком типов join через запятую (по умолчанию `innerJoin`, `leftJoin`, `rightJoin`).

### Метод addGrouping

Метод добавляет группировку в запрос. Он нужен, только если вы используете Join и одной строке левой таблицы соответствует несколько строк правой.

Обычно группировка нужна для подсчёта количества правых строк. Например, выведем количество больших картинок галереи для каждого ресурса:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &class=`modResource`
  &loadModels=`ms2gallery`
  &leftJoin=`{
    "Image": {
      "class": "msResourceFile",
      "on": "modResource.id = Image.resource_id AND Image.parent = 0"
    }
  }`
  &select=`{
    "modResource": "*",
    "Image": "COUNT(Image.id) as images"
  }`
  &groupby=`modResource.id`
  &showLog=`1`
  &sortby=`id`
  &sortdir=`ASC`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'class' => 'modResource',
  'loadModels' => 'ms2gallery',
  'leftJoin' => [
    'Image' => [
      'class' => 'msResourceFile',
      'on' => 'modResource.id = Image.resource_id AND Image.parent = 0',
    ],
  ],
  'select' => [
    'modResource' => '*',
    'Image' => 'COUNT(Image.id) as images',
  ],
  'groupby' => 'modResource.id',
  'showLog' => 1,
  'sortby' => 'id',
  'sortdir' => 'ASC',
]}
```

:::

Если не добавить группировку по modResource.id, MySQL решит, что мы считаем общее количество картинок для всех строк, и вернёт ровно один результат. Это стандартное поведение SQL; на конкретном сервере проверяйте по логу.

С группировкой картинки считаются для каждой строки modResource: мы получаем поле images с общим количеством больших картинок для ресурса.

### Метод addHaving

Метод добавляет условие `HAVING` из параметра `&having` (строка или JSON-массив, как `&where`) после группировки.

### Метод addSelects

Правила выборки полей:

- Если вы не делаете Join, то select можно указывать строкой полей

```modx
&select=`id,pagetitle,longtitle`
```

- При использовании Join нужен массив, который укажет из какой таблицы что выбирать

```modx
&select=`{
  "modResource": "id,pagetitle,longtitle",
  "Image": "url"
}
```

- Если используются псевдонимы в select, то обязательно нужно указать и псевдоним таблицы

```modx
&select=`{
    "modResource": "id,pagetitle,longtitle",
    "Image": "Image.url as image"
}
```

- Перечисление всех полей можно заменять звездочкой

```modx
&select=`{
  "modResource": "*",
  "Image": "Image.url as image"
}
```

Все возможные ошибки Join, Select и Group смотрите в логе pdoTools.

### Метод addWhere

Метод берёт параметр **&where**, разбирает его и добавляет условия выборки в запрос. Параметр `&includeParents=1` дополнительно включает в выборку сами указанные в `&parents` ресурсы (без него выбираются только их потомки).

Задаётся массивом:

```modx
&where=`{"id:>": "15", "published:!=": "0"}`
```

Если вы подключили какие-то таблицы в выборку, то можно фильтровать по ним:

```modx
&leftJoin=`{
  "Image": {
    "class": "msResourceFile",
    "on": "modResource.id = Image.resource_id AND Image.parent = 0"
  }
}`
&where=`{
  "published:!=": "0",
  "Image.active": "1"
}`
```

Если у полей таблицы могут быть одинаковые столбцы (обычно это id), то нужно указывать имя колонки с таблицей:

```modx
&where=`{
  "modResource.id:>": "15",
  "published:!=": "0",
  "Image.active": "1"
}`
```

При фильтрации по подключённым ТВ псевдонимы обычно указывать не нужно: за вас это делает метод **replaceTVCondition**.

```modx
&includeTVs=`image,file,mytv`
&where=`{
  "image:LIKE":"%yandex.ru%",
  "OR:file:=": "1",
  "OR:text:!=": ""
}`
```

Но если вдруг автозамена не сработает, то по ТВ нужно фильтровать вот так:

```modx
&includeTVs=`image,file,mytv`
&where=`{
  "TVimage.value:LIKE":"%yandex.ru%",
  "OR:TVfile.value:=": "1",
  "OR:TVtext.value:!=": "",
}`
```

ТВ присоединяются как **TVимятв**, фильтровать нужно по значению **value**.

Что делать, если нужное условие не получается указать массивом для xPDO? Укажите массив с одной строкой чистого SQL:

```modx
&where=`["TVimage LIKE '%yandex%' OR (TVfile.value = 1 AND TVtext.value != '')"]`
```

Квадратные скобки вместо фигурных. Такое SQL-условие попадёт в запрос без дополнительной обработки, поэтому проверяйте лог на ошибки.

Быстро проверить правильность JSON-строки можно [здесь](https://bezumkin.ru/utils/json).

### Метод addSort

Метод добавляет в запрос сортировку и принимает строку или массив.
Для простой сортировки по одному полю укажите два параметра:

```modx
&sortby=`publishedon`
&sortdir=`ASC`
```

Если в запросе есть Join, лучше указывать имя таблицы:

```modx
&sortby=`modResource.publishedon`
&sortdir=`ASC`
```

Если нужна сортировка по нескольким полям, укажите массив поле => направление:

```modx
&sortby=`{
  "modResource.publishedon": "ASC",
  "modUser.id": "DESC"
}`
```

Список полей можно задать JSON-массивом: `&sortby=`["publishedon","id"]``. Поля идут по очереди, направление задаёт **&sortdir**; направление, встроенное в элемент списка («поле DESC»), выигрывает у **&sortdir**. Объекты `{property, direction}` в списке поддерживает только 2.x; в 3.x по каждому такому элементу пишется предупреждение.

Не забывайте присоединять таблицы через Join, если планируете по ним сортировать.

### Выполнение запроса

Дальше запрос подготавливается методом **prepareQuery** и выполняется через PDO.

У сниппетов pdoFetch есть параметр `&return`, который определяет, что вернёт метод `run()`:

- **sql** - строка с готовым SQL запросом, сам он не выполняется.
- **ids** - список с id подходящих объектов, через запятую. Обычно используется, чтобы выбрать одним сниппетом нужные id ресурсов и передать их на вход другому сниппету.
- **data** - массив с результатами. При вызове через сниппет вы получите слово Array, так как все сниппеты MODX возвращают только строки. Зато при вызове из другого сниппета вы получите массив.
- **tpl** - синоним `chunks`: отдельного режима нет, результат оформляется в указанный чанк `&tpl`, а если чанка нет - просто распечатанные массивы результатов.
- **json** - массив данных JSON строкой.
- **serialize** - массив данных сериализованной строкой.

По умолчанию сниппеты оформляют результат чанками. Значение `data` дополнительно понимают pdoMenu, pdoCrumbs, pdoNeighbors и pdoSitemap, а pdoArchive всегда возвращает `data`. Остальные значения доступны в pdoResources, pdoPage и pdoUsers. Полный список — в [Общих параметрах](/components/pdotools/general-properties#vozvrashchaemye-znacheniya).

### Общее количество (`&setTotal`)

При включённом `&setTotal=1` метод `setTotal()` отдельным запросом считает общее количество строк через производную таблицу (`SELECT COUNT(*)` без `SQL_CALC_FOUND_ROWS`, удалённого в MySQL 8.4) и пишет его в плейсхолдер имени `&totalVar` (по умолчанию `total`); в лог добавляется строка `Total rows`. Выражения `select`, которые нельзя подсчитать таким запросом, делают total недоступным с записью в логе. Значение `&setTotal` по умолчанию задаёт вызывающий сниппет: в standalone-вызове pdoResources и pdoArchive в 2.x он включается автоматически, если явно не задан `&setTotal=0`. Внутри pdoPage `setTotal` включается автоматически.

### Обработка результатов

После выполнения запроса метод **run()** вызывает **prepareRows**(): тот прогоняет результаты и готовит их к выводу.

**prepareRows** раскодирует JSON-поля и подготавливает ТВ, если указаны `&includeTVs` и хотя бы один из `&prepareTVs`/`&processTVs` (без `&includeTVs` оба параметра не применяются). При включённом `&useWeblinkUrl` в строки добавляется плейсхолдер `[[+link]]` с URL ресурса (для weblink-ресурсов — по содержимому); без него плейсхолдер `[[+link]]` присутствует, но пуст.

Также вызывается **checkPermissions()**: он проверяет разрешения, указанные в одноимённом параметре.
Проверка разрешений создаёт объекты xPDO и замедляет работу. Используйте этот параметр, только если он действительно необходим:

```modx
&checkPermissions=`list,view`
```

Дальше результаты отдаются в виде массива данных или оформленных чанков.

### Полезные методы getArray и getCollection

Эти два метода заменяют родные методы MODX `getObject` и `getCollection`: возвращают массивы, а не объекты.

Пример использования:

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getArray('modResource', 1);
print_r($res);
```

или

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getCollection('modResource');
foreach ($res as $row) {
  print_r($row);
}
```

Для одиночных объектов и потомков есть отдельные методы. `getObject()` возвращает данные одного объекта. `getChildIds()` возвращает id потомков указанного родителя рекурсивно, до глубины `$depth` (аргумент метода, по умолчанию 10).

Эти методы выполняются отдельным экземпляром, чтобы не мешать работающему сниппету, то есть **изолированно**. Класс этого экземпляра учитывает настройку `pdotools_fetch_class`: у обычного экземпляра Fetch выигрывает класс из настройки, у явного подкласса сохраняется собственный класс; неподходящее значение заменяется текущим классом. Поэтому вывод лога от них можно получить только через специальный плейсхолдер:

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getArray('modResource', 1);

print_r($modx->getPlaceholder('pdoTools.log'));
```

Первый параметр - класс для работы, второй - условие where, третий - любой набор параметров, рассмотренных выше. Например, так выглядит выборка всех файлов Тикета (нужен установленный пакет Tickets):

```php
$files = $pdo->getCollection('TicketFile', array('parent' => 1));
print_r($files);
```

А так выглядит вывод всех файлов тикетов с присоединением **pagetitle** родительского документа:

```php
$files = $pdo->getCollection('TicketFile', array(), array(
  'innerJoin' => array(
    'Ticket' => array(
    'class' => 'Ticket',
      'on' => 'Ticket.id = TicketFile.parent'
    )
  ),
  'select' => array(
    'TicketFile' => '*',
    'Ticket' => 'pagetitle'
  ),
  'sortby' => array(
    'TicketFile.id' => 'ASC'
  )
));
print_r($modx->getPlaceholder('pdoTools.log'));
print_r($files);
```

Здесь второй массив пустой, но в нём можно указать условия фильтрации.

Лог получается такой:

```php
0.0000322: xPDO query object created
0.0003891: innerJoined Ticket as Ticket
0.0001400: Added selection of TicketFile: `id`, `parent`, `class`, `source`, `name`, `description`, `path`, `file`, `type`, `size`, `createdon`, `createdby`, `url`, `thumb`, `deleted`, `properties`, `hash`
0.0001042: Added selection of Ticket: `pagetitle`
0.0005560: SQL prepared "SELECT `TicketFile`.`id`, `TicketFile`.`parent`, `TicketFile`.`class`, `TicketFile`.`source`, `TicketFile`.`name`, `TicketFile`.`description`, `TicketFile`.`path`, `TicketFile`.`file`, `TicketFile`.`type`, `TicketFile`.`size`, `TicketFile`.`createdon`, `TicketFile`.`createdby`, `TicketFile`.`url`, `TicketFile`.`thumb`, `TicketFile`.`deleted`, `TicketFile`.`properties`, `TicketFile`.`hash`, `Ticket`.`pagetitle` FROM `modx_tickets_files` AS `TicketFile` JOIN `modx_site_content` `Ticket` ON Ticket.id = TicketFile.parent "
0.0023780: Total time
1 835 008: Memory usage
```

Эти методы удобны в своих сниппетах: на них можно переложить основную работу по выборке данных из БД, а с pdoTools::getChunk() - и оформление.

### Проверка supportsCategoryMemberExists()

Метод `supportsCategoryMemberExists(array $where = [])` возвращает `true`, если дополнительные категории для текущего запроса можно выполнить нативными `EXISTS`-предикатами pdoFetch: класс запроса — потомок `modResource`, условия выборки не отключены, магазин включён и таблица связей доступна, а в `$where` нет условий по `parent`. В 3.x проверка — для MiniShop3 (`msCategoryMember`, отключение `&disableMS3`), в 2.x — аналогичная для miniShop2 (`&disableMS2`). Адаптерам дополнений метод подсказывает, можно ли делегировать категории ядру pdoFetch или искать связи своим запросом.

## См. также

- [Общие параметры](/components/pdotools/general-properties)
- [Парсер](/components/pdotools/parser)
- [MODX 2 и MODX 3: различия](/components/pdotools/differences)
