---
title: Quick start
description: Minimum Tickets3 setup on a site
---

# Quick start

The package does not install a ready-made site template. Minimum setup after [installation](installation) and [permissions](interface/setup-permissions):

## 1. Section and permissions

1. Create a [ticket section](interface/create-ticket-section) in the resource tree.
2. Enable the **TicketSectionPolicy** on the section (or grant `section_add_children` to the group for that resource).
3. Assign **TicketUserPolicy** to frontend users in the `web` context.

## 2. Templates

| Template | Purpose | Snippets |
| --- | --- | --- |
| Section | section ticket list | [`getTickets3`](snippets/gettickets3) + `pdoPage` |
| Ticket | entry page | [`TicketMeta`](snippets/ticketmeta), content, [`TicketComments`](snippets/ticketcomments) |
| Create | frontend form | [`TicketForm`](snippets/ticketform) |

Snippets load styles and scripts when rendered: `[[++tickets3.frontend_css]]` and `[[++tickets3.frontend_js]]`, see [Frontend](frontend).

## 3. Section template

::: code-group

```fenom
<h1>{$_modx->resource.pagetitle}</h1>

{'!pdoPage' | snippet : [
  'element' => 'getTickets3',
  'parents' => $_modx->resource.id,
  'limit' => 10,
]}
{$_modx->getPlaceholder('page.nav')}
```

```modx
<h1>[[*pagetitle]]</h1>

[[!pdoPage?
  &element=`getTickets3`
  &parents=`[[*id]]`
  &limit=`10`
]]

[[!+page.nav]]
```

:::

![Ticket list on the site](/components/tickets3/screenshots/frontend-ticket-list.png)

Default row chunk: `tpl.Tickets3.list.row`. Chunk list: [Chunks](chunks).

## 4. Ticket template

::: code-group

```fenom
{'!TicketMeta' | snippet}

{$_modx->resource.content}

{'!TicketComments' | snippet}
```

```modx
[[!TicketMeta]]

[[*content]]

[[!TicketComments]]
```

:::

`TicketMeta` outputs the author, views, rating, and vote/favorite buttons. On output, ticket content is filtered by Jevix.

## 5. Ticket creation page

A separate resource with the form:

::: code-group

```fenom
{'!TicketForm' | snippet}
```

```modx
[[!TicketForm]]
```

:::

Check `tickets3.default_template` and the child ticket template in the section settings.

## 6. Verify

![Comments block on the Tickets3 demo page](/components/tickets3/screenshots/frontend-comments.png)

- [System settings](settings): mail, editor, `tickets3.source_default`
- A test ticket from the manager and from the frontend
- A comment and an email (or the `tickets3.mail_queue` queue)
- Common issues: [FAQ](faq)
