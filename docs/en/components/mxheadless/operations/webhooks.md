---
title: Webhooks
description: Subscriptions, worker, and event delivery in mxHeadless
---

# Webhooks

After create/update/delete, mxHeadless enqueues events in the outbox. Delivery runs via CLI worker.

```mermaid
flowchart LR
  API[API mutation] --> OB[Outbox]
  OB --> W[webhook-worker.php]
  W --> POST[POST JSON to subscriber]
  POST -->|retry| W
```

## Core events

`resources.created`, `resources.updated`, `resources.deleted`, and `{name}.*` analogs for generic objects.

## Subscribe

```bash
php core/components/mxheadless/bin/webhook-subscribe.php \
  --name=isr \
  --url=https://frontend.example/api/revalidate \
  --events=resources.created,resources.updated,resources.deleted \
  --secret=YOUR_HMAC_SECRET
```

Without `--events=` the script subscribes to the three resource events: `resources.created`, `resources.updated`, `resources.deleted`. An explicit empty `--events=` gives `*` (all events). Matching is strict: an exact event name or the literal `*`; prefix patterns such as `resources.*` are not supported and a subscription using them receives nothing.

Tables: `mxheadless_webhook_subscriptions`, `mxheadless_webhook_deliveries`.

## Worker

```bash
php core/components/mxheadless/bin/webhook-worker.php --limit=50
```

Default `--limit` from `mxheadless_webhook_worker_limit`. Schedule on cron every minute.

## Delivery

POST JSON to subscriber URL:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `User-Agent` | `MxHeadless-Webhook/1.0` |
| `X-MxHeadless-Event` | event type |
| `X-MxHeadless-Delivery-Id` | delivery id |
| `X-MxHeadless-Signature` | `sha256=...` when secret is set |

Retries: the pause grows exponentially, at most `mxheadless_webhook_max_attempts` (5), then `failed`.

## SSRF

By default blocks localhost, private IP, `.local`/`.test`. For development: `mxheadless_webhook_allow_private_urls=true` (also relaxes TLS verification).

## Payload (v1)

```json
{
  "id": "...",
  "type": "resources.updated",
  "created_at": "...",
  "data": {
    "object": "resources",
    "action": "updated",
    "id": 12,
    "context": "web",
    "uri": "about",
    "parent": 0
  },
  "meta": {
    "revalidate": []
  }
}
```

Cron and systemd for the worker: [Workers](workers). `meta.revalidate` tags for Next.js and Nuxt: [ISR revalidation](isr-revalidation).
