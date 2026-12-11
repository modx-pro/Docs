# Subscriptions

The **Subscriptions** tab is where you create newsletters, manage subscribers, and trigger sends.

Open **Components → Sendex** → **Subscriptions**.

## Creating a newsletter

- Click **Create**, fill in the form, and save

![Creating a newsletter](https://file.modx.pro/files/2/a/f/2af549ef2d714b69e4369fda479de69e.png)

### Newsletter fields

| Field | Required | Description |
| --- | --- | --- |
| **Name** | yes | Name in the manager |
| **Template** | yes | MODX template for the letter body |
| **Email subject** | no | Subject line |
| **From email** | no | From address |
| **Reply-to email** | no | Reply-To |
| **Sender name** | no | Display name |
| **Enabled** | no | Whether the newsletter is active |
| **Description** | no | Text in the subscribe form |
| **Image** | no | Newsletter image URL |

![Creating a newsletter](https://file.modx.pro/files/a/3/0/a3059d34688e43b4c4c17dc0a750c930.png)

Without `&showInactive=1` the snippet does not show an inactive newsletter on the site.

On save the manager validates the fields before writing. The name must be non-empty after trimming whitespace and at most 100 characters. The template must be a positive integer ID (`-5`, `0.5`, and `7.5` are rejected). The From and Reply-To addresses must be valid emails of at most 191 characters. An invalid value returns a processor error instead of being silently truncated or stored.

## Grid actions

| Action | Description |
| --- | --- |
| **Edit** | Edit fields and subscribers |
| **Enable / Disable** | Toggle `active` |
| **Send to subscribers** | Build the queue and send to all subscribers immediately |
| **Remove** | Delete the newsletter and related queue rows (cascade) |

Sending skips inactive and blocked MODX users (`user_id > 0`).

**Send to subscribers** calls `addQueues()` and sends the queue in batches via `flush()`: the grid shows progress and a **Cancel** button (cancel stops after the current batch). For thousands of recipients build the queue separately and use cron — see [Email queue](queue#manager-send-vs-cron).

## Subscribers

Open a newsletter → **Subscribers** tab.

![Adding subscribers manually](https://file.modx.pro/files/a/5/b/a5b5bc9a4020110a51853f073ad71e48.png)

![Subscribers](https://file.modx.pro/files/2/c/6/2c6b4a5878e3ba8cca8582ef0665a79e.png)

### Add one user

Pick a MODX user from the dropdown. Only users with a profile email are listed.

![Subscribers](https://file.modx.pro/files/3/f/b/3fb80280c1ca094329af7cac814a185a.png)

![Subscribers](https://file.modx.pro/files/e/f/7/ef782c213e39f644f76ab716ba187663.png)

### Add a group

On the **Subscribers** tab, pick a MODX user group. Only **active** users that meet all conditions are added:

- Profile exists (`modUserProfile`, inner join);
- `Profile.blocked = false`;
- email is present and valid.

Users without a Profile are not selected. An empty or invalid email produces an error with the username. The bulk operation fires **neither** `sxOnBeforeSubscribe` **nor** `sxOnSubscribe` for each row.

::: info
To log every row on bulk subscribe use a `subscribe()` loop via [PHP API](../integration/api), not the manager group button.
:::

### Remove a subscriber

Context menu → **Remove**. Calls `unSubscribe` with source `mgr` and fires unsubscribe events.

## Export subscribers

The **Export** button on the subscribers tab downloads CSV via the manager connector (not a public URL). Export requires the `sendex_export` permission (for a policy without installed Sendex permissions the legacy fallback `edit_document` applies, see below). Without that permission the button is hidden.

The file contains a header row and a BOM for Excel. The manager requests rows in chunks (up to 1000 per request, at most 5000 per export), so a large download does not load the whole list into memory at once. Phone numbers with a `+` prefix are written as Excel text cells with a leading tab, so the plus survives. Cells that look like spreadsheet formulas (including values with leading whitespace) are neutralized with a prefix.

Export columns: [`sendex_export_fields`](../settings#settings-from-the-package). Hide the button additionally with [`sendex_hide_export_button`](../settings#settings-from-the-package).

## Permissions

The package installs a `SendexPolicyTemplate` policy template with four permissions and a ready-to-use `SendexPolicy`. Assign `SendexPolicy` to a user group under **Users → User groups → Access policies**, or build your own policy from the template.

| Action | Permission | Fallback if the policy has no Sendex permission at all |
| --- | --- | --- |
| **Components → Sendex** menu and reads (newsletters, subscribers, queue) | `sendex_view` | `view_document` |
| Create, edit, and remove newsletters, subscribers, and queue rows | `sendex_manage` | `edit_document` |
| Send newsletters and queued email | `sendex_send` | `edit_document` |
| Export subscribers to CSV | `sendex_export` | `edit_document` |

::: info
While a user's policy carries no Sendex permission at all, processors fall back to MODX permissions: `view_document` for reads, `edit_document` for the rest. Existing managers therefore keep access on upgrade. Review the policies assigned to your groups after upgrading anyway. On install and upgrade the permissions are mapped onto existing manager policies that had Sendex access (Administrator groups receive all four). Groups that could send before keep `sendex_send`. Upgrades never overwrite manual changes to the `SendexPolicy` itself.
:::

## Related

- [Email queue](queue) — manual send and cron
- [Sendex snippet](../snippets/sendex) — site subscription
- [System settings](../settings) — export and email confirmation
