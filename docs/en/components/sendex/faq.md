---
title: FAQ
description: Common Sendex questions — subscribe, confirm, queue, cron, MODX 3
---
# FAQ

## Site subscription

### Form is empty or missing

1. Snippet must be **uncached**: `[[!Sendex]]`, not `[[Sendex]]`
2. Newsletter ID in `&id=` exists and is **active** (or pass `&showInactive=1`)
3. Clear MODX cache after package install

### Guest does not receive confirmation email

1. `sendex_confirm_email` = **Yes** (default)
2. Check SMTP / MODX `emailsender`
3. Confirm link expires in **30 minutes** by default (the `&linkTTL` parameter). After expiry, subscribe again
4. Rate limit: `sendex_confirm_rate_limit` defaults to `60` seconds and throttles per "email + newsletter" pair and per "IP address + newsletter" pair. Behind a reverse proxy all visitors share one IP window. Restore the real client address in the web server or raise the limit (see [System settings](settings#email-confirmation))
5. Recipient spam folder

### Confirm link opens but subscription is not created

Opening the link (GET) does not create the subscription: it shows a confirmation form. The subscription completes after that form is submitted.

1. Submit the form on the landing page
2. Target page calls `[[!Sendex]]`
3. Landing snippet **without** `&widgetKey` (confirm/unsubscribe links omit `sendex_widget_key`)
4. Hash already used or expired (registry `/sendex/subscribe/`, lifetime from `&linkTTL`, 30 minutes by default)

### "Request check failed" on subscribe

CSRF protection is on by default: `sendex_csrf_protect = Yes`, and `&csrfProtect` defaults to enabled.

1. In a custom form add a hidden `sendex_csrf` field with the `[[+csrf_token]]` token.
2. For a guest without an active PHP session the token comes from a cookie. If a guest form is rejected, check the `site_id` setting in the MODX config: without it the signed cookie token cannot work, and Sendex logs the failure.
3. Disable for one form: `&csrfProtect=0`.
4. Disable site-wide: `sendex_csrf_protect=0`.

The resolver re-enables the setting on every upgrade, so check its value after upgrading. Email unsubscribe links with a `code` parameter do not require the token.

### Logged-in user still sees subscribe form

1. Profile email may match a guest row: merge may be pending. Refresh the page
2. Sendex plugin subscribed to `OnUserActivate` / `OnUserSave` (reinstall package on upgrade)

## Guest and MODX user

### Guest subscribed then registered — two rows?

No. **Merge** policy: on activation or user save guest rows with the same email get `user_id`. Unique `(newsletter_id, email)` prevents duplicates.

### Merge did not run

1. Profile email **exactly matches** guest subscription
2. Sendex plugin active on `OnUserActivate` and `OnUserSave`
3. `OnBeforeUserActivate` is **not used** on purpose: cancelled activation must not merge

## Queue and sending

### Emails are not sent

Check in order:

1. Queue has rows (**Components → Sendex → Email queue**)
2. Cron runs `php core/components/sendex/cron/send.php` from MODX root
3. `email_from` / `emailsender` set, newsletter template exists
4. MODX log — PHPMailer errors after `sxOnQueueSendFailed`
5. Hosting outbound mail limits

### Cron runs but queue does not shrink

1. Row in **claim** (`claimed_at`, `expires_at` +900 sec): another process may have claimed it
2. SMTP error: claim released, the row waits out a backoff pause (`attempts × 60` seconds, at most 3600) before it can be claimed again
3. Attempts exhausted: after `sendex_queue_max_attempts` attempts (default 5) the row is dropped from the queue with a log entry. The queue shrinks, but the email was not delivered
4. `sendex_queue_limit` (default 100): each run processes at most that many rows

### Send to subscribers vs Add to queue

| Action | What it does |
| --- | --- |
| **Send to subscribers** | `addQueues()` + immediate `flush()` |
| **Add to queue** | `addQueues()` only; send separately or via cron |

For large lists build the queue and flush via cron in batches.

## Manager and settings

### No access to Sendex in manager

The menu and reads require the `sendex_view` permission. The package installs a `SendexPolicy` policy on the `SendexPolicyTemplate` template: assign that policy to the user's group under **Users → User groups → Access policies**.

While a user has no Sendex permission at all, a fallback applies: `view_document` for reads, `edit_document` for the rest. If access broke after an upgrade, check the group's policy: on install and upgrade the permissions are mapped onto existing manager policies that had Sendex access, but review the result by hand (see [Subscriptions](interface/subscriptions#permissions)).

### No CSV export button

1. `sendex_hide_export_button` = **No**
2. User holds the `sendex_export` permission. The button hides without it even when the setting above is off. For a policy without Sendex permissions the `edit_document` fallback applies

## MODX 3

### Compatibility

Sendex 2.1.0-pl passes integration checks in CI on MODX 2.8.8 and 3.2.4. Models are global `sx*`, not `MODX\Revolution\sx*`. The manager menu uses `modAction` on MODX 2 and `namespace` + `action` on MODX 3. Phinx migrations create the DB schema on install and upgrade.

### `sxOn*` events not listed

Reinstall or upgrade Sendex; transport registers events. `invokeEvent` by name works even without UI registration.

## Related

- [Quick start](quick-start) — first setup
- [Email queue](interface/queue) — cron and claim
- [Events](integration/events) — hooks and plugin examples
- [System settings](settings) — all `sendex_*` keys
