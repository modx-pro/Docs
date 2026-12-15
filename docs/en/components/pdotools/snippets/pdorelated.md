---
title: Snippet pdoRelated
description: 'The snippet finds resources that share TV values with the source resource (&id, the current resource by default) and sorts them by match count descending.'
---

# pdoRelated <Badge type="tip" text="MODX 3 · 3.2.0+" />

The snippet finds resources that share TV values with the source resource (**&id**, the current resource by default) and sorts them by match count descending. Ties break with the usual **&sortby**/**&sortdir** sorting. Candidates are first pooled by queries over the source values, then the exact match count is computed in PHP. The source resource itself never appears in the result.

## Parameters

| Parameter | Default | Description |
|---|---|---|
| **&id** | `0` | Source resource. `0` or empty — the current resource. |
| **&tvs** | | TVs to compare, comma-separated. Without **&tvs** and with **&byParent** off the result is empty. |
| **&byParent** | `0` | Count a shared parent as one match. |
| **&minMatches** | `1` | Minimum matches for a candidate to be included. |
| **&limit** | `10` | Number of result rows. |
| **&offset** | `0` | Offset in the match-sorted list. |
| **&poolLimit** | `500` | Maximum candidates fetched before counting/sorting (per pool: by TVs and by parent). `0` means unlimited. |
| **&sameClass** | `1` | Restrict candidates to the source resource class. |
| **&sortby** | `publishedon` | Tiebreak field for equal match counts. |
| **&sortdir** | `DESC` | Tiebreak direction for equal match counts. |
| **&textMode** | `off` | Textual TV comparison: `off` — whole values, `words` — word by word, `stem` — word by word with light RU/EN stemming by token script. |
| **&textMinLength** | `3` | Minimum word length in `words`/`stem` modes. Shorter words are ignored. |
| **&textStopWords** | | Extra stop words, comma-separated, on top of the built-in RU/EN lists. |
| **&tpl** | | Row chunk. The `tplFirst`/`tplOdd` family and conditional templates are not supported. |
| **&tplWrapper** | | Result wrapper; receives `[[+output]]` and call parameters outside the snippet properties. |
| **&wrapIfEmpty** | `0` | Render the wrapper even when there are no results. |
| **&toPlaceholder** | | Store the result in this placeholder instead of outputting it. |
| **&return** | `chunks` | `chunks`, `data` (row array), or `json` (JSON string). `data` and `json` modes honor `&toPlaceholder` and `&toSeparatePlaceholders`. |

Selection parameters **&where**, **&tvFilters**, **&includeTVs**, **&prepareTVs**, **&processTVs**, **&tvPrefix**, **&showUnpublished**, **&showDeleted**, **&showHidden**, **&includeContent**, **&useWeblinkUrl**, **&outputSeparator**, **&toSeparatePlaceholders**, **&showLog**, and **&fastMode** are the common [pdoTools](/en/components/pdotools/general-properties) ones. User **&where** and **&tvFilters** apply on top of the snippet conditions: `tvFilters` is AND-combined with the snippet groups.

## How values are compared

By default values are compared as wholes after normalization: trimmed, case-insensitive for strings, numeric for number TVs (`100` and `100.00` match). Multiselect elements (the `@@` separator) are compared separately. Each shared value counts as one match; with **&byParent** a shared parent adds one more. Unknown TV names are skipped with a log entry.

In `words` and `stem` modes only textual TVs (`textfield`, `textarea`, `richtext`) are compared word by word: each shared word (or its stem) counts as one match. At most 100 longest source tokens per textual TV enter the query pool. An unknown **&textMode** falls back to `off` with a log entry.

## Row placeholders

**&tpl** receives the resource fields (TVs with the **&tvPrefix** prefix) plus:

| Placeholder | Meaning |
|---|---|
| `matches` | Number of matches with the source. |
| `matchedTvs` | Source TVs that produced matches, comma-separated. |
| `idx` | Result position with **&offset** taken into account. |
| `link` | Resource URL. |

## Examples

Related articles by a shared tag:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &limit=`5`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a> ([[+matches]])</li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'limit' => 5,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a> ({$matches})</li>',
]}
```

:::

Related texts by words in the `keywords` TV, across classes:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`keywords`
  &textMode=`words`
  &sameClass=`0`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'keywords',
  'textMode' => 'words',
  'sameClass' => 0,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

Shared parent as a match, minimum two matches:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &byParent=`1`
  &minMatches=`2`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a> ([[+matches]])</li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'byParent' => 1,
  'minMatches' => 2,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a> ({$matches})</li>',
]}
```

:::

Word comparison with light stemming:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`keywords`
  &textMode=`stem`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'keywords',
  'textMode' => 'stem',
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

JSON result into a placeholder:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &return=`json`
  &toPlaceholder=`relatedJson`
]]
[[+relatedJson]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'return' => 'json',
  'toPlaceholder' => 'relatedJson',
]}
{$_modx->getPlaceholder('relatedJson')}
```

:::
