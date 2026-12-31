---
title: Диагностика
description: Типовые сбои mxHeadless и что проверить
---

# Диагностика

## 404 на `/api/v1`

- Friendly URLs и rewrite в `index.php`
- `mxheadless_api_prefix` — база до `/v1` (по умолчанию `/api`); сегмент `v1` добавляется автоматически, поэтому значение `/api/v1` породит путь `/api/v1/v1`
- Плагин mxHeadless активен
- Fallback без rewrite: `/assets/components/mxheadless/api.php?route=/v1/health` (или `?path=/v1/health`)

## 503 `service_disabled`

`mxheadless_enabled=false`. В этом режиме доступны только `GET /health` и discovery (`GET /api/v1`); остальные маршруты отвечают `503 service_disabled`.

## 401 / 403

- Нужны credentials на защищённом маршруте
- `scope_denied` приходит при любом отказе авторизации: нехватка scope, прав объекта или контекста, доступа к preview, а также провал CSRF
- Неверный / отозванный ключ → `invalid_token`

## 429

Rate limit. Смотрите `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` и `Retry-After` в секундах. Поднимите global или per-key лимит. Проверьте trusted proxies (иначе все за LB делят один IP).

## 409 `idempotency_conflict`

Ответ при повторном `Idempotency-Key` с другим телом или при параллельной обработке того же ключа. Ключ принимается только для `POST`, 1–128 символов из `[A-Za-z0-9._:-]`. Смените ключ или отправьте то же тело. Невалидный формат ключа (длина или символы) отклоняется раньше и даёт `422 validation_failed`, а не `409`.

## 422

Неизвестное field/filter/sort, битый JSON, `page`+`offset` вместе, превышение max_fields.

## 413 / 414

- `413` — тело запроса больше `mxheadless_max_body_bytes` (по умолчанию 1 МБ).
- `414` — path длиннее `mxheadless_max_uri_bytes` (2048 байт).

Обе ошибки возвращаются без поля `code`; это не `422`.

## CORS не работает

- `mxheadless_cors_enabled=true` и origin SPA в `mxheadless_cors_allowed_origins`
- Не сочетайте `*` с `mxheadless_cors_allow_credentials=true`
- Preflight `OPTIONS` доходит до MODX (rewrite, не блокируется WAF)
- Сверьте origin с `data.cors` в discovery (`GET /api/v1`)
- При выключенном CORS cross-origin fetch из браузера падает на клиенте: это ожидаемо, не «открытый доступ»

Подробнее: [CORS](/components/mxheadless/configuration/cors).

## Webhooks не уходят

- Worker в cron
- URL проходит SSRF-проверку
- Подписка active
- В списке событий стоят точные имена или `*`. Префиксы вроде `resources.*` не поддержаны, подписка с ними не получит ничего
- Смотрите `mxheadless_webhook_deliveries`: статус, `attempts`, `last_error`, `next_attempt_on`

## CSRF на POST из mgr

Нужен `X-CSRF-Token`. Bearer API key CSRF не требует.

## Фронт не обновился после правки в админке

События и вебхуки возникают только при мутациях через API mxHeadless. Плагин пакета слушает один `OnHandleRequest`, `OnResourceSave` в нём нет. Правка ресурса в админке не инвалидирует кэш mxHeadless и фронт-кэш.

Что делать: править через API, повесить свой плагин на `OnResourceSave`, который дёргает ваш revalidate-обработчик, или сбросить кэш вручную. Подробности: [ISR revalidation](isr-revalidation).

## Логи

Включите временно `mxheadless_debug` только на staging. Журнал audit: [audit-log](audit-log).
