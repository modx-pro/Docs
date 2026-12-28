---
title: System settings
description: tickets3 namespace keys in MODX
---

# System settings

**System settings** → filter by namespace `tickets3`. For most keys, the DB name matches `[[++tickets3.<name>]]`. Two tree icon keys are stored without the `tickets3.` prefix.

![System settings for the tickets3 namespace](/components/tickets3/screenshots/settings-namespace.png)

## Main (`tickets3.main`)

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `mgr_tree_icon_tickets3section` | text | `icon icon-comments-o` | Icon for a ticket section in the resource tree. |
| `mgr_tree_icon_ticket` | text | `icon icon-comment-o` | Icon for a ticket in the resource tree. |
| `tickets3.date_format` | text | `%d.%m.%y <small>%H:%M</small>` | Date format in ticket markup. |
| `tickets3.enable_editor` | boolean | `1` | Built-in vanilla editor on the frontend for tickets and comments. |
| `tickets3.mentions` | boolean | `0` | User suggestions on `@` input and `@username` linkification in comments and tickets. |
| `tickets3.frontend_css` | text | `[[+cssUrl]]web/default.css` | Path to the styles file. Set your own styles here or clear the parameter and load them manually in the site template. |
| `tickets3.frontend_js` | text | `[[+jsUrl]]web/default.js` | Path to the scripts file. Set your own scripts here or clear the parameter and load them manually in the site template. |
| `tickets3.source_default` | media source | `0` | Default media source for ticket file uploads. |

## Ticket section (`tickets3.section`)

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets3.section_content_default` | textarea | `` | Content of a new ticket section. |
| `tickets3.section_id_as_alias` | boolean | `0` | New section alias: its id instead of a generated name. |

## Ticket (`tickets3.ticket`)

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets3.editor_config.ticket` | textarea | `{onTab: {keepDefault:false, replaceWith:"    "},         mar...` | JSON array for the built-in editor: `markupSet` (`openWith`/`closeWith`, `multiline`, `blockWith`, `replaceWith` with `[![label:!:default]!]` prompts, `key`, `dropMenu`) and `onTab`. Button part values can be functions (built-in editor only). |
| `tickets3.default_template` | template | `` | Default template for new tickets. Used in the manager and when creating a ticket from the frontend. |
| `tickets3.private_ticket_page` | number | `0` | MODX resource ID to send a user to when they have no permission to view a private ticket. |
| `tickets3.gallery3x_sync` | boolean | `0` | If enabled and Gallery3x is installed, ticket and comment files appear in the ticket gallery. Images go to `gallery3x_files`, other files to `gallery3x_attachments`. Removing a file in the form disables the Gallery3x record. |
| `tickets3.unpublished_ticket_page` | number | `0` | MODX resource ID to show when an unpublished ticket is requested. |
| `tickets3.ticket_max_cut` | number | `1000` | How many characters without tags can be saved without a cut tag. |
| `tickets3.count_guests` | boolean | `0` | Count page views by all site visitors, not only authenticated ones. This view counter is easy to inflate. |
| `tickets3.auto_introtext` | boolean | `1` | If enabled, an empty introtext is filled from ticket content: text before `<cut/>` or the full content. |
| `tickets3.autocut_text_length` | number | `0` | Works together with `tickets3.auto_introtext`. If the text has no `<cut/>` tag, an empty introtext is filled with the first N characters, and a frontend ticket longer than `tickets3.ticket_max_cut` is saved without requiring a cut. `0` keeps the cut tag required. |
| `tickets3.max_files_upload` | number | `0` | How many files a user can attach to a ticket. `0` means no limit. |
| `tickets3.disable_jevix_default` | boolean | `0` | Enables or disables the “Disable Jevix” option by default for new tickets. |
| `tickets3.process_tags_default` | boolean | `0` | Enables or disables the “Process MODX tags” option by default for new tickets. |
| `tickets3.ticket_show_in_tree_default` | boolean | `0` | All created tickets are visible in the resource tree. |
| `tickets3.ticket_isfolder_force` | boolean | `0` | Forces the `isfolder` parameter for tickets. |
| `tickets3.ticket_hidemenu_force` | boolean | `0` | Forces the `hidemenu` parameter for tickets. |
| `tickets3.ticket_id_as_alias` | boolean | `0` | Created manually. If the key exists, a new ticket gets the old address pattern: `%id` or `%alias`, then `/` when `tickets3.ticket_isfolder_force` is enabled, otherwise `%ext`. |

### `editor_config.*` format

Both editor settings accept an object with `markupSet` (buttons) and `onTab`. This is the built-in Tickets3Editor format (not markItUp).

Example with a dropdown menu and a function:

```js
{
  onTab: {keepDefault: false, replaceWith: "    "},
  markupSet: [
    {name: "Bold", className: "btn-bold", key: "B", openWith: "<b>", closeWith: "</b>"},
    {name: "Link", className: "btn-link", openWith: "<a href=\"[![Link:!:http://]!]\">", closeWith: "</a>"},
    {name: "Colors", className: "btn-colors", dropMenu: [
      {name: "Red", openWith: "<span style=\"color:red\">", closeWith: "</span>"},
      {name: "Blue", openWith: "<span style=\"color:blue\">", closeWith: "</span>"}
    ]},
    {name: "Date", className: "btn-date", replaceWith: function(markItUp) {
      return new Date().toLocaleDateString();
    }}
  ]
}
```

Supported:

- `openWith` / `closeWith` / `replaceWith` — strings to wrap or replace selection.
- `multiline`, `openBlockWith`, `closeBlockWith` — block application.
- `[![label:!:default]!]` — asks the user for a value (built-in popup, not `window.prompt()`).
- `key` — keyboard shortcut.
- `dropMenu` — dropdown list of items with the same `openWith/closeWith/replaceWith` rules.
- A function value for a button part (for example, `openWith` or `replaceWith`) — executed in the browser, result is converted to a string.

`dropMenu` and function values work only in the built-in Tickets3 editor.

## Comment (`tickets3.comment`)

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets3.editor_config.comment` | textarea | `{onTab: {keepDefault:false, replaceWith:"    "},         mar...` | JSON array for the built-in editor: `markupSet` (`openWith`/`closeWith`, `multiline`, `blockWith`, `replaceWith` with `[![label:!:default]!]` prompts, `key`, `dropMenu`) and `onTab`. Button part values can be functions (built-in editor only). |
| `tickets3.snippet_prepare_comment` | text | `` | Snippet that processes a comment. It overrides default processing and is called in the `Tickets3` class, so it has access to this class methods and variables. |
| `tickets3.comment_edit_time` | number | `600` | Time in seconds during which a user can edit their own comment. |
| `tickets3.comment_poll_interval` | number | `0` | Interval in seconds for requesting new comments for an authenticated visitor. `0` disables polling. The `pollInterval` snippet property of `TicketComments` overrides this value. |
| `tickets3.antispam_guest_honeypot` | boolean | `0` | Adds a hidden field to the guest comment form. A filled field discards the comment without saving it. |
| `tickets3.antispam_guest_limit` | number | `0` | How many guest comments one IP or one session can save within the window. `0` disables the limit. |
| `tickets3.antispam_guest_window` | number | `600` | Limit window in seconds. |
| `tickets3.clear_cache_on_comment_save` | boolean | `0` | Clear ticket cache when comments are created, edited, or deleted. Needed if `TicketComments` is called cached. |

## Email notifications (`tickets3.mail`)

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets3.mail_from` | text | `` | Notification sender address. If empty, `emailsender` is used. |
| `tickets3.mail_from_name` | text | `` | Notification sender name. If empty, `site_name` is used. |
| `tickets3.mail_queue` | boolean | `0` | Use a message queue instead of sending emails immediately. When enabled, add `core/components/tickets3/cron/mail_queue.php` to cron. |
| `tickets3.mail_bcc` | text | `1` | Comma-separated admin IDs that receive messages about new tickets and comments. |
| `tickets3.mail_bcc_level` | number | `2` | Admin notification levels: `0` disabled, `1` new tickets only, `2` tickets and comments. Recommended level: `2`. |

## Author rating (`tickets3.rating`) {#rating}

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets3.rating_ticket_default` | number | `10` | Points to the author for a new ticket. |
| `tickets3.rating_comment_default` | number | `1` | Points for a new comment. |
| `tickets3.rating_view_default` | number | `0.1` | Points for a ticket view. |
| `tickets3.rating_vote_ticket_default` | number | `1` | Points to the author when a ticket receives a vote. |
| `tickets3.rating_vote_comment_default` | number | `0.2` | Points to the author when a comment receives a vote. |
| `tickets3.rating_star_ticket_default` | number | `3` | Points to the author when a ticket is added to favorites. |
| `tickets3.rating_star_comment_default` | number | `0.6` | Points to the author when a comment is added to favorites. |
