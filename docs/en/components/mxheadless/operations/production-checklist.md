---
title: Production checklist
description: Before putting mxHeadless into production
---

# Production checklist

- [ ] HTTPS on site and API
- [ ] `mxheadless_debug=false`
- [ ] `mxheadless_enabled=true` (or a deliberate kill switch)
- [ ] CORS: specific origins, no `*` + credentials
- [ ] `mxheadless_trusted_proxies` set behind the load balancer
- [ ] Rate limit enabled. Set per-key limits if needed
- [ ] Do not loosen body and URI limits without a reason: `mxheadless_max_body_bytes` (1 MB) and `mxheadless_max_uri_bytes` (2048); exceeding them returns `413`/`414`
- [ ] CSRF enabled (`mxheadless_csrf_enabled=true`): checked only for session mutations; Bearer API key/OAuth requests do not require it
- [ ] Swagger: disable the UI on the public internet (`mxheadless_swagger_enabled=false`) if the docs are not needed externally. The raw `/meta/openapi.json` stays public regardless of this flag — lock it down at the web server if the specification is internal
- [ ] Enable OAuth only when needed. Keep the `password` grant disabled
- [ ] Webhook: `allow_private_urls=false`. Put the worker in cron
- [ ] The webhook subscription secret is stored in plaintext in the database and duplicated into every `mxheadless_webhook_deliveries.secret` row. Restrict access to both tables and do not write `webhook-subscribe.php` output to a shared log
- [ ] Frontend cache reset: events are emitted only by API mutations. Admin edits do not invalidate the cache
- [ ] Enable audit if you need compliance. Configure prune
- [ ] Keep key secrets out of git. Rotate them following the procedure
- [ ] Friendly URLs and rewrite verified with `curl` against health and resources

## Details

- [Web server and rewrite](../web-server)
- [CORS](../configuration/cors) · [limits](../configuration/limits) · [trusted proxies](../configuration/trusted-proxies)
- [Swagger and OpenAPI](../api/swagger)
- [OAuth](../oauth) · [key rotation](key-rotation)
- [Webhooks](webhooks) · [Workers](workers) · [Audit log](audit-log)
- [Troubleshooting](troubleshooting)
