---
title: FAQ
description: Common Tickets3 questions
---

# FAQ

## Cache and TicketComments

By default the snippet is **uncached**. If you call it cached, enable `tickets3.clear_cache_on_comment_save`, otherwise the comment list will be stale.

## Emails are not delivered

1. Check `tickets3.mail_from` or the system `emailsender`
2. BCC level: `tickets3.mail_bcc_level` (`0` off, `2` tickets and comments)
3. Queue: when `tickets3.mail_queue` = `1`, add `core/components/tickets3/cron/mail_queue.php` to cron ([Cron scripts](installation#cron))

## FormIt does not work

FormIt must be installed. The `&validate` parameter is read when FormIt is installed. Tickets3 has no `customValidators` PHP key: the whole config is passed to the FormIt service. Error markup: [TicketFormit](ticketformit).

## Why is the comment counter in the list wrong

The ticket counter is calculated by `TicketThread.resource`, not only by the `resource-{id}` name. In the chunk use `[[+comments_anchor]]` (see [Chunks](chunks) and [getTickets3](snippets/gettickets3)).
