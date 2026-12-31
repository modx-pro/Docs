---
title: API keys
description: Create and use mxh_ keys in mxHeadless
---

# API keys

Keys `mxh_*` for CI, static builds, and server-to-server calls.

## Format

```text
mxh_{lookupId}_{secret}
```

- `lookupId`: public id in `{prefix}mxheadless_api_keys`
- `secret` is shown once at creation
- without `--scopes` in the CLI, the key gets `*`; in the Manager, an empty scopes list is replaced with `resources.read` (to grant all scopes, type `*` explicitly)

Per-key limits: columns `rate_limit_max`, `rate_limit_window`.

## Manager

Requires permission **`mxheadless_apikeys`** (default for Administrator). Menu **Components → mxHeadless**: create a key, set the name and scopes and, if needed, `rate_limit_max` / `rate_limit_window`, or revoke a key.

## CLI

```bash
php core/components/mxheadless/bin/api-key-create.php \
  --name=ci \
  --scopes=resources.read,chunks.read,preview \
  --rate-limit-max=300 \
  --rate-limit-window=60
```

The script prints the full key once. Store it in a secret store.

## Request

```bash
# Authorization
curl -s https://example.com/api/v1/chunks \
  -H 'Authorization: Bearer mxh_...'

# or X-API-Key
curl -s https://example.com/api/v1/chunks \
  -H 'X-API-Key: mxh_...'
```

API keys do not need CSRF.

## Scopes

Comma-separated list at creation. Examples: `resources.read`, `resources.create`, `orders.read`, `*`.

Without `--scopes=`, a CLI key gets `*`. In the Manager, the processor replaces an empty scopes list with `resources.read`; to grant all scopes, enter `*` explicitly. Full list: [Authorization](authorization).

## Rotation

Create a new key → switch clients → revoke the old key in Manager. Do not commit keys to git. The full procedure for every secret type: [Key rotation](operations/key-rotation).
