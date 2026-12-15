---
title: Snippet pdoTitle
description: 'Snippet outputs a formatted title tag: page name, parent names, and other params.'
---

# pdoTitle

Snippet outputs a formatted [title](http://htmlbook.ru/html/TITLE) tag: page name, parent names, and other params.

Its main use is to distinguish paginated pages.

![](/components/pdotools/screenshots/pdotitle-title.jpg)

## Parameters

The snippet does not process pdoFetch selection parameters itself, but passes them to the nested [pdoCrumbs](/en/components/pdotools/snippets/pdocrumbs) call. It uses `&outputSeparator`, `&cacheTime` and `&limit` itself.

| Parameter         | Default  | Description |
|-------------------|----------|-------------|
| **&id**           | Current resource | Resource ID. When empty or `0`, the current resource is used. |
| **&limit**        | `3`      | Max parents to include. |
| **&titleField**   | `longtitle` | Resource field for the page title. If the field is empty, `pagetitle` is used. |
| **&cache**        |          | Cache parent selection. |
| **&cacheTime**    | `0`      | Cache TTL in seconds. `0` means no expiry. |
| **&cacheKey**     | `title_crumbs` | Cache key for the parent selection. Used when the parameter is empty. |
| **&tplPages**     | `@INLINE [[%pdopage_page]] [[+page]]` (3.x); with `[[%pdopage_from]] [[+pageCount]]` (2.x) | Pagination chunk for the title. The snippet never counts pages itself: in 2.x `[[+pageCount]]` comes from the same-name placeholder (default `0`); in 3.x it is available to a custom template only when already set. |
| **&pageVarKey**   | `page`   | URL param for page number. |
| **&tplSearch**    | `@INLINE «[[+query]]»` (3.x); with the **&queryVarKey** name (2.x) | Chunk for search query in title. |
| **&queryVarKey**  | `query`  | URL param for search query. |
| **&minQuery**     | `3`      | Min search query length to show. |
| **&outputSeparator** | ` / `   | Separator between title parts. |
| **&registerJs**   | `0`      | Output JS vars for pdoPage **&ajaxMode**. |
| **&exclude**         |          | Comma-separated resource ids to exclude from the breadcrumbs in the title (passed through to pdoCrumbs). |

## Pagination support

When **&pageVarKey** is in URL, pdoTitle adds pagination to `title`.

The final `title` looks like this (a synthetic example; the second line is with a page parameter in the URL. The 3.x default template has no page count; in 2.x the snippet passes `[[+pageCount]]` from the same-name placeholder, `0` by default):

```text
Section / News
Section / News / page 2 of
```

![](/components/pdotools/screenshots/pdotitle-pagination.jpg)

With pdoPage **&ajaxMode** on and **&registerJs=1**, the title updates without a reload. With the default `&registerJs=0` the `pdoTitle` object is not output and no update happens.

## Search support

When **&queryVarKey** is in the URL, the snippet inserts the **&tplSearch** chunk into the tag, passing the query value under the **&queryVarKey** key, `[[+query]]` (3.x), and the legacy `[[+mse2_query]]` for old templates.

The final `title` for a search query (a synthetic example; `[[+mse2_query]]` is set by mSearch2):

```text
Search / «query»
```

![](/components/pdotools/screenshots/pdotitle-search.jpg)

The default template uses `[[+query]]` (in 2.x — the name of the **&queryVarKey** key). The snippet additionally passes the value as `[[+mse2_query]]` for templates written against the global [mSearch2](/en/components/msearch2/snippets/msearch2) placeholder.

## Caching

Call pdoTitle **uncached** so it can react to URL params. The internal parent selection (via [pdoCrumbs](/en/components/pdotools/snippets/pdocrumbs)) can be cached.

The gain is small because `title` needs only a few resources. This option can help on weak hosting.

## Javascript variables

With **&registerJs** enabled, the snippet adds its variables to the `pdoTitle` object on the page.

The object contains the `title` separator and the pagination template.

## Examples

Default call:

::: code-group

```modx
<title>[[!pdoTitle]] / [[++site_name]]</title>
```

```fenom
<title>{'!pdoTitle' | snippet} / {$_modx->config.site_name}</title>
```

:::

More parents and caching:

::: code-group

```modx
<title>[[!pdoTitle?limit=`5`&cache=`1`]] / [[++site_name]]</title>
```

```fenom
<title>{'!pdoTitle' | snippet : ['limit' => 5, 'cache' => 1]} / {$_modx->config.site_name}</title>
```

:::
