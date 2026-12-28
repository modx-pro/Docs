---
title: Frontend and AJAX
description: action.php, Tickets3Config, JS events
---

# Frontend and AJAX

Snippets load CSS and JS from `[[++tickets3.frontend_css]]` and `[[++tickets3.frontend_js]]` via `Tickets3::initialize()`. This is done by `TicketForm`, `TicketComments`, `TicketMeta`, `getTickets3`, `getComments`, `getTickets3Sections`, `TicketLatest`, and `subscribeAuthor` with `` &Tickets3Init=`1` ``. `getStars` does not initialize the component itself; it calls `getTickets3`.

## AJAX endpoint action.php

Requests go to `assets/components/tickets3/action.php`. In JS this is `Tickets3Config.actionUrl`. Manager processor calls go to a separate `assets/components/tickets3/connector.php`.

Mutating actions require `POST` and the session token `csrf_token` from `Tickets3Config.csrfToken`. Without a token or with a different method, the request returns `access_denied`. The only exception is reading and preview: `comment/preview`, `ticket/preview`, `comment/get`, `Tickets3\Processors\Web\User\Search`.

Main `action` values:

| action | Purpose |
| --- | --- |
| `ticket/save` | save a ticket from the frontend |
| `ticket/draft` | save a ticket as a draft (form save mode) |
| `ticket/publish` | save and publish a ticket (form save mode) |
| `ticket/update` | update a ticket (form save mode) |
| `ticket/preview` | preview |
| `ticket/delete` / `ticket/undelete` | delete and restore |
| `ticket/vote` | vote for a ticket |
| `ticket/star` | add ticket to favorites |
| `comment/save` | new comment |
| `comment/preview` | comment preview |
| `comment/get` | one comment by id |
| `comment/getlist` | load list |
| `comment/subscribe` | subscribe to a comment thread |
| `comment/vote` | vote for a comment |
| `comment/star` | add comment to favorites |
| `section/subscribe` | subscribe to a section |
| `author/subscribe` | subscribe to an author |

Ticket and comment files:

| action | Purpose |
| --- | --- |
| `ticket/file/upload` | upload a ticket file |
| `ticket/file/delete` | delete a file |
| `ticket/file/sort` | file order |
| `ticket/file/desc` | image description (set on the ticket page) |
| `comment/file/upload` | upload a comment file |

Comment thread settings are stored in `TicketThread.properties`. The ticket form config is stored in the `TicketForm` session for a limited time and does not accumulate between calls.

### JS request example

For mutating actions, send `POST` and `csrf_token`:

```javascript
const form = new FormData();
form.append('action', 'ticket/star');
form.append('id', '15');
form.append('csrf_token', Tickets3Config.csrfToken);

const response = await fetch(Tickets3Config.actionUrl, {
  method: 'POST',
  body: form,
});
const result = await response.json();
```

## Tickets3Config

Snippets populate it during initialization:

| Field | Source |
| --- | --- |
| `actionUrl` | path to `action.php` |
| `csrfToken` | session token for requests to `action.php` |
| `ctx` | context, default `web` |
| `jsUrl` | base URL `assets/components/tickets3/js/web/` |
| `cssUrl` | base URL `assets/components/tickets3/css/web/` |
| `close_all_message` | `tickets3_message_close_all` lexicon |
| `tpanel` | `1` for an authenticated user, otherwise `0` |
| `enable_editor` | `tickets3.enable_editor` |
| `editorLabels` | built-in editor labels from the lexicon |
| `editor.ticket` / `editor.comment` | `tickets3.editor_config.*`, set when the editor is enabled |
| `mentions` | `tickets3.mentions`, set by `TicketComments` and `TicketForm` |
| `formBefore` | `TicketComments` `&formBefore` |
| `thread_depth` | `TicketComments` `&depth` |
| `thread_tree` | `TicketComments` `&tree` |
| `commentPoll` | thread polling interval from `TicketComments` `&pollInterval` or `tickets3.comment_poll_interval` |
| `source` | source limits when `&allowFiles` is enabled in `TicketComments` and `TicketForm` |

## Frontend events

The component JS is written in vanilla JS; jQuery is not required. Events are dispatched as `CustomEvent` on `document` and bubble. If jQuery is loaded on the page, the same event is also triggered via `jQuery(document).trigger`.

The handler runs before preview or submit. The handler result does not cancel submission. `event.detail` contains the form and the clicked button (may be `null`); for a jQuery handler these are the second and third arguments.

| Event | When |
| --- | --- |
| `tickets3_before_ticket_preview` | ticket preview |
| `tickets3_before_ticket_save` | ticket save |
| `tickets3_before_comment_preview` | comment preview |
| `tickets3_before_comment_save` | comment submit |

```javascript
document.addEventListener('tickets3_before_comment_save', function (event) {
  const [form, button] = event.detail;
  form.elements.content.value = form.elements.content.value.trim();
});
```

```javascript
// if jQuery is loaded on the page
$(document).on('tickets3_before_comment_save', function (e, form, button) {
  form.elements.content.value = form.elements.content.value.trim();
});
```

After the server response, when the request has already completed (`event.detail` contains `[response]`):

| Event | When |
| --- | --- |
| `tickets3_ticket_preview` | ticket preview response |
| `tickets3_ticket_save` | ticket save response |
| `tickets3_ticket_delete` | ticket delete response |
| `tickets3_ticket_undelete` | ticket restore response |
| `tickets3_comment_preview` | comment preview response |
| `tickets3_comment_save` | comment save response |

```javascript
document.addEventListener('tickets3_comment_save', function (event) {
  const [response] = event.detail;
  if (response && response.success) {
    console.log('Comment saved');
  }
});
```

## Anchors and unread comments

The counter in `tpl.Tickets3.list.row` can lead to `#first_unread`. On page load, JS scrolls to this anchor or to `#comments` if the URL hash matches.

Plugin system events and component events: [Events](events).
