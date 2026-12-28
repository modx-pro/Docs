---
title: getStars
description: Favorite tickets and comments of the current user
---

# getStars

List of tickets or comments added by the current user to favorites (`TicketStar`).

A wrapper over `getTickets3` or `getComments`: it builds a `where` condition with favorite IDs.

If there are no favorites, the snippet returns `false` (outputs nothing).

**Call uncached.**

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&class** | `Ticket` | `Ticket` — favorite tickets, `TicketComment` — favorite comments |
| **&user** | current ID | ID of the user whose stars are shown |
| **&tpl** | | Row chunk, for tickets defaults to `tpl.Tickets3.list.row` |
| **&parents** | `0` | When `class=Ticket`, passed to `getTickets3` |

Other `getTickets3` and `getComments` parameters (`limit`, `sortby`, `includeTVs`) work as in the target snippet.

## Examples

### Favorite tickets

::: code-group

```fenom
{'!getStars' | snippet : [
  'class' => 'Ticket',
  'tpl' => 'tpl.Tickets3.list.row',
  'limit' => 10,
]}
```

```modx
[[!getStars?
  &class=`Ticket`
  &tpl=`tpl.Tickets3.list.row`
  &limit=`10`
]]
```

:::

### Favorite comments

::: code-group

```fenom
{'!getStars' | snippet : [
  'class' => 'TicketComment',
  'tpl' => 'tpl.Tickets3.comment.list.row',
]}
```

```modx
[[!getStars? &class=`TicketComment` &tpl=`tpl.Tickets3.comment.list.row`]]
```

:::
