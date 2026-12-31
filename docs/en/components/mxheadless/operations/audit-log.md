---
title: Audit log
description: mxheadless_api_log access log and prune
---

# Audit log

| Key | Default |
| --- | --- |
| `mxheadless_audit_enabled` | `false` |
| `mxheadless_audit_retention_days` | `90` |
| `mxheadless_audit_log_get` | `false` |

Table `{prefix}mxheadless_api_log`: `request_id`, `identity_key`, `api_key_id`, `method`, `path`, `context_key`, `status_code`, `duration_ms`, `created_on`.

The table does not store request or response bodies, `Authorization`, cookies, the query string, or the client IP address. The IP is used only for rate limiting.

GET requests are logged only when `mxheadless_audit_log_get=true`.

## Prune

```bash
php core/components/mxheadless/bin/audit-prune.php --days=90
```

Without `--days`, it uses `mxheadless_audit_retention_days`. Schedule it in cron. For the list of flags, run `--help`.

```text
Removed 128 audit row(s) older than 90 day(s)
```

## See also

- [Workers](workers) — cron for `audit-prune.php`.
- [System settings](../settings) — the `mxheadless_audit_*` keys.
- [Webhooks](webhooks).
