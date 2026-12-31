---
title: Чеклист production
description: Перед выводом mxHeadless в production
---

# Чеклист production

- [ ] HTTPS на сайте и API
- [ ] `mxheadless_debug=false`
- [ ] `mxheadless_enabled=true` (или осознанный kill switch)
- [ ] CORS: конкретные origins, без `*` + credentials
- [ ] `mxheadless_trusted_proxies` заполнен за LB
- [ ] Rate limit включён. При необходимости задайте per-key лимиты
- [ ] Лимиты тела и URI не ослаблены без необходимости: `mxheadless_max_body_bytes` (1 МБ) и `mxheadless_max_uri_bytes` (2048), превышение даёт `413`/`414`
- [ ] CSRF включён (`mxheadless_csrf_enabled=true`): проверяется только для сессионных мутаций, Bearer API key/OAuth его не требуют
- [ ] Swagger: отключите UI в публичном интернете (`mxheadless_swagger_enabled=false`), если документация не нужна снаружи. Сырой `/meta/openapi.json` остаётся публичным независимо от этого флага — закройте его на уровне веб-сервера, если спецификация внутренняя
- [ ] OAuth включайте только если он нужен. Grant `password` оставьте выключенным
- [ ] Webhook: `allow_private_urls=false`. Worker повесьте в cron
- [ ] Секрет webhook подписки лежит в базе открытым текстом и дублируется в каждой записи `mxheadless_webhook_deliveries.secret`. Ограничьте доступ к обеим таблицам и не пишите вывод `webhook-subscribe.php` в общий лог
- [ ] Сброс кэша фронта: события дают только мутации через API. Правки из админки кэш не инвалидируют
- [ ] Audit включите, если нужен compliance. Настройте prune
- [ ] Секреты ключей не в git. Проведите ротацию по процедуре
- [ ] Friendly URLs и rewrite проверены через `curl` health и resources

## Подробнее по пунктам

- [Веб-сервер и rewrite](../web-server)
- [CORS](../configuration/cors) · [лимиты](../configuration/limits) · [доверенные прокси](../configuration/trusted-proxies)
- [Swagger и OpenAPI](../api/swagger)
- [OAuth](../oauth) · [ротация ключей](key-rotation)
- [Webhooks](webhooks) · [Workers](workers) · [Audit log](audit-log)
- [Диагностика](troubleshooting)
