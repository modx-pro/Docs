---
title: General parameters
description: 'Common parameters for snippets based on pdoTools/pdoFetch.'
---

# General parameters

Common parameters for snippets based on pdoTools/pdoFetch.

## Resource selection parameters

Defaults depend on the snippet: the tables show pdoFetch class parameters and common snippet values. When a parameter is not set, the matching selection condition is not added. Check the exact default in the concrete snippet properties (its page or the element properties in the manager). Snippet pages list only snippet-specific parameters, not every shared one.

| Name | Default | Description |
| --- | --- | --- |
| **&class** | `modResource` | Class of the objects to fetch |
| **&parents** | Depends on the snippet (unset in Fetch) | Comma-separated parent IDs for the query. `0` does not limit by parent. With a minus prefix, its children are excluded; the parent itself only with `&includeParents=1`. The default depends on the snippet: current resource for pdoResources/pdoArchive/pdoMenu, no parent filter for pdoSitemap. |
| **&depth** | Depends on the snippet (Fetch fallback: `10`) | Depth of child resources from the parent. In Fetch, `10` is only a fallback when parsing `&parents`; pdoMenu depth comes from `&level` (default 100), pdoNeighbors uses `depth=0`. |
| **&resources** | | Comma-separated resource IDs to output. Prefix with minus to exclude a resource |
| **&templates** | | Comma-separated template IDs to filter by. Prefix with minus to exclude resources with that template |
| **&context** | | Limit selection by resource context |
| **&where** | | JSON-encoded array of extra query conditions |
| **&showHidden** | `1` in pdoResources, `0` elsewhere | Include resources hidden from menu. Most snippet properties set `0`, which adds the `hidemenu=0` condition (pdoSitemap: with a Ticket/Article exception). |
| **&showUnpublished** | `0` in most snippets | Include unpublished resources. Snippet properties usually set `0`, which adds the `published=1` condition. |
| **&showDeleted** | `0` in most snippets | Include deleted resources. Snippet properties usually set `0`, which adds the `deleted=0` condition. |
| **&hideContainers**        | `0`                                             | Do not output containers (resources with isfolder = 1) |
| **&hideUnsearchable** | `1` in pdoSitemap | Exclude resources hidden from search. On in the pdoSitemap properties by default; for other snippets the condition is added only with an explicit `&hideUnsearchable=1`. |
| **&disableMS3** | `0` | Skip MiniShop3 extra categories (`msCategoryMember`) when resolving **&parents**. **pdoTools 3.1.0+ (MODX 3)**; replaces removed miniShop2 / `&disableMS2`. Works only with MiniShop3 installed. |
| **&select** | | Comma-separated list of fields to select, or JSON e.g. `{"modResource":"id,pagetitle,content"}` |
| **&leftJoin**, **&rightJoin**, **&innerJoin** | | Analog of SQL left/right/inner join |
| **&joinSequence** | `innerJoin,leftJoin,rightJoin` | Order of joining tables, comma-separated |
| **&sortby** | Depends on snippet; empty in the Fetch class | Any resource field to sort by, including TV if in **&includeTVs**. Multiple fields: a JSON array of fields (direction from **&sortdir**) or a JSON object, e.g. `{"field":"ASC"}`. An unknown field falls sorting back to the primary key with a log entry. Use `RAND()` for random order (verify xPDO accepts it on a live site) |
| **&sortdir** | Depends on snippet | Sort direction: ascending or descending |
| **&groupby** | | Field to group results by |
| **&having** | | Condition to filter grouped rows (used with **&groupby**) |
| **&limit** | Depends on snippet; `10` in the Fetch class | Maximum number of results. Can be 0 |
| **&offset** | `0` | Number of results to skip from the start |
| **&first** | `1` | Number of the first output iteration (`[[+idx]]`). If **&idx** is set, the start number comes from it; **&offset** is added on top. `tplFirst` and `tplLast` fire on the first and last rendered row |
| **&last** | Auto (`count + offset`) | Index of last output iteration |
| **&loadModels** | | Comma-separated list of components whose models to load for the query, e.g. `ms2gallery,msearch2` |
| **&tvFilters** | | TV filters with AND and OR delimiters. Conditions are grouped by the OR delimiter from **&tvFiltersOrDelimiter**; within a group use **&tvFiltersAndDelimiter**. The value is searched in a specific TV (`myTV==value`). A value without an operator is searched in any TV from **&includeTVs** (in 2.x — in any TV of the resource): in 3.x such a part is skipped with a log entry when **&includeTVs** is not set. `==` uses `LIKE` (% is a wildcard); comparison operators are also available (`!=`, `<>`, `<`, `<=`, `>`, `>=`, `===`, `!==`, `<=>`). Search is on values stored in the DB, not TV default values. |
| **&tvFiltersAndDelimiter** | `,` | Delimiter for AND conditions in **&tvFilters** |
| **&tvFiltersOrDelimiter** | `\|\|` | Delimiter for OR conditions in **&tvFilters** |
| **&sortbyTV** | | Extra field to sort by; can also be set in **&sortby** |
| **&sortdirTV** | | Sort direction for the field in **&sortbyTV**; can be in **&sortby** |
| **&sortbyTVType** | | Type for TV sort: **string**, **integer**, **decimal**, **datetime**. If empty, TV is sorted by its type |
| **&checkPermissions** | | Which permissions to check for the user when outputting objects. The result depends on the site ACL and user groups. |
| **&disableConditions** | | Disable conditions specific to modResource |

## Template parameters

| Name | Description |
| --- | --- |
| **&tpl** | Chunk name for a resource row. If not set, the row is output as a `<pre>` with an escaped dump of the resource fields |
| **&tplFirst** | Chunk for the first resource in the result |
| **&tplLast** | Chunk for the last resource |
| **&tplOdd** | Chunk for every even-position resource (name "odd" but applies to even) |
| **&tpl_N** | Chunk for the N-th resource, e.g. `` &tpl_4=`tpl4th` `` for the 4th |
| **&tpl_nN** | Chunk for every N-th resource, e.g. `` &tpl_n4=`tplEvery4th` `` for every 4th |
| **&tplCondition** | Resource field whose value is used to choose chunk via **&conditionalTpls** |
| **&tplOperator** | Optional operator for comparing **&tplCondition** with values in **&conditionalTpls** |
| **&conditionalTpls** | JSON object: keys = values to compare with **&tplCondition**, values = chunk names. For operators like *isempty* use an array without keys |
| **&outputSeparator** | Optional string to separate results |

An example with a field condition: the chunk for folders vs pages is chosen by comparing `&tplCondition` with **&tplOperator**:

::: code-group

```modx
[[!pdoResources?
  &tplCondition=`isfolder`
  &tplOperator=`==`
  &conditionalTpls=`{"1":"tpl.folder","0":"tpl.page"}`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'tplCondition' => 'isfolder',
  'tplOperator' => '==',
  'conditionalTpls' => '{"1":"tpl.folder","0":"tpl.page"}',
]}
```

:::

## Output parameters

| Name | Default | Description |
| --- | --- | --- |
| **&return** | `chunks` | Output mode. See below |
| **&fastMode** | `0` | Fast chunk processing: all unprocessed tags (conditions, snippets, etc.) are stripped |
| **&nestedChunkPrefix** | `pdotools_` | Prefix for "fast placeholders" when using **&fastMode**. Works in **pdoTools 2.x (MODX 2)** and **3.2.0+ (MODX 3)**. An empty prefix disables comment extraction |
| **&idx** | | Starting index for output iteration |
| **&totalVar** | `total` | Placeholder name for the total result count. Works with `&setTotal` on: in a standalone pdoResources/pdoArchive call in 2.x it is enabled automatically unless `&setTotal=0` is set explicitly. pdoPage uses `page.total`, pdoCrumbs `pdocrumbs.total`, pdoNeighbors `pdoneighbors.total` |
| **&includeContent** | `0` for most snippets | Include the **content** field in the result. With `0` the field is still selected to compute `[[+link]]` for weblinks, then removed from the row. On by default in pdoMenu, pdoCrumbs, and pdoNeighbors in 3.x; off in pdoArchive in both lines, so its rows have no `content` without `&includeContent=1`. |
| **&includeTVs** | | Comma-separated list of TV names to select, e.g. `action,time` gives placeholders `[[+tv.action]]`, `[[+tv.time]]` |
| **&includeTVList** | | Deprecated alias of **&includeTVs**: values are merged with it. Current versions log a deprecation warning |
| **&prepareTVs** | Depends on snippet | TVs (with media sources) to prepare with full paths. `1` = all from **&includeTVs**. Not applied without `&includeTVs`; the result depends on TV types and media sources on the site. |
| **&processTVs** | | TVs to process and output per manager settings. `1` = all from **&includeTVs**. Slows output |
| **&tvPrefix** | `tv.` in pdoResources, pdoCrumbs, pdoNeighbors and pdoArchive; empty in other snippets | Prefix for TV placeholders |
| **&prepareSnippet** | | Snippet that receives data before output to chunk and can change or add to it. Empty by default: data goes to the chunk unprocessed |
| **&decodeJSON** | `1` | Parse JSON fields instead of outputting as string |
| **&scheme** | | URL scheme for `modX::makeUrl()`; see [docs](https://docs.modx.com/current/en/extending-modx/modx-class/reference/modx.makeurl). When empty, the `link_tag_scheme` system setting is used. Special value `uri` uses resource uri without calling the function |
| **&useWeblinkUrl** | | Generate URL according to resource class |
| **&toSeparatePlaceholders** | | If set, all results are put in separate placeholders named by this value + row index from 0, e.g. `myPl` → `[[+myPl0]]`, `[[+myPl1]]` |
| **&additionalPlaceholders** | | Set extra placeholders |
| **&cacheKey** | The *cache_resource_key* system setting value for resources (default `resource`); namespace `default` in 2.x and `pdotools` in 3.x when a key is set or there is no resource | Cache key: sets the key inside the namespace, not the namespace itself. The deprecated `&cache_key` alias wins over `&cacheKey` and logs a warning |
| **&cache_handler** | xPDOFileCache or setting | Cache handler |
| **&cacheTime** | 0 or setting | Cache TTL in seconds |
| **&showLog** | `0` | Snippet timing log. Requires `mgr` auth. In 3.x the log is a placeholder, not HTML. See below. |

## showLog parameter {#showlog}

**&showLog**=`1` writes a step log: timing, SQL, memory. Only a user authenticated in `mgr` can read it.

### pdoTools 3.x

In 2.x the snippet appended the log to the end of its HTML (`<pre class="pdoResourcesLog">…</pre>`).

From 3.0.0-beta, the log goes to a placeholder instead of the snippet return value (changelog: *snippet logs are stored now in the corresponding placeholder*). After upgrading to 3.x, print the placeholder yourself. Otherwise, nothing shows on the page.

| Snippet | Placeholder |
| --- | --- |
| pdoResources | `pdoResourcesLog` |
| pdoPage | `pdoPageLog` |
| pdoMenu | `pdoMenuLog` |
| pdoCrumbs | `pdoCrumbsLog` |
| pdoUsers | `pdoUsersLog` |
| pdoArchive | `pdoArchiveLog` |
| pdoSitemap | `pdoSitemapLog` |
| pdoCalendar | `pdoCalendarLog` |
| pdoRelated | `pdoRelatedLog` |
| pdoSeo | `pdoSeoLog` |

pdoNeighbors in the current 3.x code still appends the log to HTML, like 2.x.

`pdoFetch::getCollection()` and `getArray()` always write timing to `pdoTools.log` (note the dot), without `&showLog`. Exception: a rejected query in 3.1.1 — `getCollection()` returns an empty array before the log placeholder is set. See [pdoFetch](/en/components/pdotools/classes/pdofetch).

### Example

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &limit=`5`
  &tpl=`@INLINE <li>[[+pagetitle]]</li>`
  &showLog=`1`
]]

<pre>[[+pdoResourcesLog]]</pre>
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'limit' => 5,
  'tpl' => '@INLINE <li>{$pagetitle}</li>',
  'showLog' => 1,
]}

<pre>{$_modx->getPlaceholder('pdoResourcesLog')}</pre>
```

:::

After `pdoPage`, print `[[+pdoPageLog]]`.

The log placeholder content looks roughly like this (an example from the pdoFetch log):

```text
0.0000799: pdoTools loaded
0.0000319: xPDO query object created
0.0005212: leftJoined modUserProfile as Profile
0.0001311: Added selection of modUser: `id`, `username`, `password`, `cachepwd`, `class_key`, `active`, `remote_key`, `remote_data`, `hash_class`, `salt`, `primary_group`, `session_stale`, `sudo`
```

## Chunk call types

Chunks can use one of these prefixes:

**@INLINE** or **@CODE**. The template is the code after this prefix.

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <li>[[+pagetitle]]</li>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@INLINE <li>{$pagetitle}</li>',
]}
```

:::

Do not use snippets, other chunks, or output filters in the usual MODX tags inside INLINE chunks. The parser processes them **first**, so the snippet receives the wrong content.

::: v-pre
Use `{{+}}` instead of `[[+]]` in INLINE chunks. MODX leaves these tags as-is. pdoTools converts them during processing. You can still use MODX tags when the chunk needs already-processed content. For example:
:::

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tplFirst=`@INLINE Current page: [[*pagetitle]]`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle]]<p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tplFirst' => '@INLINE Current page: {$_modx->resource.pagetitle}',
  'tpl' => '@INLINE <p>{$id} - {$pagetitle}<p>',
]}
```

:::

**@FILE**. Use file contents instead of a chunk from the database. Path is from system setting **pdotools_elements_path**; the per-call `elementsPath` parameter sets a different directory for that call. See [File elements](/en/components/pdotools/file-elements) for the `@FILE` binding and the `file:`/`template:` sources. File extensions come from the `pdotools_file_chunk_extensions` setting (default `.tpl`/`.html`; the list may differ on a specific site).

::: code-group

```modx
[[!pdoResources?
  &tpl=`@FILE fileBasedRow.tpl`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'tpl' => '@FILE fileBasedRow.tpl',
]}
```

:::

**@TEMPLATE**. Template id or name. If empty, each resource uses its own template.

::: code-group

```modx
[[!pdoResources?
  &tpl=`@TEMPLATE 10`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'tpl' => '@TEMPLATE 10',
]}
```

:::

**@CHUNK**. Same as specifying a chunk name; kept for compatibility with third-party snippets.

::: code-group

```modx
[[!pdoResources?
  &tpl=`@CHUNK tpl.Resource.row`
]]

[[!pdoResources?
  &tpl=`tpl.Resource.row`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'tpl' => '@CHUNK tpl.Resource.row',
]}

{'!pdoResources' | snippet : [
  'tpl' => 'tpl.Resource.row',
]}
```

:::

More in the [pdoParser section](/en/components/pdotools/parser).

## Return values

pdoTools returns data in different forms via **&return**. Snippets use this mainly for their own needs. You can also set **&return** in **pdoResources**:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &return=`json`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'return' => 'json',
]}
```

:::

- **chunks**: formatted chunks (default).
- **sql**: prepared raw SQL for debugging. The query is not executed. Only the SQL is printed.
- **data**: array of data. Due to MODX snippet behavior, use this only when calling `pdoFetch::run()` directly from your own snippet. Otherwise, you get the string "Array".
- **ids**: comma-separated ids of the selected objects for use as input to other snippets (user ids for pdoUsers). **&returnIds** uses this mode.
- **json**: JSON string of the data array.
- **serialize**: serialized string of the data array. Sometimes causes memory issues for unclear reasons. Use **json** instead.
- **tpl**: deprecated synonym of `chunks` (current versions log a warning). No separate mode: the chunk branch handles it.

::: warning
The `sql`, `ids`, `json`, and `serialize` values are supported only by **pdoResources** (pdoPage with pdoResources) and **pdoUsers**.

The `data` value is additionally supported by **pdoMenu**, **pdoCrumbs**, **pdoNeighbors**, and **pdoSitemap**. **pdoArchive** always returns `data`.

Other snippets mostly support only **chunks**.
:::
