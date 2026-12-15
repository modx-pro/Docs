---
title: Snippet pdoCrumbs
description: 'Snippet for building breadcrumb navigation.'
---

# pdoCrumbs

Snippet for building breadcrumb navigation.

Replaces [BreadCrumb](https://docs.modx.com/current/en/extras/breadcrumb). Works with documents from any context and accepts resource selection conditions.

## Parameters

Accepts all [pdoTools](/en/components/pdotools/general-properties) parameters and its own parameters:

| Parameter             | Default | Description                                                                                                                                                 |
|----------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&showLog**         | `0`          | In 3.x the log goes to placeholder `[[+pdoCrumbsLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoCrumbsLog">`). Requires an mgr session. [Details](/en/components/pdotools/general-properties#showlog). |
| **&from**            | `0`          | Resource id from which to build breadcrumbs. Usually the site root, i.e. «0».                                                                    |
| **&to**              |              | Resource id for which breadcrumbs are built. Default is current page id.                                                                   |
| **&parents**         |              | Explicit parent chain, comma-separated — unlike the general parameters this is not a parent filter. The string is parsed as-is in both lines (order is not reversed, unlike **&customParents**). Without it, the chain is built by `getParentIds()` for **&to**. |
| **&limit**           | `10`         | Depth of the parent chain in `getParentIds()`. `0` and empty normalize to a depth of `10`. In 3.x the limit is not forwarded to the query; in 2.x a passed `&limit` additionally limits result rows. |
| **&exclude**         |              | List of resource IDs to exclude from selection.                                                                                                  |
| **&toPlaceholder**   |              | If set, the snippet stores all data in a placeholder with this name instead of outputting.                                                          |
| **&outputSeparator** | `\n`         | Separator between crumbs                                                                                                                               |
| **&tpl**             |              | Chunk name for a resource row. By default the @INLINE chunk from the template table below is used; an explicitly empty value wraps fields in `<pre>`.                                                |
| **&tplCurrent**      |              | Chunk for formatting current document in navigation.                                                                                                          |
| **&tplMax**          |              | Prefix chunk added to the results only when the chain is longer than **&limit** (at the end for `rtl`).                                                                           |
| **&tplHome**         |              | Chunk for formatting link to home page.                                                                                                              |
| **&tplWrapper**      |              | Wrapper chunk for all results. The `[[+output]]` placeholder is available; `[[+crumbs]]` is a deprecated alias of the same value (3.x logs a warning). Does not work with **&toSeparatePlaceholders**. |
| **&wrapIfEmpty**     |              | Outputs the **&tplWrapper** chunk even when there are no results.                                                                                  |
| **&showCurrent**     | `1`          | Output current document in navigation.                                                                                                                   |
| **&showHome**        | `0`          | Output link to home at start of navigation.                                                                                                           |
| **&customParents**   |              | Explicit parent list (comma-separated ids) instead of the current resource parent chain. The order in the list is reversed.                                       |
| **&showAtHome**      | `1`          | Show breadcrumbs on the site home page.                                                                                                     |
| **&hideSingle**      | `0`          | Don't output result if it is the only one.                                                                                                        |
| **&direction**       | `ltr`        | Navigation direction: left to right (`ltr`) or right to left (`rtl`), e.g. for Arabic.                                                        |

## Row placeholders {#row-placeholders}

::: tip 3.1.0+ · MODX 3
Each crumb row gets these flags as `0` / `1`. Existing **&tpl** / **&tplCurrent** / **&tplHome** chunks still apply.
:::

| Placeholder | Meaning |
| --- | --- |
| `isFirst` | First crumb in the list |
| `isLast` | Last crumb in the list |
| `isActive` | Crumb resource is the current page |
| `isHome` | Crumb resource is the site start |

### Templates

| Template          | Default                                              |
|-----------------|-----------------------------------------------------------|
| **&tpl**        | `@INLINE <li class="breadcrumb-item"><a href="[[+link]]">[[+menutitle]]</a></li>` |
| **&tplCurrent** | `@INLINE <li class="breadcrumb-item active">[[+menutitle]]</li>`          |
| **&tplMax**     | `@INLINE <li class="breadcrumb-item disabled">&nbsp;...&nbsp;</li>`       |
| **&tplHome**    |                                                           |
| **&tplWrapper** | `@INLINE <ol class="breadcrumb">[[+output]]</ol>`         |

## BreadCrumb compatible aliases

The snippet reads legacy BreadCrumb parameters as aliases of its own: `maxCrumbs`, `containerTpl`, `currentCrumbTpl`, `linkCrumbTpl`, `maxCrumbTpl`, `showBreadCrumbsAtHome`, `showHomeCrumb`, `showCurrentCrumb`, `showUnPub`, `showContainer`, and `siteStart`. BreadCrumb calls using these parameters keep working after renaming the snippet to `pdoCrumbs`. The `maxCrumbs` alias wins over an explicitly passed `&limit` and additionally bounds explicit parent chains; 3.x logs a deprecation warning.

## Examples

Generate breadcrumbs for current page:

::: code-group

```fenom
{'pdoCrumbs' | snippet}
```

```modx
[[pdoCrumbs]]
```

:::

Generate with an item limit:

::: code-group

```fenom
{'pdoCrumbs' | snippet : [
  'limit' => 2,
]}
```

```modx
[[pdoCrumbs?
  &limit=`2`
]]
```

:::

Called from pdoResources, in a chunk like this:

::: code-group

```fenom
<h3>{$pagetitle}</h3>
<p>{$introtext}</p>
{'pdoCrumbs' | snippet : [
  'to' => $id,
  'showCurrent' => 0,
]}
```

```modx
<h3>[[+pagetitle]]</h3>
<p>[[+introtext]]</p>
[[pdoCrumbs?
  &to=`[[+id]]`
  &showCurrent=`0`
]]
```

:::

Generate [Schema.org](http://Schema.org) microdata in JSON-LD format

JSON validity depends on field values (`{$link}`, `{$menutitle}` in Fenom and `[[+link]]`, `[[+menutitle]]` in MODX), verify it on your data.

::: code-group

```fenom
{'!pdoCrumbs' | snippet: [
  'showHome' => 1,
  'tplWrapper' => '@INLINE
    <script type="application/ld+json">
      {
        "@context": "http://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [ {$output} ]
      }
    </script>
  ',
  'tplHome' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    },
  ',
  'tplCurrent' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    }
  ',
  'tpl' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    },
  ',
]}
```

```modx
[[!pdoCrumbs?
  &showHome=`1`
  &tplWrapper=`@INLINE
    <script type="application/ld+json">
      {
        "@context": "http://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [ [[+output]] ]
      }
    </script>
  `
  &tplHome=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    },
  `
  &tplCurrent=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    }
  `
  &tpl=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    },
  `
]]
```

:::

## Demo

[Breadcrumb generation in search results](https://modx.pro/search?query=pdotools) (mSearch2):

![Demo](/components/pdotools/screenshots/pdocrumbs-demo.jpg)
