---
title: TicketComments
description: Comment thread and add-comment form
---

# TicketComments

Outputs a comment thread and the add-comment form. Works with tickets and with any MODX resource.

**Call uncached:** `[[!TicketComments]]`.

Multiple threads can be placed on one page: set different `&thread=` values. The snippet wraps each one in `<div class="comments-thread" id="...">`. The `.comments-tpanel` panel relies on classes, not IDs.

If you call `TicketComments` twice on the same page, the second call must differ by at least one parameter (for example, a different `&thread=` or `&instance=`), otherwise MODX may return the result of the first call.

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&thread** | `resource-[[*id]]` | Comment thread name |
| **&threadUrl** | | Absolute URL for navigating to a comment from the manager. Used when commenting objects that are not resources |
| **&fields** | | Extra form fields: JSON array of objects. Supported types: `text`, `textarea`, `number`, `rating`, `checkbox`. A field can have `name`, `label`, `type`, `required`, `min`, `max`. Values are saved in comment `properties` |
| **&tree** | `1` | `1` reply tree, `0` flat list with `limit`/`offset` pagination |
| **&depth** | `0` | Max nesting depth (`0` means no limit when `tree=1`) |
| **&maxComments** | `0` | Upper bound for tree mode: show the last N comments (missing ancestors are loaded to preserve nesting). `0` means no limit |
| **&sortby** | `TicketComment.id` | Sort field |
| **&sortdir** | `ASC` | `ASC` or `DESC` |
| **&limit** | `0` | Comment limit. `0` means all |
| **&offset** | `0` | Selection offset |
| **&where** | | Extra conditions in JSON |
| **&fastMode** | `1` (forced) | Only DB values, no unprocessed MODX tags |
| **&outputSeparator** | line break | Separator between comments |
| **&instance** | | Suffix for IDs of multiple threads on one page. Empty value assigns `-2`, `-3` suffixes automatically |
| **&toPlaceholder** | | Placeholder name instead of output |
| **&separatePlaceholder** | `0` | `1`: form into `{toPlaceholder}_form`, list into `{toPlaceholder}_thread` |
| **&formBefore** | `0` | Form before the comment list |
| **&pollInterval** | from `tickets3.comment_poll_interval` | Polling interval for new comments in seconds for an authenticated user. `0` disables polling |
| **&showLog** | `0` | pdoFetch log for `mgr` session |
| **&showUnpublished** | `0` | Show unpublished comments |
| **&allowGuest** | `0` | Allow comments without authentication |
| **&allowGuestEdit** | `1` | Allow guests to edit their own comments |
| **&allowGuestEmails** | `0` | Send reply emails to guests |
| **&requiredFields** | `name,email` | Required guest form fields |
| **&autoPublish** | `1` | Publish comments from authenticated users without moderation |
| **&autoPublishGuest** | `1` | Publish guest comments without moderation |
| **&enableCaptcha** | `1` | Captcha for guests |
| **&minCaptcha** | `1` | Minimum in arithmetic captcha |
| **&maxCaptcha** | `10` | Maximum in arithmetic captcha |
| **&allowFiles** | `0` | File uploads in comments |
| **&source** | `0` | Media source ID, otherwise `tickets3.source_default` |
| **&gravatarIcon** | `mm` | Gravatar fallback |
| **&gravatarSize** | `24` | Avatar size |
| **&gravatarUrl** | `https://www.gravatar.com/avatar/` | Gravatar URL |
| **&tplComments** | `tpl.Tickets3.comment.wrapper` | Thread wrapper. The `[[+total]]` placeholder takes the counter from `TicketThread` |
| **&tplCommentForm** | `tpl.Tickets3.comment.form` | Form for authenticated users |
| **&tplCommentFormGuest** | `tpl.Tickets3.comment.form.guest` | Form for guests |
| **&tplCommentAuth** | `tpl.Tickets3.comment.one.auth` | Single comment (authenticated) |
| **&tplCommentGuest** | `tpl.Tickets3.comment.one.guest` | Single comment (guest) |
| **&tplCommentDeleted** | `tpl.Tickets3.comment.one.deleted` | Deleted comment |
| **&tplLoginToComment** | `tpl.Tickets3.comment.login` | Login requirement |
| **&tplCommentEmailOwner** | `tpl.Tickets3.comment.email.owner` | Email to ticket author |
| **&tplCommentEmailReply** | `tpl.Tickets3.comment.email.reply` | Email to reply author |
| **&tplCommentEmailSubscription** | `tpl.Tickets3.comment.email.subscription` | Email to thread subscriber |
| **&tplCommentEmailBcc** | `tpl.Tickets3.comment.email.bcc` | BCC to admins |
| **&tplCommentEmailUnpublished** | `tpl.Tickets3.comment.email.unpublished` | Email about an unpublished comment |
| **&tplFiles** | `tpl.Tickets3.comment.form.files` | File uploader block |
| **&tplFile** | `tpl.Tickets3.form.file` | File row |
| **&tplImage** | `tpl.Tickets3.form.image` | Image row |
| **&validate** | | FormIt rules for the `text` field. See [TicketFormit](/en/components/tickets3/ticketformit) |
| **&customValidators** | | Validator snippets. Tickets3 does not read this key and passes the whole config to FormIt |

## Examples

### Standard call

::: code-group

```fenom
{'!TicketComments' | snippet}
```

```modx
[[!TicketComments]]
```

:::

### Guests and moderation

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'allowGuest' => 1,
  'autoPublishGuest' => 0,
]}
```

```modx
[[!TicketComments? &allowGuest=`1` &autoPublishGuest=`0`]]
```

:::

### Flat list

`` &tree=`0` `` disables reply tree; nesting is not built in DOM. Pagination uses `&limit` and `&offset`.

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'tree' => 0,
  'limit' => 20,
  'offset' => 0,
]}
```

```modx
[[!TicketComments? &tree=`0` &limit=`20` &offset=`0`]]
```

:::

### With file uploads and no guests

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'allowFiles' => 1,
  'allowGuest' => 0,
  'autoPublish' => 1,
]}
```

```modx
[[!TicketComments?
  &allowFiles=`1`
  &allowGuest=`0`
  &autoPublish=`1`
]]
```

:::

### Second thread on a page

Each thread is wrapped in `<div class="comments-thread" id="...">` and has its own `&thread=`.

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'thread' => 'sidebar-' ~ $_modx->resource.id,
]}
```

```modx
[[!TicketComments? &thread=`sidebar-[[*id]]`]]
```

:::

### Comments for a regular resource

`TicketComments` works with any `modDocument`. Set the thread name and URL:

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'thread' => 'news-' ~ $_modx->resource.id,
  'threadUrl' => $_modx->makeUrl($_modx->resource.id, '', '', 'full'),
]}
```

```modx
[[!TicketComments?
  &thread=`news-[[*id]]`
  &threadUrl=`[[++site_url]][[*uri]]`
]]
```

:::

### Extra form fields

The `&fields` parameter adds custom fields to the comment form (for example, a review rating and pros/cons). Fields are defined as a JSON array. Values are validated on the server and saved in comment `properties`.

Supported field keys:

| Key | Required | Description |
| --- | --- | --- |
| `name` | yes | Field name. A safe name is used in HTML and storage (Latin letters, digits, `_`, `-`) |
| `label` | no | Label above the field |
| `type` | no | `text` (default), `textarea`, `number`, `rating`, `checkbox` |
| `required` | no | Required field |
| `min` | no | Minimum for `number`/`rating` |
| `max` | no | Maximum for `number`/`rating` |

Example: a review with rating, pros, cons, and text:

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'fields' => '[
    {"name":"rating","label":"Rating","type":"rating","required":true,"min":1,"max":5},
    {"name":"advantage","label":"Pros","type":"text"},
    {"name":"disadvantage","label":"Cons","type":"text"},
    {"name":"comment","label":"Comment","type":"textarea"}
  ]'
]}
```

```modx
[[!TicketComments?
  &fields=`[
    {"name":"rating","label":"Rating","type":"rating","required":true,"min":1,"max":5},
    {"name":"advantage","label":"Pros","type":"text"},
    {"name":"disadvantage","label":"Cons","type":"text"},
    {"name":"comment","label":"Comment","type":"textarea"}
  ]`
]]
```

:::

#### Where form fields are rendered

In form chunks (`tpl.Tickets3.comment.form`, `tpl.Tickets3.comment.form.guest`), the `{$fields}` placeholder renders them. Default chunks already include it. If you use a custom form chunk, add it:

```fenom
<div class="comment-form__extra-fields">
    {$fields}
</div>
```

#### How to output values in a comment

Values are available in comment chunks (`tpl.Tickets3.comment.one.auth`, `tpl.Tickets3.comment.one.guest`) as `properties` fields.

```fenom
{if $properties.rating?}
    <div class="comment__rating">Rating: {$properties.rating} / 5</div>
{/if}
{if $properties.advantage?}
    <div class="comment__advantage"><strong>Pros:</strong> {$properties.advantage}</div>
{/if}
{if $properties.disadvantage?}
    <div class="comment__disadvantage"><strong>Cons:</strong> {$properties.disadvantage}</div>
{/if}
{if $properties.comment?}
    <div class="comment__extra-text">{$properties.comment}</div>
{/if}
```

For optional fields, check the value with `{if $properties.name?}`. Old comments without these fields will keep rendering as before.
