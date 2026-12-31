---
title: Resources and Pages
description: MODX resource CRUD and page lookup by URI via mxHeadless
---

# Resources and Pages

## Resources

| Method | Path | Public read | Scope | Success |
| --- | --- | --- | --- | --- |
| GET | `/resources` | yes | `resources.read` | `200` |
| GET | `/resources/{id}` | yes | `resources.read` | `200` |
| POST | `/resources` | - | `resources.create` | `201` |
| PUT / PATCH | `/resources/{id}` | - | `resources.update` | `200` |
| DELETE | `/resources/{id}` | - | `resources.delete` | `200` |

```bash
curl -s 'https://example.com/api/v1/resources?limit=5&filter[published]=1&fields=id,pagetitle,uri'
```

`PUT` requires every field listed in `required` (for `resources` that is `pagetitle`); `PATCH` does not. Details: [Mutations](mutations).

Deletion is soft and cascading by default: it marks the resource `deleted` and all descendants in the tree. `?force=1` calls xPDO `remove()` and permanently cascade-deletes the composite `Children` descendants (the mechanism is described in [Mutations](mutations)).

::: warning Check the branch before deleting a folder

`DELETE /resources/{id}` without `force` recursively marks every descendant as deleted (`ObjectService::softDeleteResourceTree`), while the response returns `data: {id, deleted, permanent}` for the requested resource only, without the ids of the affected descendants. For a headless client this is an invisible expansion of scope: after deleting a folder, the whole branch disappears from selections together with its published pages.

To keep the branch, move the needed descendants to another parent (`PATCH` with `parent`) before deleting. `?force=1` is not a safe alternative for a folder: it permanently removes the resource and its descendants through the xPDO cascade.

:::

Restore with `PATCH` and `{"deleted":0}`. The `include_deleted=1` parameter is not read in `update()`, but row lookup includes soft-deleted records, so the resource is restored without it. Permission: `resources.update`.

## Pages

| Method | Path | Public read | Scope |
| --- | --- | --- | --- |
| GET | `/pages/{uri}` | yes | `resources.read` |
| GET | `/pages` and `/pages/` | yes | `resources.read` |

`{uri}` is the path without a leading `/`. Do not `encodeURIComponent` the whole path. You may encode each segment separately. `%XX` encoding is decoded. A bare `/pages` is equivalent to `{uri}=''` and returns home page candidates (`index.html`, `index`, empty URI).

| Request | URI candidates |
| --- | --- |
| `/pages/about` | `about`, `about.html`, `about/` |
| `/pages/about.html` | `about.html`, `about` |
| `/pages/blog/post` | `blog/post`, `blog/post.html`, `blog/post/` |
| `/pages/index` | `index.html`, `index`, empty URI |

In `meta`: `uri` (normalized: `%XX` sequences are decoded and leading/trailing `/` are trimmed), `resolved_uri` (the matched MODX URI), `context`.

```bash
curl -s 'https://example.com/api/v1/pages/about' \
  -H 'X-Context: web'
```

## Query

Parameters from [Querying](querying): `filter`, `sort`, `fields`, `limit`/`offset`/`page`, `include`.

## TVs, media, and relations

TV values on a resource: `?tv_fields=name1,name2`, `?include_tv=1`, or `include=tvs` (no list → all TVs). TV definitions: `GET /tvs`, not `resources` fields. Resource relations: `include=parent,children`. Details are in `/schema`.

The media source resolver (`MediaUrlResolver`) only acts on fields named `image`, `thumbnail`, `photo`, `avatar`, `file`, or `media`. The `resources` definition has no fields with these names, so the package does not transform values in `content`, `introtext`, or TVs: relative paths stay as-is, and absolute `http://` and `https://` URLs are unchanged. The rule applies to extras objects that declare a field with one of these names themselves.
