---
title: subscribeAuthor
description: Author subscription form
---

# subscribeAuthor

Outputs an author subscription form. Subscription is available only to authenticated users.

## Section and author subscriptions

- **Section**: checkbox in `tpl.Tickets3.comment.wrapper`, AJAX `section/subscribe`
- **Author**: `subscribeAuthor` snippet, AJAX `author/subscribe`

Both actions require frontend authentication.

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&createdby** | `0` | Required author (user) ID to subscribe to |
| **&tpl** | `tpl.Tickets3.author.subscribe` | Form chunk, `@INLINE` and `@FILE` are allowed |
| **&Tickets3Init** | `0` | `1` — load Tickets3 scripts on an arbitrary page |
| **&toPlaceholder** | | Save output to a placeholder instead of printing |

## Examples

### In a ticket list chunk

In `tpl.Tickets3.list.row` each row already has the `createdby` placeholder:

::: code-group

```fenom
{'!subscribeAuthor' | snippet : ['createdby' => $createdby]}
```

```modx
[[!subscribeAuthor? &createdby=`[[+createdby]]`]]
```

:::

### Author card

On a page where `author.id` is passed, load Tickets3 scripts:

::: code-group

```fenom
{'!subscribeAuthor' | snippet : [
  'createdby' => $author.id,
  'Tickets3Init' => 1,
]}
```

```modx
[[!subscribeAuthor? &createdby=`[[+author.id]]` &Tickets3Init=`1`]]
```

:::
