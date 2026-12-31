---
title: HTTP caching
description: ETag, Cache-Control, and conditional GET in mxHeadless
---

# HTTP caching

Public `GET`/`HEAD` requests can be cached in the browser or CDN when `mxheadless_cache_enabled=true`. The same switch enables server-side response caching.

## Headers

On safe routes for anonymous callers:

```text
Cache-Control: public, max-age=300
ETag: "a1b2c3d4e5f6..."
```

`max-age` comes from `mxheadless_cache_ttl` (default 300 seconds).

## Server-side cache

Besides headers, when caching is enabled `HttpCacheMiddleware` stores the body of a successful (`2xx`) anonymous `GET`/`HEAD` response in the MODX cache and serves it again without invoking the handler. The key is built from the path, sorted query parameters, and context (`X-Context` or `?context`), and the TTL equals `mxheadless_cache_ttl`. Context is part of the server key, but no `Vary: X-Context` header is sent: in front of a shared CDN, configure the cache key on `X-Context`/`context`, otherwise responses from different contexts may mix.

When `mxheadless_cache_enabled=false`, anonymous `GET`/`HEAD` receive `Cache-Control: private, no-store` instead of the public one; ETag and `304` keep working.

## Conditional GET

Send the ETag from a previous response:

```bash
curl -s -D - https://example.com/api/v1/resources/5 \
  -H 'If-None-Match: "a1b2c3d4e5f6..."'
```

If the representation is unchanged, the server returns `304 Not Modified` with no body (the same applies to `HEAD`).

When CORS is enabled and the Origin matches, the `Access-Control-Expose-Headers` header includes `ETag`, so browser `fetch` can revalidate. See [CORS](/components/mxheadless/configuration/cors).

## Session and preview

Responses with a session, API key, or `?preview=true`:

```text
Cache-Control: private, no-store
```

Do not put them on a shared CDN.

## Invalidation

Successful API `POST`/`PUT`/`PATCH`/`DELETE` requests clear object and list cache tags. The package plugin is attached only to `OnHandleRequest`, so saving or deleting a resource in the MODX manager neither invalidates the cache nor produces webhooks: until the TTL expires, the storefront may serve stale JSON. For a headless frontend, use [webhooks](/components/mxheadless/operations/webhooks) and [ISR revalidation](/components/mxheadless/operations/isr-revalidation).

## See also

- [System settings](/components/mxheadless/settings)
- [Preview](preview)
