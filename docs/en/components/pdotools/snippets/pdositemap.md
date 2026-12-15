---
title: Snippet pdoSitemap
description: 'Snippet for generating a sitemap for search engines (sitemap.xml).'
---

# pdoSitemap

Snippet for generating a sitemap for search engines (sitemap.xml). Accepts parameters from [GoogleSitemap](https://docs.modx.com/current/en/extras/googlesitemap) snippet (converts them to its own) and can replace it.

By default, permission checks for document access are disabled. To enable them, use **&checkPermissions** (slows execution):

::: code-group

```modx
[[!pdoSitemap?
  &checkPermissions=`list`
]]
```

```fenom
{'!pdoSitemap' | snippet : [
  'checkPermissions' => 'list',
]}
```

:::

Exclude resources from the map with snippet parameters when possible.

## Parameters

*pdoSitemap* accepts all [pdoTools](/en/components/pdotools/general-properties) parameters and some of its own:

| Parameter           | Default                                    | Description                                                                                                           |
|--------------------|-------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **&sitemapSchema** | `http://www.sitemaps.org/schemas/sitemap/0.9`   | Sitemap schema.                                                                                                 |
| **&forceXML**      | `1`                                             | Force output as XML.                                                                           |
| **&priorityTV**    |                                                 | Extra field that stores [priority](http://www.sitemaps.org/ru/protocol.html#prioritydef) of the document. The snippet adds this field to the TV selection itself; it does not need to be added to **&includeTVs**. |
| **&cacheKey**      |                                                 | Explicit cache key for the snippet result. By default the key is computed automatically (`sitemap/<md5>` from the call properties; in 3.x the `&return` mode is part of the key too). |

The snippet reads obsolete GoogleSiteMap parameters as aliases of its own:

| GoogleSiteMap alias | pdoSitemap parameter |
|---|---|
| `itemTpl` | `tpl` |
| `containerTpl` | `tplWrapper` |
| `allowedtemplates` | `templates` |
| `maxDepth` | `depth` |
| `hideDeleted` | `showDeleted` (value inverted) |
| `published` | `showUnpublished` (value inverted) |
| `searchable` | `hideUnsearchable` (and `showUnsearchable` in 3.x) |
| `googleSchema` | `sitemapSchema` |
| `excludeResources` | `resources` (each id with a minus) |
| `excludeChildrenOf` | `parents` (each id with a minus) |
| `startId` | `parents` (appended to the list) |
| `sortBy` | `sortby` |
| `sortDir` | `sortdir` |
| `priorityTV` | `includeTVs` (value appended to the TV list) |
| `itemSeparator` | `outputSeparator` |

GoogleSiteMap calls using these parameters keep working after renaming the snippet to `pdoSitemap`. The item list is additionally passed into the wrapper (`&tplWrapper`) as the `[[+items]]` placeholder.

The `searchable` alias is written to `hideUnsearchable` (in 3.x also to `showUnsearchable` with inverse polarity) and wins over a directly passed `&hideUnsearchable`.

By default, documents hidden from the menu (`hidemenu=1`) are excluded, except `Ticket` and `Article` class resources. The `&showHidden=`1`` parameter removes this filter. Unsearchable documents are also hidden by default: `&hideUnsearchable` is on in the snippet properties.

### Templates

::: code-group

```modx [&tpl]
@INLINE <url>\n\t
<loc>[[+url]]</loc>\n\t
<lastmod>[[+date]]</lastmod>\n\t
<changefreq>[[+update]]</changefreq>\n\t
<priority>[[+priority]]</priority>\n
</url>
```

```modx [&tplWrapper]
@INLINE <?xml version=\"1.0\" encoding=\"[[++modx_charset]]\"?>\n<urlset xmlns=\"[[+schema]]\">\n[[+output]]\n</urlset>
```

:::

Beginning of a finished sitemap (a synthetic example from the default templates; dates and priorities are illustrative):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
  <loc>https://example.com/news/</loc>
  <lastmod>2026-12-10T12:00:00+00:00</lastmod>
  <changefreq>daily</changefreq>
  <priority>1.0</priority>
</url>
<url>
  <loc>https://example.com/about/</loc>
  <lastmod>2026-01-15T09:30:00+00:00</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.25</priority>
</url>
</urlset>
```

Priority and [update frequency](http://www.sitemaps.org/ru/protocol.html#changefreqdef) for search engines depend on the document last-modified date:

| Time since last update | Priority | Update frequency |
|-------------------------------------------|-----------|--------------------|
| At most 1 day ago (`datediff` ≤ 1)                         | 1.0       | daily              |
| 2–7 days ago          | 0.75      | weekly             |
| 8–30 days ago         | 0.5       | weekly             |
| More than 30 days ago                        | 0.25      | monthly            |

### How to create sitemap.xml

1. Create a new document in the site root. On the ***Document*** tab, choose an empty template, set a title, and set the alias to ***sitemap***. Enable "Published" and "Hide from menu".
2. Go to ***Settings*** and set "Content type" to "XML".
3. Uncheck "Use HTML editor" and save.
4. In the resource content, leave only the pdoSitemap snippet call (see examples below).

## Examples

Sitemap for the current context:

::: code-group

```modx
[[pdoSitemap]]
```

```fenom
{'pdoSitemap' | snippet}
```

:::

Sitemap from specific containers only:

::: code-group

```modx
[[pdoSitemap?
  &parents=`10`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'parents' => 10,
]}
```

:::

Exclude resources with id 15 and 25, including their children:

::: code-group

```modx
[[pdoSitemap?
  &parents=`10, -15,-25`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'parents' => '10, -15,-25',
]}
```

:::

Exclude id 15 with children and id 25 without children:

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
]}
```

:::

Selecting contexts (the current context is replaced by the list):

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
  &context=`web,catalog`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
  'context' => 'web,catalog',
]}
```

:::

Sitemap query log (in 3.x via the `[[+pdoSitemapLog]]` placeholder, in 2.x appended to the HTML):

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
  &context=`web,catalog`
  &showLog=`1`
  &forceXML=`0`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
  'context' => 'web,catalog',
  'showLog' => 1,
  'forceXML' => 0,
]}
```

:::
