---
title: Troubleshooting
description: Common mxHeadless failures and what to check
---

# Troubleshooting

## 404 on `/api/v1`

- Friendly URLs and rewrite to `index.php`
- `mxheadless_api_prefix` is the base before `/v1` (default `/api`); the `v1` segment is appended automatically, so the value `/api/v1` produces the path `/api/v1/v1`
- mxHeadless plugin is active
- Fallback without rewrite: `/assets/components/mxheadless/api.php?route=/v1/health` (or `?path=/v1/health`)

## 503 `service_disabled`

`mxheadless_enabled=false`. In this mode only `GET /health` and discovery (`GET /api/v1`) are available; all other routes return `503 service_disabled`.

## 401 / 403

- Protected route needs credentials
- `scope_denied` is returned for any authorization failure: missing scope, object or context permissions, preview access, and also a failed CSRF check
- Invalid or revoked key → `invalid_token`

## 429

Rate limit. Check `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `Retry-After` in seconds. Raise the global or per-key limit. Verify trusted proxies (otherwise everyone behind the LB shares one IP).

## 409 `idempotency_conflict`

Returned when a repeated `Idempotency-Key` carries a different body, or when the same key is processed concurrently. The key is accepted only for `POST`, must be 1–128 characters from `[A-Za-z0-9._:-]`. Change the key or send the same body. An invalid key format (length or characters) is rejected earlier and returns `422 validation_failed`, not `409`.

## 422

Unknown field/filter/sort, bad JSON, `page`+`offset` together, max_fields exceeded.

## 413 / 414

- `413` — request body is larger than `mxheadless_max_body_bytes` (1 MB by default).
- `414` — path is longer than `mxheadless_max_uri_bytes` (2048 bytes).

Both errors are returned without a `code` field; they are not `422`.

## CORS not working

- `mxheadless_cors_enabled=true` and the SPA origin is in `mxheadless_cors_allowed_origins`
- Do not combine `*` with `mxheadless_cors_allow_credentials=true`
- Preflight `OPTIONS` reaches MODX (rewrite, not blocked by WAF)
- Compare the origin with `data.cors` in discovery (`GET /api/v1`)
- With CORS disabled, cross-origin fetch from the browser fails on the client: expected, not "open access"

Details: [CORS](/components/mxheadless/configuration/cors).

## Webhooks not firing

- Worker in cron
- URL passes the SSRF check
- Subscription is active
- The event list contains exact names or `*`. Prefixes such as `resources.*` are not supported; a subscription using them receives nothing
- Check `mxheadless_webhook_deliveries`: status, `attempts`, `last_error`, `next_attempt_on`

## CSRF on POST from mgr

Send `X-CSRF-Token`. Bearer API keys do not need CSRF.

## Frontend did not update after an admin edit

Events and webhooks are emitted only for mutations through the mxHeadless API. The package plugin listens on a single `OnHandleRequest`; it has no `OnResourceSave` listener. Editing a resource in the admin does not invalidate the mxHeadless cache or the frontend cache.

What to do: edit through the API, attach your own plugin to `OnResourceSave` that calls your revalidate handler, or clear the cache manually. Details: [ISR revalidation](isr-revalidation).

## Logs

Enable `mxheadless_debug` temporarily on staging only. For the audit log, see [audit-log](audit-log).
