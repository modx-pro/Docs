---
title: Workers
description: CLI webhook worker и audit-prune для mxHeadless
---

# Workers

CLI worker сливает webhook outbox. В production запускайте по расписанию.

## Webhook worker

```bash
php /path/to/modx/core/components/mxheadless/bin/webhook-worker.php --limit=50
```

| Опция | По умолчанию | Описание |
| --- | --- | --- |
| `--limit=N` | `mxheadless_webhook_worker_limit` или `50` | Макс. доставок за запуск |

Вывод: `Processed 3 webhook(s)`. Код `0` при успехе, `1` если MODX не поднялся.

### Cron (каждую минуту)

```cron
* * * * * www-data flock -n /tmp/mxheadless-webhook.lock php /var/www/modx/core/components/mxheadless/bin/webhook-worker.php --limit=50 >> /var/log/mxheadless-webhook.log 2>&1
```

Подставьте пользователя и пути своего сервера. `flock -n` не даёт новому запуску наложиться на долгий предыдущий: в пакете нет атомарного захвата доставок (`SELECT ... FOR UPDATE` или `claim`), поэтому два параллельных запуска worker могут отправить одни и те же доставки повторно. Если `flock` недоступен, используйте systemd timer (ниже) или внешний планировщик с гарантией отсутствия пересечений.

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

Юнит `Type=oneshot` запускает один проход worker; timer не стартует следующий проход, пока предыдущий не завершился.

## Audit prune

При `mxheadless_audit_enabled=true` запускайте ежедневно:

```bash
php /path/to/modx/core/components/mxheadless/bin/audit-prune.php --days=30
```

Формат только `--days=N` (со знаком `=`); отдельный аргумент `--days 30` не читается. Без `--days` берётся `mxheadless_audit_retention_days` (по умолчанию 90). Отдельного флага `--batch` нет: удаление выполняется одним запросом. См. [Audit log](audit-log).

## Требования

- Пакет mxHeadless установлен, MODX инициализируется из bin
- PSR-18 client в `$modx->services`
- URL подписчика доступен с хоста MODX; по умолчанию разрешены только публичные http(s)-адреса, для localhost/private IP нужен `mxheadless_webhook_allow_private_urls=true` (только для dev)

## Мониторинг

- Рост `pending` в `mxheadless_webhook_deliveries`
- Строки `failed` после исчерпания `mxheadless_webhook_max_attempts`
- Лог worker: `Processed 0` при активных мутациях

Worker берёт записи со статусом `pending`, у которых `next_attempt_on` пуст или уже наступил, сортирует по `created_on` и режет по `--limit`. Доставки, отложенные backoff, в выборку не попадают, пока не подойдёт их `next_attempt_on`.

## См. также

- [Webhooks](/components/mxheadless/operations/webhooks)
- [ISR revalidation](isr-revalidation)
