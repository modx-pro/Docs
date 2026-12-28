---
title: Creating a ticket section
description: How to create a ticket section in the MODX manager
---

# Creating a ticket section

<!--@include: ../parts/warning-demo.md-->

In the root of the resource tree or in any folder, choose **Create** → **Ticket section** from the context menu.

![Context menu for creating a ticket section](/components/tickets3/screenshots/section-create-menu.png)

**Ticket section settings**:

![“Section settings” tab](/components/tickets3/screenshots/section-settings.png)

**Comment management**:

![Section “Comments” tab](/components/tickets3/screenshots/section-comments.png)

To create a ticket, click **Create ticket** — the [ticket window](create-ticket) opens.

![“Create ticket” button and section ticket list](/components/tickets3/screenshots/section-tickets.png)

## Section settings

On the **Section settings** tab (`properties.tickets`) you define behavior for **new** tickets in this section.

### Child tickets

| Field | Description |
| --- | --- |
| Child document template | template for new tickets. If empty, `[[++tickets3.default_template]]` is used |
| URI generation | URI template: `%y`, `%m`, `%d`, `%alias`, `%id`, `%ext`. Without a manual `tickets3.ticket_id_as_alias`, the `%id-%alias%ext` template is used |
| Show in tree | `show_in_tree` for new tickets |
| Hide in menu | `hidemenu` for new tickets |
| Disable Jevix | do not filter HTML of new tickets |
| Process MODX tags | allow MODX tags in content of new tickets |

The `OnPageNotFound` plugin uses the URI template to redirect from short section URLs to a ticket. Details: [Frontend](/en/components/tickets3/frontend).

### Ratings

Author rating points for actions in the section: ticket creation, comment, view, vote, favorite. Here you also set the minimum rating for creating a ticket (`min_ticket_create`) and a comment (`min_comment_create`). Values go to the `ratings` placeholder of the `getComments` snippet and to ticket meta. If a section property is not set, the weight is taken from `tickets3.rating_*_default`. See [Rating](/en/components/tickets3/settings#rating).

Full list of policy keys: [Policies and permissions](permissions).
