---
title: The pdoFetch class
description: 'Works with any database tables MODX has access and a model for.'
outline: [2, 3]
---

# pdoFetch

This class works with any database tables, as long as MODX has access to them and a model. In 3.1.1 with caveats: queries using classes from the `pdotools_denied_classes` setting and explicit sensitive user columns are rejected with an empty result (see the 3.1.1 checks below).

pdoFetch builds the query and adds parameters via xPDO, but selects via PDO, which provides protection, flexibility and speed.

::: tip Available in pdoTools 3.1.0+ (MODX 3)
When resolving **&parents**, extra product links use MiniShop3 `msCategoryMember` (not miniShop2). Pass **&disableMS3**=`1` to skip that join. See [general parameters](/en/components/pdotools/general-properties).
:::

## Class initialization

The xPDOQuery object is created by method **makeQuery()**, based on pdoFetch parameters. By default it works with modResource, but if you need another class you must specify it.
Note that `modX::getService()` may return an already created service instance if one exists (behavior depends on the MODX core): it keeps the parameters of the first initialization.

To ensure your params are applied, use pdoFetch::**setConfig**():

```php
$pdo = $modx->getService('pdoFetch');
$pdo->setConfig(array('class' => 'modUser'));
```

Method setConfig can load specified component models to work with third-party extras. The example below is for MODX 2 with miniShop2 only:

```php
$pdo->setConfig(array(
  'class' => 'msResourceFile',
  'loadModels' => 'ms2gallery'
));
```

pdoTools does not know which class belongs to which component, so specify the add-on directory in `/core/components`.
In the example this is component [ms2Gallery](https://modstore.pro/ms2gallery) with directory ms2gallery: the model loads from there and the log gets an entry.

After defining which objects to select, you can build the query. You can do this manually by running all needed methods in order, or execute **pdoFetch::run()** and it will do it for you. Let's go through the whole chain.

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
  sort --> prepare["prepareQuery: limit and prepare"]
  prepare --> allowed["isQueryAllowed (3.x)"]
  allowed --> execute[Execution via PDO]
  execute --> permissions[checkPermissions]
  permissions --> rows[prepareRows]
  rows --> output["Output by &return: chunks, data, json, serialize, ids, sql"]
```

## Method makeQuery

Creates an xPDOQuery object and adds it to a protected property of class pdoFetch.

As noted above, the query is created for the specified class or, by default, for modResource.

The main goal of pdoFetch is to select all data in one query. But if you also select TV parameters for the resource, several queries are needed.

## Methods addTVFilters and addTVs

These two methods add TV params to the query and configure filtering by them.

The **addTVs** method works only for `modResource` and its extensions (the gallery has no TVs, so it does not apply there); **addTVFilters** does not check the class and builds conditions from the `&tvFilters` format for any class.

Method **addTVFilters()** converts parameter [&tvFilters from getResources](https://docs.modx.com/current/en/extras/getresources) to pdoFetch params: **where** and **includeTVs**. That is, it does little itself: it parses the request format and passes it on.

**If you know how to use the where parameter, tvFilters is not needed.**

But method **addTVs()** is very useful - it connects TV parameters listed in **includeTVs**. The more TVs you specify, the more joins to table `modTemplateVarResource` will be needed.

In principle this doesn't affect speed much, just keep it in mind.

## Method addJoins

This method gets params from config and handles all table joins. For example, addTVs itself doesn't connect anything, it only parses includeTVs and puts parameters into `tvsJoin`, which `addJoins` then moves into `leftJoin`.

A bit of theory. Data in relational DBs is stored in tables. Tables are usually split according to some logic.

For example, there is the user, and there is their profile. These are two different tables: `modUser` and `modUserProfile`.
How do we select users together with their profiles? Join one table to another.

Now let's look at join types:

| Type | What is selected | Rows without a match |
|---|---|---|
| `leftJoin` | All left-table rows plus matching right-table rows | Kept (right side empty); this is how TV params join — the resource is always needed |
| `rightJoin` | All right-table rows plus matching left-table rows | Kept |
| `innerJoin` | Only matching pairs from both tables | Excluded |

How to specify params for joining in pdoFetch?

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

We select class modUser, so it goes straight into the query, then join modUserProfile to it under alias Profile.
We join by column **id** in modUser and **internalKey** in modUserProfile.
After that we specify which columns from the DB we need for these tables: for modUser we select all, for Profile only fullname and email.

Snippet calls cannot take arrays, so in pdoResources the parameters must be converted to JSON:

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

And we get printed arrays of users and this pdoTools log (time and memory numbers in the example are illustrative and stand-dependent):

::: warning 3.1.1+ · MODX 3
In 3.1.1 a `*` select still runs, but sensitive `modUser` columns (password, hash, salt, and similar) are excluded from it. An explicit request for such a column is rejected with an empty result; the reason goes to the MODX error log and into the snippet timings. The log below is the old 2.x shape. In **2.14.1 (MODX 2)** the query as a whole is not rejected: sensitive expressions are removed from `select` and sensitive fields from rows; the `pdotools_remove_user_sensitive_data` setting disables this protection.
:::

### Security checks in 3.1.1

The checks in this section apply to the MODX 3 line only:

- Subqueries in `select` and `groupby` are rejected unless `pdotools_allow_subqueries` is on (off by default).
- Classes from the `pdotools_denied_classes` setting (default `modSession`, `modSystemSetting`, `modUserSetting`) are rejected in queries; table names are resolved by the MODX core.
- Sensitive `modUser`/`modUserProfile` columns cannot be selected explicitly; they are excluded from `*` (see the warning above). Row cleaning is controlled by the `pdotools_remove_user_sensitive_data` setting (on by default).
- A rejected query returns an empty result; the reason goes to the MODX error log, and in `run()` also into the snippet timings.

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

Sorting in pdoResources must be specified because by default publishedon is used, which isn't in the selected tables. An unknown sort field no longer produces an SQL error: sorting falls back to the primary key with a log entry.

Now let's look at a more complex example. There is a resource, and files attached to it via component [ms2Gallery](https://modstore.pro/ms2gallery). The example below targets MODX 2 with miniShop2. 3.x does not support miniShop2 (MiniShop3 only, disabled with `&disableMS3`). In 2.x, miniShop2 category parsing is disabled with `&disableMS2`.
One resource, several files. So for each record in the resources table there are several records in the gallery table.

We select resources and attach the first gallery image with a **120x90** thumbnail to each:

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

Here we join the msResourceFile table twice: first as `Image`, second as `Thumb`. msResourceFile is not a native MODX class, as indicated by its **ms** prefix instead of **mod**, so we need to load the **ms2gallery** model.

Next we specify how to join the files. Thumbnails have a parent, original images don't, so we need to specify Image.parent = 0 in the condition.
Thumbnails attach to their parents rather than the resource, so the Thumb condition is `Image.id = Thumb.parent`.

And we add filtering by thumbnail size: it's in its path.
Next we specify fields for selection: all for the resource, only url for thumbnails under different aliases.

In the end we see this log:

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

You can safely specify different parameters for resource selection (&parents, &showHidden, etc.): two images will be attached to each if they exist.

And the last example with the same gallery. Now we select all large images with 120x90 thumbnails and resource titles:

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

And we get all images with pagetitle from resource added to their properties, and thumb with the thumbnail address.

Work log:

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

Join order is set by the `&joinSequence` parameter — a comma-separated list of join types (default `innerJoin`, `leftJoin`, `rightJoin`).

### Method addGrouping

This method adds grouping to the query. It's only needed if you use Join and one row in the left table corresponds to several rows in the right.

Usually grouping is needed to count right-side rows. For example, let's output the count of large gallery images for each resource:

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

Without grouping by modResource.id, MySQL will decide we're counting total images for all rows and return exactly one result (standard SQL behavior; check the log on your server).

With grouping, images are counted for each modResource row: we get the images field with the total count of large images for the resource.

If the logic isn't clear, read about how MySQL works with queries.

### Method addHaving

The method adds a `HAVING` condition from the `&having` parameter (a string or JSON array, like `&where`) after grouping.

### Method addSelects

We have seen select in the examples above. Now a few words about field selection rules:

- If you're not doing Join, select can be a string of fields

```modx
&select=`id,pagetitle,longtitle`
```

- When using Join you need an array that specifies which table to select from

```modx
&select=`{
  "modResource": "id,pagetitle,longtitle",
  "Image": "url"
}
```

- If aliases are used in select, you must specify the table alias too

```modx
&select=`{
    "modResource": "id,pagetitle,longtitle",
    "Image": "Image.url as image"
}
```

- You can replace listing all fields with asterisk

```modx
&select=`{
  "modResource": "*",
  "Image": "Image.url as image"
}
```

All possible Join, Select and Group errors are written in the pdoTools log.

### Method addWhere

This is a very important method that takes parameter **&where**, parses it and adds selection conditions to the query. With `&includeParents=1`, the resources listed in `&parents` themselves are also included (otherwise only their descendants are selected).

It is set the same way, as an array:

```modx
&where=`{"id:>": "15", "published:!=": "0"}`
```

If you connected some tables to the selection, you can filter by them:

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

If table fields can have same column names (usually id), you need to specify column name with table:

```modx
&where=`{
  "modResource.id:>": "15",
  "published:!=": "0",
  "Image.active": "1"
}`
```

Also note that when filtering by connected TVs, aliases usually don't need to be specified, the special method **replaceTVCondition** does it for you.

```modx
&includeTVs=`image,file,mytv`
&where=`{
  "image:LIKE":"%yandex.ru%",
  "OR:file:=": "1",
  "OR:text:!=": ""
}`
```

But if auto-replace doesn't work, filter by TV like this:

```modx
&includeTVs=`image,file,mytv`
&where=`{
  "TVimage.value:LIKE":"%yandex.ru%",
  "OR:TVfile.value:=": "1",
  "OR:TVtext.value:!=": "",
}`
```

As you see, TVs are joined as **TVtvname** and you filter by **value**.

What to do if you can't specify the needed condition with an array for xPDO? Then specify an array with one string of raw SQL:

```modx
&where=`["TVimage LIKE '%yandex%' OR (TVfile.value = 1 AND TVtext.value != '')"]`
```

Note the square brackets instead of curly. Such SQL condition goes into the query without extra processing, so check the log for errors.

You can quickly validate JSON strings with [this JSON validator](https://bezumkin.ru/utils/json).

### Method addSort

This method adds sorting to the query and accepts both string and array.
For simple sort by one field specify two parameters:

```modx
&sortby=`publishedon`
&sortdir=`ASC`
```

If the query has Join, better specify the table name:

```modx
&sortby=`modResource.publishedon`
&sortdir=`ASC`
```

If sorting by multiple fields is needed, specify array field => direction:

```modx
&sortby=`{
  "modResource.publishedon": "ASC",
  "modUser.id": "DESC"
}`
```

A list of fields can be given as a JSON array: `&sortby=`["publishedon","id"]``. Fields go in order with the direction from **&sortdir**; a direction embedded in a list element ("field DESC") wins over **&sortdir**. `{property, direction}` objects in a list are supported in 2.x only; in 3.x each such element logs a warning.

Don't forget to join tables via Join if you plan to sort by them.

### Query execution

Next the query is prepared by method **prepareQuery** and executed via PDO.

pdoFetch snippets have a `&return` parameter that determines what method `run()` returns:

- **sql** - string with ready SQL query, it's not executed.
- **ids** - list of matching object ids, comma-separated. Usually used to select needed resource ids with one snippet and pass them to another.
- **data** - array with results. When calling via snippet you get the word Array, since all MODX snippets return only strings. But when called from another snippet you get an array.
- **tpl** - synonym of `chunks`: no separate mode, the result is formatted into the specified chunk `&tpl=`` `, or printed as result arrays when no chunk is set.
- **json** - data array as a JSON string.
- **serialize** - data array as a serialized string.

By default snippets format the result with chunks. The `data` value is additionally supported by pdoMenu, pdoCrumbs, pdoNeighbors, and pdoSitemap, and pdoArchive always returns `data`. The other values are available in pdoResources, pdoPage, and pdoUsers. Full list: [General parameters](/en/components/pdotools/general-properties#return-values).

### Total count (`&setTotal`)

With `&setTotal=1`, the `setTotal()` method counts matching rows with a separate derived-table `SELECT COUNT(*)` query (no `SQL_CALC_FOUND_ROWS`, removed in MySQL 8.4) and writes the total to the placeholder named by `&totalVar` (default `total`); a `Total rows` line is added to the log. Select expressions that cannot be counted this way make the total unavailable, with a log entry. The default for `&setTotal` comes from the calling snippet: in a standalone pdoResources/pdoArchive call in 2.x it is enabled automatically unless `&setTotal=0` is set explicitly. Inside pdoPage, `setTotal` is enabled automatically.

### Result processing

After query execution, method **run()** calls another method, **prepareRows**(): it processes results and prepares them for output.

This method handles JSON field decoding and TV preparation if `&includeTVs` is set and at least one of `&prepareTVs`/`&processTVs` is specified (without `&includeTVs` neither parameter applies). With `&useWeblinkUrl` on, rows get a `[[+link]]` placeholder with the resource URL (from content for weblink resources); without it, the `[[+link]]` placeholder is present but empty.

It also calls **checkPermissions()**, which checks permissions specified in the parameter of the same name.
Checking permissions creates xPDO objects and slows things down, so use this parameter only when really needed:

```modx
&checkPermissions=`list,view`
```

And then results are returned as data array or formatted chunks.

### Useful methods getArray and getCollection

These two methods replace the native MODX methods getObject and getCollection. Unlike them, they return arrays, not objects.

Example:

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getArray('modResource', 1);
print_r($res);
```

or

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getCollection('modResource');
foreach ($res as $row) {
  print_r($row);
}
```

Separate methods cover single objects and children: `getObject()` returns the data of one object, `getChildIds()` returns the ids of a parent descendants recursively, up to `$depth` (a method argument, default 10).

These methods run in a separate instance so as not to interfere with the working snippet, that is, **in isolation**. The class of that instance honors the `pdotools_fetch_class` setting: for a plain Fetch instance the configured class wins, an explicit subclass keeps its own class, and an unsuitable value is replaced with the current class. So you can only get log output from them via a special placeholder:

```php
$pdo = $modx->getService('pdoFetch');
$res = $pdo->getArray('modResource', 1);

print_r($modx->getPlaceholder('pdoTools.log'));
```

The first parameter is the class to work with, the second is the where condition, the third is any set of parameters discussed above. For example, selecting all Ticket files (requires the Tickets package) looks like this:

```php
$files = $pdo->getCollection('TicketFile', array('parent' => 1));
print_r($files);
```

And here is the output of all ticket files with the **pagetitle** of the parent document joined:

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

The second array is empty here, but you can specify filter conditions in it.

The log looks like this:

```php
0.0000322: xPDO query object created
0.0003891: innerJoined Ticket as Ticket
0.0001400: Added selection of TicketFile: `id`, `parent`, `class`, `source`, `name`, `description`, `path`, `file`, `type`, `size`, `createdon`, `createdby`, `url`, `thumb`, `deleted`, `properties`, `hash`
0.0001042: Added selection of Ticket: `pagetitle`
0.0005560: SQL prepared "SELECT `TicketFile`.`id`, `TicketFile`.`parent`, `TicketFile`.`class`, `TicketFile`.`source`, `TicketFile`.`name`, `TicketFile`.`description`, `TicketFile`.`path`, `TicketFile`.`file`, `TicketFile`.`type`, `TicketFile`.`size`, `TicketFile`.`createdon`, `TicketFile`.`createdby`, `TicketFile`.`url`, `TicketFile`.`thumb`, `TicketFile`.`deleted`, `TicketFile`.`properties`, `TicketFile`.`hash`, `Ticket`.`pagetitle` FROM `modx_tickets_files` AS `TicketFile` JOIN `modx_site_content` `Ticket` ON Ticket.id = TicketFile.parent "
0.0023780: Total time
1 835 008: Memory usage
```

These methods are convenient in your snippets: you can offload the main work of fetching data from the DB to them, and with pdoTools::getChunk(), also formatting.

### The supportsCategoryMemberExists() check

The `supportsCategoryMemberExists(array $where = [])` method returns `true` when extra categories for the current query can be delegated to native pdoFetch `EXISTS` predicates: the query class is a `modResource` descendant, conditions are not disabled, the shop is enabled and the membership table is available, and `$where` has no `parent` conditions. In 3.x the check is for MiniShop3 (`msCategoryMember`, disabled by `&disableMS3`); in 2.x an equivalent check covers miniShop2 (`&disableMS2`). Component adapters use it to decide whether to delegate categories to the pdoFetch core or query memberships themselves.

## See also

- [General properties](/en/components/pdotools/general-properties)
- [Parser](/en/components/pdotools/parser)
- [MODX 2 and MODX 3: differences](/en/components/pdotools/differences)
