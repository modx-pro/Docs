---
title: Snippet pdoNeighbors
description: 'pdoNeighbors outputs previous and next documents for a given resource.'
---

# pdoNeighbors

pdoNeighbors outputs previous and next documents for a given resource.

It outputs several neighbors in each direction, checks their status (deleted, published), and supports custom sort. By default, neighbors are only children of the same parent as the given document (`up` is the parent itself).

Prev/next documents can be selected by `menuindex`, publish date, or any other resource field.

## Parameters

Accepts all [pdoTools](/en/components/pdotools/general-properties) params (except chunk templates) plus:

| Parameter        | Default           | Description |
|------------------|-------------------|-------------|
| **&id**          | Current document  | Resource ID for neighbor calculation. |
| **&loop**        | Yes               | Fill the empty side cyclically up to **&limit** from the opposite end: the resource itself never becomes its own neighbor, and there are no duplicates. |
| **&limit**       | `1`               | Number of neighboring documents in each direction. `0` means unlimited on both sides; empty uses the default `1`, negatives clamp to `1`. |
| **&tplPrev**     | see below         | Chunk for previous document link. |
| **&tplUp**       | see below         | Chunk for parent document link. |
| **&tplNext**     | see below         | Chunk for next document link. |
| **&tplWrapper**  | see below         | Wrapper chunk. Placeholders: `[[+prev]]`, `[[+up]]`, `[[+next]]`. The log (`&showLog`) is not passed into the wrapper: it is appended after the wrapper, or goes to a separate placeholder with **&toSeparatePlaceholders**. Not used with **&toSeparatePlaceholders**. |
| **&wrapIfEmpty**   |              | Outputs the **&tplWrapper** chunk even when there are no results. |
| **&toPlaceholder** |                  | If set, snippet stores data in placeholder instead of outputting. Also applied together with **&toSeparatePlaceholders**. |
| **&showLog**     | `0`               | Appends the log to HTML (exception in 3.x). Requires mgr session. [Details](/en/components/pdotools/general-properties#showlog). |

Note on `&parents`: the string form is parsed by the snippet — the current resource parent is added to the list forcibly, and its negative value (if present) is removed; `parents` is not passed to the final query.

### Templates

| Template       | Default                                                                           |
|----------------|-----------------------------------------------------------------------------------|
| **&tplPrev**   | `@INLINE <span class="link-prev"><a href="[[+link]]" class="btn btn-light">&larr; [[+menutitle]]</a></span>` |
| **&tplUp**     | `@INLINE <span class="link-up"><a href="[[+link]]" class="btn btn-light">&uarr; [[+menutitle]]</a></span>`   |
| **&tplNext**   | `@INLINE <span class="link-next"><a href="[[+link]]" class="btn btn-light">[[+menutitle]] &rarr;</a></span>` |
| **&tplWrapper**| `@INLINE <div class="neighbors d-flex justify-content-between">[[+prev]][[+up]][[+next]]</div>`                   |

## Examples

By default, neighbors follow the resource tree (`menuindex`):

::: code-group

```modx
[[pdoNeighbors]]
```

```fenom
{'pdoNeighbors' | snippet}
```

:::

By default, neighbors are selected from the current document, but another id can be set:

::: code-group

```modx
[[pdoNeighbors?
  &id=`55`
]]
```

```fenom
{'pdoNeighbors' | snippet : [
  'id' => 55,
]}
```

:::

Links to neighboring news (sorted by publish date):

::: code-group

```modx
[[pdoNeighbors?
  &sortby=`publishedon`
  &sortdir=`asc`
]]
```

```fenom
{'pdoNeighbors' | snippet : [
  'sortby' => 'publishedon',
  'sortdir' => 'asc',
]}
```

:::

Neighboring products with thumbnail. The snippet always works with `modResource`: the `'snippet' => 'msProducts'` key in the example is ignored, and the selection is customized through `leftJoin`, with filters and order set by the common `&where`, `&parents`, `&sortby` and `&sortdir`. The example is illustrative: the `chunks/product/item_prev.tpl` chunk file is not in the package, the `small` preview appears only with MiniShop3 data on a live site, and in Fenom the wrapper uses `{$prev}`, in MODX it uses `[[+prev]]`.

::: code-group

```modx
[[!pdoNeighbors?
  &snippet=`msProducts`
  &sortby=`publishedon`
  &sortdir=`ASC`
  &leftJoin=`{ "thumbs": { "class":"msProductData","alias":"thumbs", "on": "thumbs.id = modResource.id" }}`
  &select=`{ "thumbs":"thumbs.thumb as small" }`
  &tplWrapper=`@INLINE [[+prev]]`
  &tplPrev=`@FILE chunks/product/item_prev.tpl`
]]
```

```fenom
{'!pdoNeighbors' | snippet: [
  'snippet' => 'msProducts',
  'sortby' => 'publishedon',
  'sortdir' => 'ASC',
  'leftJoin' => '{ "thumbs": { "class":"msProductData","alias":"thumbs", "on": "thumbs.id = modResource.id" }}',
  'select' => '{ "thumbs":"thumbs.thumb as small" }',
  'tplWrapper' => '@INLINE {$prev}',
  'tplPrev' => '@FILE chunks/product/item_prev.tpl',
]}
```

:::

![](/components/pdotools/screenshots/pdoneighbors.jpg)
