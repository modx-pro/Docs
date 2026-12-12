# pdoTitle

Snippet outputs a formatted [title](http://htmlbook.ru/html/TITLE) tag: page name, parent names, and other params.

Its main use is to distinguish paginated pages.

[![](https://file.modx.pro/files/5/7/d/57d52e8252998a06aa312fb6809e8fe6s.jpg)](https://file.modx.pro/files/5/7/d/57d52e8252998a06aa312fb6809e8fe6.png)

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
| **&tplPages**     | `@INLINE ...` | Chunk for pagination in title. |
| **&pageVarKey**   | `page`   | URL param for page number. |
| **&tplSearch**    | `@INLINE ...` | Chunk for search query in title. |
| **&queryVarKey**  | `query`  | URL param for search query. |
| **&minQuery**     | `3`      | Min search query length to show. |
| **&outputSeparator** | ` / `   | Separator between title parts. |
| **&registerJs**   | `0`      | Output JS vars for pdoPage **&ajaxMode**. |
| **&exclude**         |          | Comma-separated resource ids to exclude from the breadcrumbs in the title (passed through to pdoCrumbs). |

## Pagination support

When **&pageVarKey** is in URL, pdoTitle adds pagination to `title`.

<!-- MEDIA: output | nice | sample final `title`: regular page and second pagination page | capture on the test site with the page param in the URL -->

![](https://file.modx.pro/files/b/c/c/bcc933780544f16050d9fefd8bdd8c0a.png)

With pdoPage **&ajaxMode** on and **&registerJs=1**, the title updates without a reload. With the default `&registerJs=0` the `pdoTitle` object is not output and no update happens.

## Search support

When **&queryVarKey** is in the URL, the snippet inserts the **&tplSearch** chunk into the tag, passing the value as `[[+query]]` (named by `&queryVarKey`).

<!-- MEDIA: output | nice | sample final `title` for a search query | capture on the test site with the query param in the URL -->

![](https://file.modx.pro/files/3/6/4/3649234d5f4e88426cc5ed528e713405.png)

The default template contains `[[+mse2_query]]` — a global placeholder from [mSearch2](/en/components/msearch2/snippets/msearch2) if set; pdoTitle itself passes the value as `[[+query]]` (by `&queryVarKey`).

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
