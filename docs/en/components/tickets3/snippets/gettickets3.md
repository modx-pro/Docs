---
title: getTickets3
description: Outputs a list of tickets
---

# getTickets3

Outputs a list of tickets.

**Call uncached.** The comment counter in the chunk can lead to `#first_unread`.

![Ticket list on the site](/components/tickets3/screenshots/frontend-ticket-list.png)

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&depth** | `10` | Search depth from each parent |
| **&fastMode** | `1` (forced) | Forced in Tickets3: only DB values go to the chunk, unprocessed MODX tags are stripped |
| **&includeContent** | `0` | Select the `content` field of resources |
| **&includeTVs** | | TV list comma-separated. For example, “action,time” gives `[[+action]]` and `[[+time]]` placeholders |
| **&limit** | `10` | Selection limit |
| **&offset** | `0` | Skip results from the start |
| **&outputSeparator** | line break | Separator between rows |
| **&parents** | | Parent IDs comma-separated. By default selection is limited to the current parent; with `0` there is no limit |
| **&resources** | | Resource IDs comma-separated. A negative ID excludes the resource |
| **&showDeleted** | `0` | Show deleted resources |
| **&showHidden** | `1` | Show resources hidden in menu |
| **&showLog** | `0` | Debug log. Available only in `mgr` session |
| **&showUnpublished** | `0` | Show unpublished resources |
| **&sortby** | `createdon` | Sort field |
| **&sortdir** | `DESC` | Sort direction |
| **&toPlaceholder** | | Placeholder name instead of output |
| **&toSeparatePlaceholders** | | Split rows into placeholders with this prefix. Not used together with `&tplWrapper` |
| **&returnIds** | | Non-empty value returns IDs instead of HTML |
| **&tpl** | `tpl.Tickets3.list.row` | Chunk for each result |
| **&tplWrapper** | | Wrapper for the whole output with `output` placeholder |
| **&wrapIfEmpty** | | Output `&tplWrapper` even when result is empty |
| **&tvPrefix** | | Prefix for TV placeholders, e.g. “tv.” |
| **&user** | | Select only items created by this user |
| **&where** | | JSON-encoded string with extra selection conditions |

<!--@include: ../parts/tip-general-properties.md-->

## Examples

### List with pagination

::: code-group

```fenom
{'!pdoPage' | snippet : ['element' => 'getTickets3']}
{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &element=`getTickets3`
]]

[[!+page.nav]]
```

:::

### Section tickets

::: code-group

```fenom
{'!getTickets3' | snippet : [
  'parents' => $_modx->resource.id,
  'limit' => 10,
  'sortby' => 'createdon',
  'sortdir' => 'DESC',
]}
```

```modx
[[!getTickets3?
  &parents=`[[*id]]`
  &limit=`10`
  &sortby=`createdon`
  &sortdir=`DESC`
]]
```

:::
