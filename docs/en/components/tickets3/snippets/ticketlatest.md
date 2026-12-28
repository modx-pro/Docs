---
title: TicketLatest
description: Feed of latest tickets or comments
---

# TicketLatest

Feed of latest tickets or comments.

**Call uncached.**

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&action** | `comments` | Mode: `comments` or `tickets3`. Case-insensitive. Any other value returns `Wrong action. You must use "ticket" or "comment".` |
| **&cacheKey** | | Cache name. Empty value disables caching |
| **&cacheTime** | `1800` | Cache time in seconds |
| **&depth** | `10` | Search depth from each parent |
| **&fastMode** | `1` (forced) | Only DB values go to the chunk. The snippet strips unprocessed MODX tags |
| **&includeContent** | `0` | Select the `content` field of resources |
| **&includeTVs** | | TV list comma-separated |
| **&limit** | `10` | Selection limit |
| **&offset** | `0` | Skip results from the start |
| **&outputSeparator** | line break | Separator between rows |
| **&parents** | | Parent IDs. No limit by default; filter applies only when value is greater than `0` |
| **&resources** | | Resource IDs. `-` prefix excludes a resource |
| **&showDeleted** | `0` | Show deleted resources |
| **&showHidden** | `1` | Show resources hidden in menu |
| **&showLog** | `0` | Debug log for `mgr` session |
| **&showUnpublished** | `0` | Show unpublished resources |
| **&sortby** | empty | Empty value for `comments` without `&user` sorts by `comment_time`, otherwise by `createdon`. Explicit `createdon` in comment mode without user is also replaced with `comment_time` |
| **&sortdir** | `DESC` | Sort direction |
| **&toPlaceholder** | | Save output to a placeholder |
| **&tpl** | `tpl.Tickets3.comment.latest` | Row chunk. When `action=tickets3` and the value is unchanged, the snippet replaces it with `tpl.Tickets3.ticket.latest` |
| **&tvPrefix** | | TV placeholder prefix |
| **&user** | | Filter by author ID |
| **&where** | | Extra conditions in JSON |

<!--@include: ../parts/tip-general-properties.md-->

## Examples

### Latest tickets

::: code-group

```fenom
{'!TicketLatest' | snippet : [
  'limit' => 5,
  'fastMode' => 1,
  'action' => 'tickets3',
  'tpl' => 'tpl.Tickets3.ticket.latest',
]}
```

```modx
[[!TicketLatest?
  &limit=`5`
  &fastMode=`1`
  &action=`tickets3`
  &tpl=`tpl.Tickets3.ticket.latest`
]]
```

:::

### Latest comments

::: code-group

```fenom
{'!TicketLatest' | snippet : [
  'limit' => 5,
  'fastMode' => 1,
  'action' => 'comments',
  'tpl' => 'tpl.Tickets3.comment.latest',
]}
```

```modx
[[!TicketLatest?
  &limit=`5`
  &fastMode=`1`
  &action=`comments`
  &tpl=`tpl.Tickets3.comment.latest`
]]
```

:::
