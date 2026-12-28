---
title: getComments
description: List of comments from DB via pdoFetch
---

# getComments

List of comments from the database via pdoFetch for feeds and thread-based selections.

**Call uncached.**

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&tpl** | `tpl.Tickets3.comment.list.row` | Chunk for one comment |
| **&tplCommentDeleted** | `tpl.Tickets3.comment.one.deleted` | Deleted comment |
| **&threads** | | Thread IDs comma-separated, `-id` excludes |
| **&comments** | | Comment IDs comma-separated, `-id` excludes |
| **&parents** | | Parent section and ticket IDs for thread filtering |
| **&resources** | | Ticket IDs for thread filtering |
| **&depth** | `10` | Traversal depth when filtering by `parents` |
| **&limit** | `10` | Limit (pdoFetch) |
| **&offset** | `0` | Offset |
| **&user** | | Comment author IDs or usernames |
| **&sortby** | `createdon` | Sort field |
| **&sortdir** | `DESC` | Sort direction |
| **&includeContent** | `0` | Select `content` fields of ticket and section |
| **&fastMode** | `1` (forced) | Only DB values |
| **&showUnpublished** | `0` | Show unpublished comments |
| **&showDeleted** | `0` | Show deleted comments |
| **&where** | | Extra conditions in JSON |
| **&outputSeparator** | line break | Separator between rows |
| **&toPlaceholder** | | Placeholder name instead of output |
| **&toSeparatePlaceholders** | | Split rows into placeholders with this prefix. Not used together with `&tplWrapper` |
| **&tplWrapper** | | Wrapper with `output` placeholder |
| **&wrapIfEmpty** | | Output `&tplWrapper` even when result is empty |
| **&showLog** | `0` | Debug log for `mgr` session |

<!--@include: ../parts/tip-general-properties.md-->

## Examples

### Feed with pagination

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'element' => 'getComments',
  'parents' => 5,
  'limit' => 10,
]}
{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &element=`getComments`
  &parents=`5`
  &limit=`10`
]]

[[!+page.nav]]
```

:::

### Latest section comments

::: code-group

```fenom
{'!getComments' | snippet : [
  'parents' => 5,
  'limit' => 5,
  'sortby' => 'createdon',
  'sortdir' => 'DESC',
]}
```

```modx
[[!getComments?
  &parents=`5`
  &limit=`5`
  &sortby=`createdon`
  &sortdir=`DESC`
]]
```

:::
