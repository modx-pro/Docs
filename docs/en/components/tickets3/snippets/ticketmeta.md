---
title: TicketMeta
description: Ticket meta on the page
---

# TicketMeta

Ticket meta on the page: author, dates, views, voting, favorites. Also works with regular MODX resources.

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&tpl** | `tpl.Tickets3.meta` | Meta block chunk |
| **&tplFile** | `tpl.Tickets3.meta.file` | File row chunk in the list |
| **&getUser** | `1` | Load author profile |
| **&getFiles** | `1` | Output the list of uploaded files |
| **&unusedFiles** | `1` | Only files not referenced in `content` |
| **&thread** | | Thread name for counters on regular resource pages, default `resource-{id}`. On a ticket page, counters are taken from the ticket |
| **&id** | current resource | Resource ID if the snippet is not on a ticket page |

The `getSection` parameter is not in the snippet properties window. The section is filled if the parent resource is a ticket section. This works not only for the `Ticket` class.

## Examples

### Standard call

::: code-group

```fenom
{'!TicketMeta' | snippet}
```

```modx
[[!TicketMeta]]
```

:::

### Placeholders without a chunk

::: code-group

```fenom
{'!TicketMeta' | snippet : ['tpl' => '']}
```

```modx
[[!TicketMeta? &tpl=``]]
```

:::

### Meta of another resource

::: code-group

```fenom
{'!TicketMeta' | snippet : ['id' => 42]}
```

```modx
[[!TicketMeta? &id=`42`]]
```

:::
