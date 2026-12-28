---
title: Events
description: Tickets3 plugin system events and Tickets3 service events
---

# Events

This page describes two different mechanisms. **Plugin system events** are MODX events that the Tickets3 plugin subscribes to. **Component events** are fired through the `Tickets3` service and can be handled as MODX system events.

## Plugin system events

| Event | Behavior |
| --- | --- |
| `OnBeforeDocFormSave` | escapes `[` `]` `{` `}` in ticket section content before `JevixFilter` |
| `OnSiteRefresh` | refreshes the `default/tickets3` cache group |
| `OnDocFormSave` | for a ticket, clears the feed cache (`tickets3/latest.tickets3`); for a section, restores escaped brackets in content and refreshes the context resource cache |
| `OnPageNotFound` | redirects by section URI to a published ticket (FURL and section URI template). An unpublished ticket is replaced by `tickets3.unpublished_ticket_page` with status 403 if the id is not `0` |
| `OnLoadWebDocument` | guest cookie and profile `visitedon` (view counting does not happen here) |
| `OnWebPageComplete` | counts ticket views, including guests when `tickets3.count_guests` is enabled |
| `OnUserSave` | for a new user, creates an empty author profile if it does not exist yet |
| `OnEmptyTrash` | deletes threads, files, votes, favorites, views, author actions, and totals of removed tickets |
| `OnResourceDuplicate` | regenerates the URI of a ticket copy |
| `OnWebPagePrerender` | replaces escaped `[` `{` in HTML |

## Component events

Connect handlers to system events of the `Tickets3` service (**System settings** → system events). Full list:

- comments: `OnBeforeCommentSave` / `OnCommentSave`, `On*CommentPublish`, `On*CommentUnpublish`, `On*CommentDelete`, `On*CommentUndelete`, `On*CommentRemove`;
- threads: `On*TicketThreadClose`, `On*TicketThreadOpen`, `On*TicketThreadDelete`, `On*TicketThreadUndelete`, `On*TicketThreadRemove`;
- votes: `OnBeforeTicketVote` / `OnTicketVote`, `OnBeforeCommentVote` / `OnCommentVote`;
- stars: `On*TicketStar`, `On*TicketUnStar`, `On*CommentStar`, `On*CommentUnStar` (`*` is `OnBefore` and without it).
