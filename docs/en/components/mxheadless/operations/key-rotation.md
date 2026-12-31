---
title: Key rotation
description: API keys, OAuth clients, and webhook secrets in mxHeadless
---

# Key rotation

Rotate API keys, OAuth client secrets, and webhook secrets on a schedule or after a suspected leak.

## How mxHeadless stores secrets

| Secret | Storage |
| --- | --- |
| API key | `mxheadless_api_keys.secret_hash` (hashed with `password_hash()`); the original secret cannot be recovered |
| OAuth client | `mxheadless_oauth_clients.client_secret_hash` (hashed with `password_hash()`) |
| OAuth access token | `mxheadless_oauth_tokens.token_hash` |
| Webhook subscription | `mxheadless_webhook_subscriptions.secret` in plaintext |

The hash columns are named `secret_hash` and `client_secret_hash`; there is no `password_hash` column.

The webhook secret is readable in the database: it is copied into every `mxheadless_webhook_deliveries.secret` row and printed to stdout by `bin/webhook-subscribe.php`.

## API keys (`mxh_*`)

Format: `mxh_{lookupId}_{secret}`. In the database: `lookup_id`, `secret_hash`, scopes, and optional rate limits.

1. Create a new key with the same or tighter scopes ([API keys](/components/mxheadless/api-keys) or Manager).
2. Deploy the new secret to every consumer (CI, frontend server, integrations).
3. Confirm traffic uses the new key (`last_used_on` or audit log).
4. Revoke the old key (`revoked = 1`).

Do not revoke until every caller has switched.

After revoke, a Bearer token carrying the old secret degrades to anonymous: protected routes and mutations return `401 invalid_token`, while public GET endpoints (`resources`, `pages`, discovery, health) continue to be served as anonymous (`200`), including from cache. Cached responses may live until `mxheadless_cache_ttl`; lower the TTL or disable the cache during rotation.

## OAuth clients

When `mxheadless_oauth_enabled=true`:

1. Create a new client via [OAuth](/components/mxheadless/oauth).
2. Update services that call `POST /api/v1/auth/token`.
3. Revoke the old client row.

`client_id` is chosen by you in `bin/oauth-client-create.php --client-id=` and stored as-is in the `client_id varchar(64)` column. It has no prefix: `mxh_` belongs to API keys, `mxt_` to access tokens.

Access tokens expire after `mxheadless_oauth_token_ttl` (default 3600 seconds). Changing the client secret blocks new token exchanges. Issued tokens live until expiry.

## Webhook secrets

The secret is stored in `mxheadless_webhook_subscriptions.secret` in plaintext and copied into delivery rows.

1. Update the secret on the subscription.
2. Update env on the subscriber (for example `MXHEADLESS_WEBHOOK_SECRET`).
3. Run a test mutation through the mxHeadless API and verify the signature.

Pending outbox rows keep a snapshot of the secret at enqueue time, so changing the secret does not affect deliveries already queued: they will be signed with the old secret.

How to limit leakage:

- Lock down CLI output: do not write `webhook-subscribe.php` output to a shared log; redirect it to a file with permissions restricted to the site user.
- Restrict database access: the MySQL account the package uses to write subscriptions should not be able to read `mxheadless_webhook_subscriptions` and `mxheadless_webhook_deliveries` through database copies or admin panels.
- Do not store the subscription secret in the repository or duplicate it into public frontend configs.

## See also

- [Production checklist](production-checklist)
- [Webhooks](/components/mxheadless/operations/webhooks)
