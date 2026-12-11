---
title: System settings
---
# System settings

Component settings use namespace `sendex` and key prefix `sendex_`.

**Where to change:** **Manage → System settings**. Filter by namespace `sendex`.

On package upgrade existing values are **not overwritten**. Transport creates keys only on first install.

Two exceptions apply on upgrade:

- `sendex_csrf_protect`. The resolver enables the setting on every upgrade if it is off. To keep protection disabled, set it back to `0` after the upgrade.
- `sendex_confirm_rate_limit`. If the setting still holds the old default `0` and the service marker `sendex_confirm_rate_limit_adopted` is not set, the resolver sets `60` once and sets the marker. A manually configured value stays untouched. If you disabled the limit on purpose, check the value after the upgrade and set `0` again if needed. Later upgrades will not re-enable it because the marker records the one-time adoption.

## Settings from the package

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `sendex_export_fields` | textfield | `email` | CSV export columns, comma-separated: `id`, `user_id`, `email`, `username`, `fullname`, `phone`, `mobilephone` |
| `sendex_hide_export_button` | combo-boolean | `No` | Hide the export button in the manager. The button is also hidden for users without the `sendex_export` permission |
| `sendex_confirm_email` | combo-boolean | `Yes` | Guests must confirm subscription by email |
| `sendex_confirm_rate_limit` | textfield | `60` | Minimum interval (seconds) between confirmation emails. Windows apply separately per "email + newsletter" pair and per "IP address + newsletter" pair; `0` = off |
| `sendex_confirm_rate_limit_adopted` | combo-boolean | `No` | Service marker set by the upgrade resolver once the `60` default has been materialized. Do not edit manually |
| `sendex_csrf_protect` | combo-boolean | `Yes` | CSRF token for POST subscribe/unsubscribe forms on the site |
| `sendex_unsubscribe_require_confirm` | combo-boolean | `Yes` | A plain GET on an email unsubscribe link shows a confirmation form instead of unsubscribing at once |
| `sendex_queue_max_attempts` | numberfield | `5` | How many times a queue email is retried after a send error before its row is dropped with a log entry. `0` = unlimited attempts (not recommended) |
| `sendex_queue_limit` | numberfield | `100` | Batch size for sending: rows per cron run and per manager send request. An empty, zero, or negative value is treated as `100`, so the setting cannot make a run unbounded |
| `sendex_unsubscribe_page` | numberfield | `0` | Resource ID of the unsubscribe page for `[[+unsubscribe_url]]` links in letters; `0` = the site start page (`site_start`) |

### Email confirmation

With `sendex_confirm_email = Yes` the guest receives an activation email (chunk `tpl.Sendex.activate`). The link opens a confirmation form: the subscription completes after the form is submitted (POST). The link lifetime defaults to **30 minutes** (the `&linkTTL=1800` snippet parameter, in seconds).

The rate limit (`sendex_confirm_rate_limit`, default `60` seconds) runs in two windows: per "email + newsletter" pair and per "IP address + newsletter" pair. Sendex reads the visitor address from `$_SERVER['REMOTE_ADDR']` and does not trust `X-Forwarded-For`. Behind a reverse proxy or CDN, `REMOTE_ADDR` holds the proxy address, so all visitors share one IP window per newsletter. Restore the real client address in the web server (Apache `mod_remoteip`, nginx `real_ip` with `set_real_ip_from`), or raise or disable the limit.

With `sendex_confirm_email = No` the email is saved immediately without confirmation. Typos and spam signups are harder to catch. Enable it only as a deliberate tradeoff.

### CSRF

With `sendex_csrf_protect = Yes` forms get a hidden `sendex_csrf` field with a token. The token is checked for the `subscribe` and `unsubscribe` actions (normally POST forms). Email unsubscribe links with a `code` parameter are exempt.

For a guest without an active PHP session (for example with `anonymous_sessions=0`), the token lives in a signed double-submit cookie. That check needs the `site_id` setting in the MODX config. If `site_id` is missing or the cookie cannot be written, Sendex rejects the form and logs an error instead of passing the request unchecked.

### Email unsubscribe

With the default `sendex_unsubscribe_require_confirm = Yes`, a plain GET on an email unsubscribe link shows a confirmation form (chunk `tpl.Sendex.unsubscribe`). The subscriber is removed after the form is submitted. Mail scanners that open links in email automatically cannot unsubscribe the recipient in advance this way. Set the value to `No` to restore the old behavior: GET unsubscribes at once.

The `&sendex_unsubscribe_require_confirm` snippet parameter overrides the setting for a single widget. An empty parameter value means "use the system setting".

## Settings not in transport

The code reads these via `getOption`, but the package **does not create** them. Add manually if needed.

| Key | Code default | Description |
| --- | --- | --- |
| `sendex_core_path` | `{core_path}components/sendex/` | Path to component core |
| `sendex_assets_url` | `{assets_url}components/sendex/` | Component assets URL |

## Related MODX settings

Sendex falls back to MODX system settings for mail headers:

- `emailsender` — From when the newsletter has no `email_from`
- `site_name` — sender name when `email_from_name` is empty

## Snippet parameters vs system settings

Some snippet parameters override system settings per call:

| Snippet parameter | System setting |
| --- | --- |
| `&confirmEmail` | `sendex_confirm_email` |
| `&confirmRateLimit` | `sendex_confirm_rate_limit` |
| `&csrfProtect` | `sendex_csrf_protect` |
| `&sendex_unsubscribe_require_confirm` | `sendex_unsubscribe_require_confirm` |

An empty parameter value means "use the system setting".

Override CSRF for a single form:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'csrfProtect' => 1]}
```

```modx
[[!Sendex? &id=`1` &csrfProtect=`1`]]
```

:::

See [Sendex snippet](snippets/sendex).
