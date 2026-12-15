---
title: Snippet pdoArchive
description: 'Snippet outputs site document archive grouped by year, month and day.'
---

# pdoArchive

Snippet outputs site document archive grouped by year, month and day.

![](/components/pdotools/screenshots/pdoarchive.png)

## Chunks

- **tpl** - Name chunk for displaying resource. If not set, resource fields will be printed to screen.

```modx
@INLINE <li>[[+date]] <a href="[[+link]]">[[+menutitle]]</a></li>
```

- **tplYear** - Chunk for year output

```modx
@INLINE <h3>[[+year]] <sup>([[+count]])</sup></h3><ul>[[+wrapper]]</ul>
```

- **tplMonth** - Chunk for month output

```modx
@INLINE <li><h4>[[+month_name]] <sup>([[+count]])</sup></h4><ul>[[+wrapper]]</ul></li>
```

- **tplDay** - Chunk for day output

```modx
@INLINE <li><h5>[[+day]] <sup>([[+count]])</sup></h5><ul>[[+wrapper]]</ul></li>
```

- **tplWrapper** - Wrapper chunk for all results. Accepts `[[+output]]` and extra call parameters not in the snippet properties.

Row chunks also receive `[[+idx]]` (the ordinal number within the day) and `[[+month]]` (the month number). An empty `[[+menutitle]]` falls back to `pagetitle`. The `[[+date]]` placeholder is formatted from the same date that builds the archive tree.

*To hide year, month or day output, pass empty strings for those chunks.*

```mermaid
flowchart TD
  W[tplWrapper: wraps all results] --> Y[tplYear: year and document count]
  Y --> M[tplMonth: month and document count]
  M --> D[tplDay: day and document count]
  D --> R[tpl: document row]
```

## Parameters

Snippet **accepts** [general pdoTools parameters](/en/components/pdotools/general-properties).

| Parameter            | Default | Description                                                                                                                                                                                                                                 |
|---------------------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **tplWrapper**      |              | Wrapper chunk for all results. Accepts `[[+output]]` and extra call parameters not in the snippet properties.                                                                                                                                              |
| **wrapIfEmpty**     |              | Enables wrapper chunk output (tplWrapper) even when no results.                                                                                                                                                                     |
| **dateField**       | `createdon`  | Resource field for date: createdon, publishedon or editedon.                                                                                                                                                          |
| **dateFormat**      | `%H:%M`      | Date format for the `[[+date]]` placeholder. In 3.x the date is formatted via `formatDateTime()` (`IntlDateFormatter`, `date()` fallback): `H:i`-style formats work too. In 2.x `formatDate()` is used, without deprecated `strftime()` calls on PHP 8.1+                                                                                                                                                                                                       |
| **showLog**         | `0`          | In 3.x the log goes to placeholder `[[+pdoArchiveLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoArchiveLog">`). Requires an mgr session. [Details](/en/components/pdotools/general-properties#showlog). |
| **sortby**          | `createdon`  | Any resource field for sort, including TV if listed in "includeTVs". JSON for multiple fields. Use "RAND()" for random.                                       |
| **sortbyTV**        |              | Sort by TV param. If not in &includeTVs, it is added automatically.                                                                                                                                           |
| **sortbyTVType**    |              | TV sort type: string, integer, decimal or datetime. If empty, TV is sorted by its type.                                                      |
| **sortdir**         | `DESC`       | Sort direction: descending or ascending.                                                                                                                                                                                     |
| **sortdirTV**       | | TV sort direction: descending or ascending. Empty means as `&sortdir`. |
| **limit**           | `0` | Max number of results. `0` is allowed.                                                                                                                                                                      |
| **offset**          | `0` | Number of results to skip.                                                                                                                                                                                                           |
| **depth**           | `10`         | Depth of child resources from the parent.                                                                                                                                                                                            |
| **outputSeparator** | `\n`         | Optional string to separate results.                                                                                                                                                                                 |
| **toPlaceholder**   |              | If set, the snippet stores all data in a placeholder with this name instead of outputting.                                                                                                                                          |
| **parents**         |              | Comma-separated list of parent IDs for the search. By default, the search is limited to the current parent. Use 0 for no limit. If a parent ID starts with minus, its children are excluded; the parent itself is excluded only with `&includeParents`. |
| **includeContent**  | `0` | Include the `content` field in the result. Off by default: without `&includeContent=1` rows have no `content`, although it is selected to compute `[[+link]]` and then removed. |
| **includeTVs**      |              | List of TVs to include, comma-separated. For example, "action,time" yields the placeholders `[[+tv.action]]` and `[[+tv.time]]` (with the `tv.` prefix pdoArchive uses by default).                                                                                                                 |
| **prepareTVs**      | `1`          | TVs to prepare before output. Default "1" = all TVs from &includeTVs.                                                                            |
| **processTVs**      |              | TVs to process before output. "1" = all from &includeTVs. Empty by default.                                                                 |
| **tvPrefix**        | `tv.`        | Prefix for TV placeholders.                                                                                                                                                                                                               |
| **where**           |              | JSON-encoded array of extra conditions.                                                                                                                                                                         |
| **showUnpublished** |              | Include unpublished resources.                                                                                                                                                                                                     |
| **showDeleted**     |              | Include deleted resources.                                                                                                                                                                                                            |
| **showHidden**      | `1`          | Include resources hidden from menu.                                                                                                                                                                                                      |
| **hideContainers**  |              | Exclude containers (resources with isfolder = 1).                                                                                                                                                                           |
| **context**         |              | Limit results by resource context.                                                                                                                                                                                               |
| **totalVar**        | `total`      | Placeholder name for the total result count. Works with `&setTotal` on (inside pdoPage it is enabled automatically; in a standalone call in 2.x — automatically unless `&setTotal=0` is set explicitly).                                                                                                                                                                           |
| **resources**       |              | Comma-separated list of resource IDs to include. Prefix with minus to exclude from results.                                                                                                       |
| **select**          |              | Comma-separated list of fields to select. JSON array allowed, e.g. {"modResource":"id,pagetitle,content"}.                                                                                                        |
| **scheme**          |              | Link scheme: "uri" for fast uri substitution or param for modX::makeUrl().                                                                                                                     |
| **useWeblinkUrl**   | `1`          | Generate a link based on the resource class. With this parameter off, the `[[+link]]` placeholder is always empty.                                                                                                                                                                                             |

## Examples

Basic call:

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

Via pdoPage:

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

Ticket output example (as in page header image):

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

The example above is illustrative: a `leftJoin` without an `on` condition and the `class_key` value for Ticket depend on the MODX line and the installed Tickets package — verify on a live site.
