---
title: Policies and permissions
description: TicketUserPolicy and TicketSectionPolicy, installation and check
---

# Policies and permissions

The component provides two policies. During installation they get standard permissions.

## TicketSectionPolicy

Assigned to a section container for a group of users in the `mgr` context.

| Permission | Purpose |
| --- | --- |
| `section_add_children` | create ticket (section can have class `modDocument` or `Ticket`) |

Policy context: `mgr`.

## TicketUserPolicy

Assign to the group of frontend users in the `web` context.

Policy context: `web`.

Default permissions:

| Permission | Purpose |
| --- | --- |
| `load` | load the object |
| `list` | list objects |
| `view` | view |
| `create` | create |
| `save` | save |
| `remove` | remove |
| `delete` | delete |
| `update` | update |
| `publish` | publish |

### Ticket keys

| Key | Description |
| --- | --- |
| `ticket_save` | Create and edit your own ticket (mgr) |
| `ticket_delete` | Delete your own ticket |
| `ticket_publish` | Publish and unpublish your own ticket (mgr) |
| `ticket_view_private` | View private tickets (VIP only) |
| `ticket_vote` | Vote for a ticket |
| `ticket_star` | Add a ticket to favorites |
| `ticket_file_upload` | Upload files to a ticket |
| `ticket_file_delete` | Delete a ticket file (the processor checks permission and file owner) |
| `ticket_file_sort` | Sort ticket files (manager) |
| `section_unsubscribe` | Unsubscribe users from a section (mgr) |
| `comment_save` | Create and edit a comment |
| `comment_delete` | Delete and restore a comment (mgr) |
| `comment_remove` | Permanently delete a comment with children (mgr) |
| `comment_publish` | Publish and unpublish a comment (mgr) |
| `comment_file_upload` | Upload files to a comment |
| `comment_vote` | Vote for a comment |
| `comment_star` | Add a comment to favorites |
| `thread_close` | Close and open a thread (mgr) |
| `thread_remove` | Permanently delete a thread with comments (mgr) |
| `thread_delete` | Delete and restore a thread (mgr) |

VIP policy (TicketVipPolicy): also `ticket_view_private`.

## Private and unpublished tickets

A private ticket is `private = 1` (`closed` in the form). Reading is allowed to the author, a user with `ticket_view_private` in its context, or a member of the `Administrator` group. Otherwise: `tickets3.private_ticket_page` if set and not the current page, otherwise `error.login_required` (unauthenticated) or `ticket_err_private` (403).

An unpublished ticket is not returned by direct request by id: `tickets3.unpublished_ticket_page` is used if set and not the current page, otherwise `error.page_not_found`. The `OnDocFormSave` plugin clears the ticket section cache on save.

## Subscriptions

Ticket authors are subscribed to new comments on their own ticket by default. For the author subscription form, see [subscribeAuthor](/en/components/tickets3/snippets/subscribeauthor).

## Installing policies

1. **Security** → **Access Control** → **Policies**
2. **Create policy** / **Update policy** (if missing)
3. Choose template **TicketUserPolicy** or **TicketSectionPolicy**
4. Enable permissions from the table

Details: [User permission setup](setup-permissions).
