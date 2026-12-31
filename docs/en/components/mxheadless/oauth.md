---
title: OAuth
description: Token endpoint and client_credentials and password grants in mxHeadless
---

# OAuth

Short-lived bearer tokens `mxt_*`. Disabled by default.

## Enable

| Key | Default | Purpose |
| --- | --- | --- |
| `mxheadless_oauth_enabled` | `false` | `POST /api/v1/auth/token` |
| `mxheadless_oauth_token_ttl` | `3600` | Access token TTL (seconds; the value is clamped to a minimum of 60 s) |
| `mxheadless_oauth_password_grant_enabled` | `false` | `password` grant |

## Client

```bash
php core/components/mxheadless/bin/oauth-client-create.php \
  --client-id=next-preview \
  --name='Next preview' \
  --scopes=resources.read,preview \
  --grants=client_credentials
```

The secret is shown once. The physical tables are named `{prefix}mxheadless_oauth_clients` and `{prefix}mxheadless_oauth_tokens` (default prefix `modx_`); the client secret and tokens are stored hashed. The `--rate-limit-max=N` and `--rate-limit-window=S` flags set the client's request limit, and `--grants` lists the allowed grants as a comma-separated list (defaults to `client_credentials`).

## Issue a token

```mermaid
sequenceDiagram
  participant S as Service
  participant A as POST /auth/token
  participant G as GET /v1/...
  S->>A: client_id client_secret scope
  A-->>S: data.access_token mxt_*
  S->>G: Authorization Bearer mxt_*
```

```bash
curl -s -X POST https://example.com/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "next-preview",
    "client_secret": "YOUR_CLIENT_SECRET",
    "scope": "resources.read"
  }'
```

The response is an envelope: `data.access_token` (`mxt_...`), `data.token_type`, `data.expires_in`, `data.scope`. Then:

```bash
TOKEN=$(curl -s -X POST https://example.com/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"...","client_secret":"...","scope":"resources.read"}' \
  | jq -r .data.access_token)

curl -s https://example.com/api/v1/resources \
  -H "Authorization: Bearer $TOKEN"
```

Supports `application/json` and `application/x-www-form-urlencoded`. For client credentials, HTTP Basic with `client_id`/`client_secret` is also allowed.

The request `scope` field is space-separated, as in OAuth2:

```json
{
  "grant_type": "client_credentials",
  "client_id": "next-preview",
  "client_secret": "YOUR_CLIENT_SECRET",
  "scope": "resources.read preview"
}
```

An empty or omitted `scope` grants all of the client's scopes. Requesting a scope outside the client's list returns `400` `invalid_grant`. If the client has no scopes configured at all, the token receives `*`.

## Grants

| Grant | When |
| --- | --- |
| `client_credentials` | Server-to-server (default) |
| `password` | MODX user credentials; requires both the global `mxheadless_oauth_password_grant_enabled=true` **and** the client to allow `password` (`--grants=client_credentials,password`) |

For `password`, the body must include `username` and `password`; otherwise the response is `422 validation_failed`. `400 invalid_grant` is returned for an unsupported or disabled grant, a client that is not allowed to use the grant, invalid client or user credentials, and a scope outside the client's list. Missing `grant_type`, `client_id`, or `client_secret` also produces `422 validation_failed`.

## Key or token

| Credential | When |
| --- | --- |
| `mxh_*` | CI, long-running background jobs, no token refresh |
| `mxt_*` | TTL, rotation without redeploying secrets in every service |

Both types pass the same scope check. CSRF is not required.

## See also

- [API keys](api-keys) — static keys and their rotation.
- [Secret rotation](operations/key-rotation) — the `mxt_*` lifetime.
- [Scopes and ACL](authorization).
