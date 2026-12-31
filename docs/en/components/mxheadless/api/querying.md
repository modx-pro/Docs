---
title: Querying
description: filter, sort, fields, pagination, and includes in mxHeadless
---

# Querying

Query parameters for list and detail on registered objects.

## Pagination

| Parameter | Default | Note |
| --- | --- | --- |
| `limit` | `20` | At most `mxheadless_max_limit` (100) |
| `offset` | `0` | At most `mxheadless_max_offset` |
| `page` | - | Instead of `offset`. Together with `offset` returns `422` |

In `meta`: `total`, `count`, `limit`, `offset`, `has_more`. In `links`: `self`, `next`, `prev` when applicable.

## Fields

```text
fields=id,pagetitle,uri
```

At most `mxheadless_max_fields` (50) fields. Unknown or forbidden field returns `422`.

## Filter

```text
filter[published]=1
filter[parent]=5
filter[alias][like]=%news%
```

`filter[field]=value` is the same as `filter[field][eq]=value`. Parameter alias: `filters`. Unknown field or operator returns `422`.

For boolean fields (`published`, `deleted`, `hidemenu`, `isfolder`, `richtext`, `searchable`, `cacheable`, `uri_override`, `hide_children_in_tree`, `show_in_tree`) the value is normalized: `1`, `0`, `true`, `false`, `yes`, `no`, `on`, `off`, and an empty string are accepted. Anything else returns `422`.

| Operator | Alias |
| --- | --- |
| `eq` | |
| `neq` | `ne` |
| `gt` `gte` `lt` `lte` | |
| `like` | |
| `in` `not_in` | |
| `null` `not_null` | |

`pagetitle` is not in `filterable` on `resources`. Search by title with `?q=`.

## Sort

```text
sort=menuindex
sort=-createdon
sort=menuindex,-id
sort=publishedon:desc
```

A leading `-` or `:desc` sorts DESC. `:asc` and `+` sort ASC. `sort=parent` is not allowed on `resources`.

Without `sort`, the selection is ordered by the object's primary key ascending. For `resources` this is `id`; for `contexts`, `key`. This guarantees stable order during offset pagination: rows do not jump between pages. A field meant for tree-order sorting must be listed in `sortable`.

## Search

```text
?q=installation
```

`QueryParser` builds `LIKE %term%` over `searchable` fields from the definition. For core `resources`: `pagetitle`, `longtitle`, `description`, `introtext`, `alias`, `uri`. Fields are ORed.

A short term may return many rows. Narrow the selection with `filter`. If `searchable` is empty, the response is `422 Search not supported for this object`. Field list: [Schema](schema).

::: warning `q` conflicts with friendly URLs

`Psr7RequestFactory::stripRoutingQueryParams` strips `q` from the query only when its value equals the full request path, with a leading slash (`/api/v1/resources`) or without one (`api/v1/resources`). This supports rewrite rules that pass the path in `?q=...`.

An ordinary search term, even one equal to the last path segment, does not meet this condition: on `GET /api/v1/resources?q=resources`, the value `resources` is not equal to the full path `api/v1/resources`, so the search runs.

On some hosting setups, `q` may be consumed by a rewrite before reaching PHP, in which case search fails without an error. Check the actual output.

:::

## Includes

```text
include=parent,children
include=tvs
```

`resources` relations: `parent`, `children`. The `template` field is a template id, not an include. TVs: `include=tvs` / `include=tv`, `?tv_fields=name1,name2`, or `?include_tv=1`. Chunks, templates, snippets, TVs: `include=category`. Categories: `include=parent`.

Limits: `mxheadless_max_include_relations` (10), `mxheadless_max_include_depth` (2). Relation names come from schema.

## Context

```text
?context=web
X-Context: web
```

The header works better with caches. When omitted, the startup context applies: `mxheadless_context`, default `web`.

The `mxheadless_allowed_contexts` list (default `web,mgr`) limits allowed values. Catalog and settings: [Elements and Contexts](elements).

## Preview / deleted

```text
?preview=true
?include_deleted=1
?includeDeleted=1
```

Requires matching permissions. Details: [Preview](preview), [Authorization](/components/mxheadless/authorization).
