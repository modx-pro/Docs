---
title: Web server
description: Apache, Nginx, and api.php fallback for mxHeadless
---

# Web server

Default gateway prefix is `/api` (`mxheadless_api_prefix`). Requests to `/api/v1/*` must reach MODX `index.php`, where the `OnHandleRequest` plugin intercepts the API.

## Apache

Enable `mod_rewrite`. MODX friendly URLs already route unknown paths to `index.php`. You usually do not need a separate rewrite block for `/api`.

## Nginx

```nginx
location / {
    try_files $uri $uri/ /index.php?$args;
}
```

The path `/api/v1/*` must not be served as static files and must not bypass PHP.

## Fallback entry

Without rewrite, use `assets/components/mxheadless/api.php`.

- With PATH_INFO: `.../api.php/v1/health`
- Without PATH_INFO (typical nginx/Herd): `.../api.php?route=/v1/health`
- Fallback parameter if `route` is occupied: `.../api.php?path=/v1/health`

Parsing priority: `PATH_INFO`, `ORIG_PATH_INFO`, the path after `api.php` in the URL, `?route=`, `?path=`. Bare `api.php` serves discovery. `route` and `path` are stripped from the query and do not reach the handler.

See [Installation](installation).

## Proxy and HTTPS

If the site sits behind a load balancer, fill in `mxheadless_trusted_proxies`; otherwise rate limiting counts every client as the proxy address. The IP is used for rate limiting only: it is not written to the `mxheadless_api_log` table. The package does not rewrite the URL scheme from `X-Forwarded-Proto`. Configure HTTPS on the web server or reverse proxy.

## Next steps

- [Quick start](quick-start) — first request to `/api/v1`.
- [Installation](installation) — the `api.php` fallback entry and building the package.
- [CORS](configuration/cors) · [limits](configuration/limits) · [trusted proxies](configuration/trusted-proxies).
