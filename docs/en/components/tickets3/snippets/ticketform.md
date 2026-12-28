---
title: TicketForm
description: Form for creating and editing a ticket from the frontend
---

# TicketForm

Form for creating and editing a ticket from the frontend. Only for authenticated users.

**Call uncached:** `[[!TicketForm]]`.

Editing: `&tid=` parameter or `?tid=` in the URL. On the creation page, `?parent=<id or alias>` preselects a section in the list. Deletion and restore are handled by `Tickets3::deleteTicket()`. Redirects are set by `&redirectDeleted` and `&redirectUnDeleted`.

Multiple forms can be placed on one page: IDs are made unique via `&instance` or automatically (`-2`, `-3`). Draft files stay with the form that uploaded them.

If you call `TicketForm` twice on the same page, the second call must differ by at least one parameter (for example, `&instance=\`2\``), otherwise MODX may return the result of the first call.

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&allowedFields** | `parent,pagetitle,content` | Fields the user can change, including TVs |
| **&requiredFields** | `parent,pagetitle,content` | Required fields |
| **&bypassFields** | | Fields not sanitized on save |
| **&parents** | | Section parent IDs comma-separated, `-id` excludes |
| **&depth** | `0` | Section tree traversal depth when building the list |
| **&resources** | | Section IDs comma-separated, `-id` excludes |
| **&context** | | Contexts for section search |
| **&sortby** | `pagetitle` | Section list sort field |
| **&sortdir** | `ASC` | Section sort direction |
| **&tid** | | Ticket ID for edit mode |
| **&redirectUnpublished** | `0` | Resource ID after saving an unpublished ticket |
| **&redirectTo** | `0` | Resource ID after publishing a new ticket. `0` and edit mode open the ticket itself |
| **&exclude** | | Section IDs comma-separated to hide from the list. When editing, the current section remains in the list |
| **&redirectDeleted** | `0` | Redirect after deletion |
| **&redirectUnDeleted** | `0` | Redirect after restore |
| **&allowDelete** | | Allow the delete button in edit form |
| **&instance** | | Suffix for IDs of multiple forms on one page. Empty value assigns `-2`, `-3` suffixes automatically |
| **&allowFiles** | `1` | File uploads for the ticket |
| **&source** | `0` | Media source ID, otherwise `tickets3.source_default` |
| **&tplFormCreate** | `tpl.Tickets3.form.create` | Create chunk |
| **&tplFormUpdate** | `tpl.Tickets3.form.update` | Edit chunk |
| **&tplPreview** | `tpl.Tickets3.form.preview` | Preview |
| **&tplSectionRow** | `@INLINE <option...>` | `<option>` row in the section list |
| **&tplTicketEmailBcc** | `tpl.Tickets3.ticket.email.bcc` | BCC about a new ticket |
| **&tplTicketEmailSubscription** | `tpl.Tickets3.ticket.email.subscription` | Email to a section subscriber |
| **&tplFiles** | `tpl.Tickets3.form.files` | Files block |
| **&tplFile** | `tpl.Tickets3.form.file` | File row |
| **&tplImage** | `tpl.Tickets3.form.image` | Image row |
| **&validate** | | FormIt rules. See [TicketFormit](/en/components/tickets3/ticketformit) |
| **&customValidators** | | Validator snippet names. Tickets3 does not read this key and passes the whole config to FormIt |

The section list in the form is filtered by the `section_add_children` policy on the resource. There is no snippet parameter to change this check.

## Examples

### Create a ticket

::: code-group

```fenom
{'!TicketForm' | snippet}
```

```modx
[[!TicketForm]]
```

:::

### Edit by ID

::: code-group

```fenom
{'!TicketForm' | snippet : ['tid' => 15]}
```

```modx
[[!TicketForm? &tid=`15`]]
```

:::

### Only selected sections and redirect after publish

::: code-group

```fenom
{'!TicketForm' | snippet : [
  'parents' => '5,12',
  'depth' => 2,
  'redirectTo' => 0,
  'redirectUnpublished' => 5,
]}
```

```modx
[[!TicketForm?
  &parents=`5,12`
  &depth=`2`
  &redirectTo=`0`
  &redirectUnpublished=`5`
]]
```

:::

`redirectTo=0` opens the ticket itself after a new ticket is published. For a draft, use `redirectUnpublished`.

### Edit link from a ticket template

::: code-group

```fenom
<a href="{'ticket-edit-page' | url}?tid={$id}">Edit</a>
```

```modx
<a href="[[~123? &tid=`[[*id]]`]]">Edit</a>
```

:::

Replace `123` with the ID of the page that contains `TicketForm`.
