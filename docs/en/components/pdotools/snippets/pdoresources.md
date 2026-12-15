---
title: Snippet pdoResources
description: 'Snippet for listing resources. Replaces getResources.'
---

# pdoResources

Snippet for listing resources. Replaces getResources.

Sorts TV parameters, joins tables during selection, and includes or excludes categories from different contexts.

## Parameters

Common selection parameters also include `&sortbyTV`, `&sortbyTVType`, `&sortdirTV` and `&scheme`: see [general parameters](/en/components/pdotools/general-properties).

### Resource selection parameters

| Name | Default | Description |
| --- | --- | --- |
| **&parents** | Current resource | Comma-separated parent IDs for the query. Use `0` for no limit. Prefix with minus to exclude that parent and its children. |
| **&depth** | `10` | Depth of child resources from the parent. |
| **&resources** | | Comma-separated resource IDs to output. Prefix with minus to exclude a resource. |
| **&context** | | Limit selection by resource context. |
| **&where** | | JSON-encoded array of extra query conditions. |
| **&showHidden** | `1` | Include resources hidden from menu. |
| **&showUnpublished** | `0` | Include unpublished resources. |
| **&showDeleted** | `0` | Include deleted resources. |
| **&hideContainers** | `0` | Do not output containers (resources with isfolder = 1). |
| **&select** | | Comma-separated list of fields to select, or JSON e.g. `{"modResource":"id,pagetitle,content"}`. When empty, all class fields except `content` (until `&includeContent=1` or `&useWeblinkUrl=1` are set). Sensitive user-class fields are excluded in both lines: in 3.x an explicit request for such a column rejects the whole query, in 2.14.1 the expression is removed from `select`. |
| **&sortby** | `publishedon` | Any resource field to sort by, including TV if in **&includeTVs**. Multiple fields: a JSON array (direction from **&sortdir**) or a JSON object, e.g. `{"tvname":"ASC", "pagetitle":"DESC"}`. Use `RAND()` for random order. |
| **&sortdir** | `DESC` | Sort direction: ascending or descending. |
| **&setTotal** | `0` | Enable counting the total into the **&totalVar** placeholder. Off by default in 3.x. In a standalone call in 2.x it is enabled automatically unless `&setTotal=0` is set explicitly. Snippet **pdoPage** always enables it. |
| **&limit** | `10` | Maximum number of results. Can be 0. |
| **&offset** | `0` | Number of results to skip from the start. Use together with an explicit **&limit**. |
| **&first** | `offset + 1` | Index of first output iteration. If **&idx** is set, the start number comes from it; **&offset** is added on top. At `&offset=0` without **&idx** this is `1`. |
| **&last** | Auto (`count + offset`) | Index of last output iteration. |
| **&loadModels** | | Comma-separated list of components whose models to load for the query, e.g. `ms2gallery,msearch2`. |
| **&tvFilters** | | TV filters with AND and OR. OR delimiter is in **&tvFiltersOrDelimiter**; conditions are grouped by OR first. Within a group use **&tvFiltersAndDelimiter**. The value is searched in a specific TV (`myTV==value`). A value without an operator is searched in any TV from **&includeTVs** (in 2.x — in any TV of the resource): in 3.x such a part is skipped with a log entry when **&includeTVs** is not set. Example: `filter2==one,filter1==bar%\|\|filter1==foo`. `==` uses `LIKE` (% is a wildcard); comparison operators are also available: `!=`, `<>`, `<`, `<=`, `>`, `>=`, `===`, `!==`, `<=>`. Search is on values stored in DB, not TV default values. |
| **&tvFiltersAndDelimiter** | `,` | Delimiter for AND conditions in **&tvFilters**. |
| **&tvFiltersOrDelimiter** | `\|\|` | Delimiter for OR conditions in **&tvFilters**. |

### Template parameters

| Name | Description |
| --- | --- |
| **&returnIds** | Set to "1" to return a string of resource ids instead of formatted output. All template parameters are ignored. |
| **&tpl** | Chunk name for a resource row. If not set, the row is printed as a field dump in `<pre>`. |
| **&tplFirst** | Chunk for the first resource in the result. |
| **&tplLast** | Chunk for the last resource in the result. |
| **&tplOdd** | Chunk for every even-position resource (name "odd" but applies to even). |
| **&tplWrapper** | Wrapper chunk for all results. Inside, placeholder `[[+output]]` and extra call parameters not in the snippet properties are available. Does not work with **&toSeparatePlaceholders**. |
| **&wrapIfEmpty** | Output the **&tplWrapper** chunk even when there are no results. |
| **&tplCondition** | Resource field whose value is used to choose chunk via **&conditionalTpls**. |
| **&tplOperator** | Optional operator for comparing **&tplCondition** with values in **&conditionalTpls**. |
| **&conditionalTpls** | JSON object: keys = values to compare with **&tplCondition**, values = chunk names. For operators like *isempty* use an array without keys. |
| **&outputSeparator** | Optional string to separate results. |

### Output parameters

| Name | Default | Description |
| --- | --- | --- |
| **&fastMode** | `0` | Fast chunk processing: all unprocessed tags (conditions, snippets, etc.) are stripped. |
| **&idx** | | Starting index for output iteration. |
| **&totalVar** | `total` | Placeholder name for total result count. Works with **&setTotal** on (in a standalone call in 2.x it is on by default unless `&setTotal=0` is set explicitly). |
| **&includeContent** | `0` | Include **content** field in selection. |
| **&includeTVs** | | Comma-separated list of TV names to select, e.g. `action,time` gives placeholders `[[+tv.action]]`, `[[+tv.time]]`. |
| **&prepareTVs** | `1` (all from &includeTVs) | TVs to prepare (e.g. media sources with full paths). |
| **&processTVs** | | TVs to process and output per manager settings. `1` = all from **&includeTVs**. Slows output. |
| **&tvPrefix** | `tv.` | Prefix for TV placeholders. |
| **&useWeblinkUrl** | | Generate URL according to resource class; adds placeholder `[[+link]]`. |
| **&toPlaceholder** | | If set, all output is saved to a placeholder with this name instead of being printed. |
| **&toSeparatePlaceholders** | | If set, each result is put in a separate placeholder named by this value + row index from 0, e.g. `myPl` → `[[+myPl0]]`, `[[+myPl1]]`. |
| **&showLog** | `0` | In 3.x the log goes to placeholder `[[+pdoResourcesLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoResourcesLog">`). Requires an mgr session. [Details](/en/components/pdotools/general-properties#showlog). |

## Examples

Child resources of document with id 1:

::: code-group

```fenom
{'pdoResources' | snippet : [
  'parents' => 1,
  'depth' => 0,
  'tpl' => 'ListRowTpl'
]}
```

```modx
[[pdoResources?
  &parents=`1`
  &depth=`0`
  &tpl=`ListRowTpl`
]]
```

:::

With an extra field **image**:

::: code-group

```fenom
{'pdoResources' | snippet : [
  'parents' => 1,
  'depth' => 0,
  'tpl' => 'ListRowTpl',
  'includeTVs' => 'image',
]}
```

```modx
[[pdoResources?
  &parents=`1`
  &depth=`0`
  &tpl=`ListRowTpl`
  &includeTVs=`image`
]]
```

:::

To output resources in the same order as in **&resources**:

::: code-group

```fenom
{'pdoResources' | snippet : [
  'parents' => 0,
  'resources' => '213,34,58,290',
  'sortby' => '',
  'sortdir' => 'ASC',
  'tpl' => 'ListRowTpl',
  'includeTVs' => 'image',
]}
```

```modx
[[pdoResources?
  &parents=`0`
  &resources=`213,34,58,290`
  &sortby=``
  &sortdir=`ASC`
  &tpl=`ListRowTpl`
  &includeTVs=`image`
]]
```

:::

In chunk **ListRowTpl** the image field is available as `[[+tv.image]]`.

## Additional info

A common mistake when migrating chunks from [getResources](https://docs.modx.com/current/en/extras/getresources): formatting dates with the **strtotime** modifier.

Resource dates are stored as timestamps. pdoTools queries the database directly without creating resource objects: the chunk receives a timestamp that needs no extra processing. Apply the **date** modifier directly:

::: code-group

```modx
[[+publishedon:date=`%d.%m.%Y`]]
or
[[+createdon:date=`%Y-%m-%d`]]
```

```fenom
{$publishedon | date_format:"%d.%m.%Y"}
or
{$createdon | date_format:"%Y-%m-%d"}
```

:::

## See also

- [General properties](/en/components/pdotools/general-properties)
- [Parser](/en/components/pdotools/parser) — Fenom, chunk caching, and the `{cache}` block.
- [MODX 2 and MODX 3: differences](/en/components/pdotools/differences)
