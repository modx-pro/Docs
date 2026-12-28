---
title: Chunks
description: Default tpl.Tickets3.* chunks
---

# Chunks

During installation, the package creates `tpl.Tickets3.*` chunks in the Tickets3 namespace. Copy them to your theme and edit the copies, not the originals in the core.

## Ticket forms

| Chunk | Snippet / parameter |
| --- | --- |
| `tpl.Tickets3.form.create` | `TicketForm`, `&tplFormCreate` |
| `tpl.Tickets3.form.update` | `TicketForm`, `&tplFormUpdate` |
| `tpl.Tickets3.form.preview` | `TicketForm`, `&tplPreview` |
| `tpl.Tickets3.form.files` | `TicketForm`, `&tplFiles` |
| `tpl.Tickets3.form.file` | file row, `&tplFile` |
| `tpl.Tickets3.form.image` | image row, `&tplImage` |

## Comments

| Chunk | Purpose |
| --- | --- |
| `tpl.Tickets3.comment.wrapper` | thread wrapper; `[[+total]]`, `[[+comments]]`, thread subscription |
| `tpl.Tickets3.comment.form` | form for authenticated users |
| `tpl.Tickets3.comment.form.guest` | guest form |
| `tpl.Tickets3.comment.form.files` | upload block in comments |
| `tpl.Tickets3.comment.one.auth` | single comment (logged in) |
| `tpl.Tickets3.comment.one.guest` | guest comment |
| `tpl.Tickets3.comment.one.deleted` | deleted comment |
| `tpl.Tickets3.comment.login` | login requirement |
| `tpl.Tickets3.comment.list.row` | row in `getComments` |
| `tpl.Tickets3.comment.latest` | row in `TicketLatest` (`action=comments`) |

In the comment form chunks, the `{$fields}` placeholder outputs extra fields defined by the `&fields` parameter of the `TicketComments` snippet. Values are saved in comment `properties` and available in comment chunks as `{$properties.name}`. Setup example: [TicketComments → Extra form fields](snippets/ticketcomments#extra-form-fields).

In `comment.wrapper`, the `[[+total]]` counter comes from `TicketThread`, not from pdoFetch.

## Lists and meta

| Chunk | Snippet |
| --- | --- |
| `tpl.Tickets3.list.row` | `getTickets3`, `getStars` |
| `tpl.Tickets3.sections.row` | `getTickets3Sections` |
| `tpl.Tickets3.sections.wrapper` | sections wrapper (if set manually) |
| `tpl.Tickets3.ticket.latest` | `TicketLatest`, `action=tickets3` |
| `tpl.Tickets3.meta` | `TicketMeta` |
| `tpl.Tickets3.meta.file` | file in the meta block |

`list.row` placeholders: `pagetitle`, `introtext`, `date_ago`, `comments`, `comments_anchor` (`#first_unread` or `#comments`), `views`, rating, stars.

## Email

| Chunk | When |
| --- | --- |
| `tpl.Tickets3.ticket.email.bcc` | new ticket, BCC to admins |
| `tpl.Tickets3.ticket.email.subscription` | new ticket, section subscriber |
| `tpl.Tickets3.comment.email.owner` | comment, ticket author |
| `tpl.Tickets3.comment.email.reply` | reply to a comment |
| `tpl.Tickets3.comment.email.subscription` | thread subscriber |
| `tpl.Tickets3.comment.email.bcc` | BCC to admins |
| `tpl.Tickets3.comment.email.unpublished` | unpublished comment |
| `tpl.Tickets3.author.email.subscription` | author subscription |

The `&tplCommentEmail*` and `&tplTicketEmail*` snippet parameters override email chunks.

## Author subscription

The subscription form is rendered by the `tpl.Tickets3.author.subscribe` chunk (`subscribeAuthor`). `@INLINE` and `@FILE` are allowed for `&tpl`.

## Nested chunks

In list and meta chunks, conditional Fenom/pdoTools subchunks are marked with a prefix: `<!--tickets_* ... -->` (`tickets_can_vote`, `tickets_subscribed`). The prefix is set in code via `nestedChunkPrefix` (`tickets_`).
