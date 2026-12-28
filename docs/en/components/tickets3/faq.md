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

## How to allow guest comments

Pass `&allowGuest=\`1\``. If needed, enable captcha (`&enableCaptcha`) and moderation (`&autoPublishGuest=\`0\``).

```modx
[[!TicketComments?
  &allowGuest=`1`
  &enableCaptcha=`1`
  &autoPublishGuest=`0`
]]
```

## Comment is not saved

Check in order:

1. The user has `comment_save` permission (for guests, `&allowGuest=\`1\``).
2. Jevix is installed: without it, comment saving is blocked.
3. If `tickets3.antispam_guest_honeypot` is enabled, the hidden field must not be filled by a normal user.
4. There are no JS errors in the browser and the `action.php` request returns a successful response.
