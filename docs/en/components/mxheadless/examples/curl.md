---
title: cURL examples
description: curl recipes for discovery, resources, keys, and mutations in mxHeadless
---

# cURL examples

Replace `https://example.com` with your URL.

## Discovery and health

```bash
curl -s https://example.com/api/v1 | jq
curl -s https://example.com/api/v1/health | jq
curl -s https://example.com/api/v1/schema | jq
```

## Public resources

```bash
curl -s 'https://example.com/api/v1/resources?limit=5&filter[published]=1&sort=-id&fields=id,pagetitle,uri' | jq

curl -s https://example.com/api/v1/resources/5 | jq

curl -s 'https://example.com/api/v1/pages/about?fields=id,pagetitle,content' | jq
```

## Filters

```bash
curl -s 'https://example.com/api/v1/resources?filter[parent]=2&filter[published]=1' | jq

curl -s 'https://example.com/api/v1/resources?q=News&fields=id,pagetitle,uri' | jq
```

## API key

The key is accepted both as `Authorization: Bearer` and in the separate `X-API-Key` header. The value is the same: `mxh_...`.

```bash
export MXHEADLESS_API_KEY='mxh_...'

curl -s https://example.com/api/v1/chunks \
  -H "Authorization: Bearer $MXHEADLESS_API_KEY" | jq

curl -s https://example.com/api/v1/chunks \
  -H "X-API-Key: $MXHEADLESS_API_KEY" | jq
```

## Create resource

`Idempotency-Key` works only on `POST`. Repeating the request with the same key and the same body returns the stored response with `Idempotency-Replayed: true`; repeating it with a different body returns `409`.

```bash
curl -s -X POST https://example.com/api/v1/resources \
  -H "Authorization: Bearer $MXHEADLESS_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: create-page-001' \
  -d '{
    "pagetitle": "API created page",
    "parent": 2,
    "template": 1,
    "published": 0
  }' | jq
```

## OAuth token

```bash
TOKEN=$(curl -s -X POST https://example.com/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"...","client_secret":"...","scope":"resources.read"}' \
  | jq -r .data.access_token)

curl -s https://example.com/api/v1/resources \
  -H "Authorization: Bearer $TOKEN" | jq
```

## Fallback without friendly URLs

```bash
curl -s 'https://example.com/assets/components/mxheadless/api.php?route=/v1/health' | jq
```

Framework guides: [Nuxt / Next / SvelteKit in the repository](https://github.com/Ibochkarev/mxHeadless/tree/main/docs/examples).

## Other examples

- [JavaScript](javascript)
- [TypeScript](typescript)
- [Nuxt](nuxt)
- [Next.js](nextjs)
- [SvelteKit](sveltekit)
- [Authentication](../authentication) · [API keys](../api-keys) · [OAuth](../oauth)
