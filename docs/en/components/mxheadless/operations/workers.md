---
title: Workers
description: CLI webhook worker and audit-prune for mxHeadless
---

# Workers

The CLI worker drains the webhook outbox. Run it on a schedule in production.

## Webhook worker

```bash
php /path/to/modx/core/components/mxheadless/bin/webhook-worker.php --limit=50
```

| Option | Default | Description |
| --- | --- | --- |
| `--limit=N` | `mxheadless_webhook_worker_limit` or `50` | Max deliveries per run |

Output: `Processed 3 webhook(s)`. Exit code `0` on success, `1` if MODX failed to boot.

### Cron (every minute)

```cron
* * * * * www-data flock -n /tmp/mxheadless-webhook.lock php /var/www/modx/core/components/mxheadless/bin/webhook-worker.php --limit=50 >> /var/log/mxheadless-webhook.log 2>&1
```

Replace the user and paths with those of your server. `flock -n` prevents a new run from overlapping a long previous one: the package has no atomic claim for deliveries (`SELECT ... FOR UPDATE` or a `claim`), so two parallel worker runs can send the same deliveries twice. If `flock` is unavailable, use the systemd timer below or an external scheduler that guarantees no overlap.

### systemd timer

`/etc/systemd/system/mxheadless-webhook.service`:

```ini
[Unit]
Description=mxHeadless webhook outbox worker
After=network.target

[Service]
Type=oneshot
User=www-data
WorkingDirectory=/var/www/modx
ExecStart=/usr/bin/php core/components/mxheadless/bin/webhook-worker.php --limit=50
```

`/etc/systemd/system/mxheadless-webhook.timer`:

```ini
[Unit]
Description=Run mxHeadless webhook worker every minute

[Timer]
OnBootSec=1min
OnUnitActiveSec=1min
AccuracySec=1s

[Install]
WantedBy=timers.target
```

```bash
sudo systemctl enable --now mxheadless-webhook.timer
```

The `Type=oneshot` unit runs one worker pass; the timer does not start the next pass until the previous one has finished.

## Audit prune

When `mxheadless_audit_enabled=true`, run daily:

```bash
php /path/to/modx/core/components/mxheadless/bin/audit-prune.php --days=30
```

Only the `--days=N` form with the equals sign is supported; the separate-argument form `--days 30` is ignored. Without `--days`, it uses `mxheadless_audit_retention_days` (default 90). There is no separate `--batch` flag: deletion runs as a single query. See [Audit log](audit-log).

## Requirements

- mxHeadless package installed, MODX boots from the bin scripts
- PSR-18 client in `$modx->services`
- Subscriber URL reachable from the MODX host; by default only public http(s) addresses are allowed, localhost/private IPs require `mxheadless_webhook_allow_private_urls=true` (dev only)

## Monitoring

- Growing `pending` count in `mxheadless_webhook_deliveries`
- `failed` rows after `mxheadless_webhook_max_attempts` is exhausted
- Worker log shows `Processed 0` while mutations keep happening

The worker picks rows with status `pending` whose `next_attempt_on` is empty or already due, sorts them by `created_on`, and cuts the result to `--limit`. Deliveries postponed by backoff stay out of the selection until their `next_attempt_on` is reached.

## See also

- [Webhooks](/components/mxheadless/operations/webhooks)
- [ISR revalidation](isr-revalidation)
