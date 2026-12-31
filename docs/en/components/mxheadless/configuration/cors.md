---
title: CORS
description: Cross-origin request configuration for mxHeadless
---

# CORS

You need CORS when a **browser** on another origin calls the API directly: Nuxt SPA, Next client components. Server-side calls (`$fetch` in server routes, RSC, Route Handlers) do not need CORS.

## Settings

| Key | Default | Notes |
| --- | --- | --- |
| `mxheadless_cors_enabled` | `false` | Master switch |
| `mxheadless_cors_allowed_origins` | empty | Comma-separated exact origins, or `*` |
| `mxheadless_cors_allowed_methods` | `GET,POST,PUT,PATCH,DELETE,OPTIONS` | |
| `mxheadless_cors_allowed_headers` | `Authorization,Content-Type,X-Request-ID,X-CSRF-Token,X-Context,X-API-Key,Idempotency-Key` | |
| `mxheadless_cors_expose_headers` | `ETag,X-Request-ID,X-RateLimit-Limit,X-RateLimit-Remaining,X-RateLimit-Reset,Idempotency-Replayed,X-CSRF-Token` | Browser JS can read these |
| `mxheadless_cors_allow_credentials` | `false` | Do not combine with `*` origins |

## What the default means

`mxheadless_cors_enabled=false` turns CORS off. The API does not send `Access-Control-*` headers.

That is not "allow everyone". With CORS disabled, browser cross-origin requests fail in the client. Same-origin pages and server-side callers are unaffected.

When you set `mxheadless_cors_enabled=true`, the allowlist still applies. Headers go out only if `Origin` matches `mxheadless_cors_allowed_origins`, or the list is exactly `*`. Even with `*`, the response echoes the request origin, not an unconditional `*` with credentials.

## When headers are missing

The Cors middleware sits in the chain after Error and before routing, authentication, and authorization. So `Access-Control-*` headers are absent in these cases:

| Situation | Result |
| --- | --- |
| Request without an `Origin` header (curl, server-side calls) | No headers |
| `Origin` does not match the list | No headers; the request is still processed |
| `mxheadless_cors_allowed_origins` is empty | No allowed origins, including `*` |
| `mxheadless_cors_enabled=false` | No headers for any `Origin` |
| A `401`, `403`, `409`, `429`, `500`, or `503` response | No headers: the error response is built by Error, which sits above Cors |

Keep the last row in mind for SPAs: when a request is rejected by rate limiting or CSRF, the browser shows a generic CORS error instead of problem+json. Check the [audit log](../operations/audit-log) or the `X-Request-ID` header.

## Local Nuxt or Next SPA

Frontend on `localhost:3000`, MODX/API on another host or port:

```text
mxheadless_cors_enabled = true
mxheadless_cors_allowed_origins = http://localhost:3000
mxheadless_cors_allow_credentials = false
```

If you need session cookies from MODX in the browser, set `mxheadless_cors_allow_credentials = true` and list the exact origin (not `*`).

In browser developer tools, preflight `OPTIONS` should return `204` and `Access-Control-Allow-Origin: http://localhost:3000`.

## Production SPA on another domain

```text
mxheadless_cors_enabled = true
mxheadless_cors_allowed_origins = https://app.example.com
```

Add staging explicitly:

```text
mxheadless_cors_allowed_origins = https://app.example.com,https://staging.example.com
```

Discovery (`GET /api/v1`) returns `data.cors.enabled` and `data.cors.allowed_origins`. Compare that with your SPA origin before debugging fetch errors.

## Skip CORS entirely

If Nuxt or Next talks to MODX only from server routes, leave `mxheadless_cors_enabled=false`. The browser never hits MODX, so CORS does not apply.

```mermaid
flowchart TD
  SPA[Browser SPA other origin] -->|fetch| CORS[CORS on and origin allowlisted]
  SSR[Server routes BFF] -->|server HTTP| OK[CORS off mxheadless_cors_enabled=false]
```

## Preflight and curl check

Cors handles an `OPTIONS` request itself and returns `204` before routing: path existence and authentication are not checked. Preflight returns `204` even when CORS is disabled, but without `Access-Control-*` headers.

When the origin matches, the response adds the configured headers and two hardcoded headers. There are no settings for them:

| Header | Value |
| --- | --- |
| `Access-Control-Max-Age` | `86400` |
| `Vary` | `Origin` |

`Vary: Origin` matters for caches and CDNs: without it, a cache may serve a response with CORS headers to a different origin. No setting changes this.

`Access-Control-Allow-Credentials: true` is added only when `mxheadless_cors_allow_credentials=true`.

Simulate preflight:

```bash
curl -i -X OPTIONS 'https://modx.example.com/api/v1/health' \
  -H 'Origin: https://app.example.com' \
  -H 'Access-Control-Request-Method: GET'
```

With CORS on and the origin allowlisted, expect `204` and `Access-Control-Allow-Origin: https://app.example.com`. With CORS off or a wrong origin, those headers are missing.

`Access-Control-Expose-Headers` includes `ETag` for revalidation from `fetch`.

## MiniShop3

`ms3_cors_allowed_origins` has nothing to do with mxHeadless: mxHeadless has no such key, and no `mxheadless_*` key replaces it. The setting belongs to MiniShop3, and if its Web API runs on the site, duplicate the SPA origin there. See [MiniShop3](/components/mxheadless/extensions/minishop3).

## See also

- [Request limits](limits) — rate limit, body size, and query parameters.
- [Trusted proxies](trusted-proxies) — the correct `X-Forwarded-For`.
- [System settings](../settings) — all `mxheadless_cors_*` keys.
