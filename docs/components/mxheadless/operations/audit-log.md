---
title: Audit log
description: Журнал обращений mxheadless_api_log и prune
---

# Audit log

| Ключ | По умолчанию |
| --- | --- |
| `mxheadless_audit_enabled` | `false` |
| `mxheadless_audit_retention_days` | `90` |
| `mxheadless_audit_log_get` | `false` |

Таблица `{prefix}mxheadless_api_log`: `request_id`, `identity_key`, `api_key_id`, `method`, `path`, `context_key`, `status_code`, `duration_ms`, `created_on`.

В таблицу не попадают тела запросов и ответов, `Authorization`, cookies, query string и IP-адрес клиента. IP используется только для rate limit.

GET-запросы логируются только при `mxheadless_audit_log_get=true`.

## Prune

```bash
php core/components/mxheadless/bin/audit-prune.php --days=90
```

Без `--days` берётся `mxheadless_audit_retention_days`. Ставьте в cron. Справка по ключам: `--help`.

```text
Removed 128 audit row(s) older than 90 day(s)
```

## См. также

- [Workers](workers) — cron для `audit-prune.php`.
- [Системные настройки](../settings) — ключи `mxheadless_audit_*`.
- [Webhooks](webhooks).
