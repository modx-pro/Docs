---
title: Snippet pdoSeo
description: 'The snippet composes page metadata from resource fields and TVs: title, description, image, canonical, robots, Open Graph and Twitter Card values, dates, and JSON-LD.'
---

# pdoSeo <Badge type="tip" text="MODX 3 · 3.2.0+" />

The snippet composes page metadata from resource fields and TVs: title, description, image, canonical, robots, Open Graph and Twitter Card values, dates, and JSON-LD. It only composes values and puts them into global placeholders; a ready `<head>` block is rendered only with **&tplHead** set. The snippet reads page and search parameters from `$_GET`, so call it uncached (`[[!pdoSeo]]`) or place it on an uncacheable resource.

## Placeholders

| Placeholder | Meaning |
|---|---|
| `seoTitle` | Page title, HTML-escaped (`htmlspecialchars`). |
| `seoDescription` | Page description, truncated by words to **&descriptionMaxLength**. Escaped. |
| `seoImage` | Absolute image URL. |
| `seoCanonical` | Page URL with `?page=N` when **&canonical** is on and the URL carries a page number above 1. |
| `seoRobots` | Robots directive: `index,follow` or `noindex,follow`. |
| `seoUrl` | Absolute resource URL without the page parameter. |
| `seoType` | The `og:type` value from **&ogType**. |
| `seoLocale` | `og:locale` like `ru_RU`, when the culture could be determined. |
| `seoSiteName` | The `site_name` system setting. |
| `seoTwitterSite` | The **&twitterSite** value. |
| `seoTwitterCard` | The **&twitterCard** value. |
| `seoPublishedTime` / `seoModifiedTime` | `publishedon` and `editedon` dates in ISO 8601. Empty for zero dates. |
| `jsonLd` | JSON-LD string: an `@graph` with `WebPage` and a `BreadcrumbList` over the parent chain. |

When the resource is not found, the snippet sets these placeholders empty and returns an empty string.

## Parameters

| Parameter | Default | Description |
|---|---|---|
| **&id** | `0` | Resource to collect metadata for. `0` or empty — the current resource. |
| **&usePdoTitle** | `1` | Delegate the title to the `!pdoTitle` snippet with its pagination/search segments. Turn off to build the title from **&titleTpl**. |
| **&titleField** | `longtitle` | Resource field for the title (also for the delegated pdoTitle). |
| **&titleTpl** | `@INLINE [[+pagetitle]]` | Title template when `&usePdoTitle=0`. Receives resource fields, `site_name`, and `title` (the **&titleField** value). |
| **&descriptionFields** | `description,introtext` | Chain of fields/TVs for the description, comma-separated: the first non-empty value wins. |
| **&descriptionTpl** | | Description template (resource fields and `site_name`). Empty — the chain value as-is. |
| **&descriptionMaxLength** | `160` | Maximum description length in characters, truncated by words with an ellipsis. `0` disables truncation. |
| **&stripTags** | `1` | Strip tags and collapse whitespace in the description (and in the title with `&usePdoTitle=0`). |
| **&imageField** | `og_image` | Resource field/TV with the image for Open Graph and Twitter. |
| **&imageDefault** | | Fallback image address when the field is empty. |
| **&canonical** | `1` | Set the canonical URL placeholder, honoring the page number from the URL. |
| **&pageVarKey** | `page` | URL page parameter name. |
| **&noindexPagination** | `1` | Pages beyond the first get `noindex,follow`. |
| **&noindexSearch** | `1` | Requests with a non-empty **&queryKey** parameter get `noindex,follow`. |
| **&queryKey** | `query` | URL search parameter name (for robots and the delegated pdoTitle). |
| **&robotsIndex** | `1` | Base directive for ordinary pages: on — `index,follow`, off — `noindex,follow`. |
| **&ogType** | `website` | The `og:type` value. |
| **&twitterCard** | `summary_large_image` | The `twitter:card` value. |
| **&twitterSite** | | The `twitter:site` value (`seoTwitterSite` placeholder). |
| **&jsonLd** | `1` | Build the JSON-LD placeholder. |
| **&tplJsonLd** | | Custom JSON-LD template. Receives the snippet placeholders, with `seoTitle`/`seoDescription` unescaped there. |
| **&tplHead** | | Ready `<head>` block template: when set, the snippet returns the rendered block instead of an empty string. |
| **&toPlaceholder** | | Store the rendered **&tplHead** in this placeholder instead of outputting it. |
| **&showLog** | `0` | Timing log into the `pdoSeoLog` placeholder. Requires a manager session. |
| **&fastMode** | `0` | Fast template processing mode. |

## How values are composed

The image is made an absolute URL: an address with a scheme stays as is, a `//` address gets the site scheme, a `/` path gets the site scheme and host, and a relative path gets `site_url`. With delegation the title comes from `!pdoTitle` with `id`, `titleField`, `pageVarKey`, and `queryVarKey` taken from **&queryKey**, then escaped.

`seoLocale` is resolved from the resource culture, then the context, then the `culture` system setting, and normalized to `language_REGION` (a script subtag is dropped).

Default JSON-LD: a `WebPage` object (`name`, `description`, `url` — canonical or `seoUrl`, plus `inLanguage`, `datePublished`, `dateModified` when present) and a `BreadcrumbList` over the parent chain (at most 10 levels) together with the resource itself. A custom **&tplJsonLd** receives the same placeholders, but with unescaped title and description.

## Examples

Placeholders only, the `<head>` block assembled in the template manually:

::: code-group

```modx
[[!pdoSeo]]
<title>[[+seoTitle]]</title>
<meta name="description" content="[[+seoDescription]]">
<link rel="canonical" href="[[+seoCanonical]]">
<meta name="robots" content="[[+seoRobots]]">
```

```fenom
{'!pdoSeo' | snippet}
<title>{$seoTitle}</title>
<meta name="description" content="{$seoDescription}">
<link rel="canonical" href="{$seoCanonical}">
<meta name="robots" content="{$seoRobots}">
```

:::

A ready block from **&tplHead** with JSON-LD:

::: code-group

```modx
[[!pdoSeo?
  &tplHead=`@INLINE <title>[[+seoTitle]]</title><meta property="og:image" content="[[+seoImage]]"><script type="application/ld+json">[[+jsonLd]]</script>`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'tplHead' => '@INLINE <title>{$seoTitle}</title><meta property="og:image" content="{$seoImage}"><script type="application/ld+json">{$jsonLd}</script>',
]}
```

:::

A custom title without pdoTitle:

::: code-group

```modx
[[!pdoSeo?
  &usePdoTitle=`0`
  &titleTpl=`@INLINE [[+longtitle]] — [[+site_name]]`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'usePdoTitle' => 0,
  'titleTpl' => '@INLINE {$longtitle} — {$site_name}',
]}
```

:::

A custom JSON-LD template:

::: code-group

```modx
[[!pdoSeo?
  &tplJsonLd=`@INLINE {"@context":"https://schema.org","@type":"WebPage","name":"[[+seoTitle]]","url":"[[+seoUrl]]"}`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'tplJsonLd' => '@INLINE {"@context":"https://schema.org","@type":"WebPage","name":"{$seoTitle}","url":"{$seoUrl}"}',
]}
```

:::
