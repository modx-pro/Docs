---
title: HTTP-кэш
description: ETag, Cache-Control и conditional GET в mxHeadless
---

# HTTP-кэш

Публичные `GET`/`HEAD` можно кэшировать в браузере или CDN, если `mxheadless_cache_enabled=true`. Этот же переключатель включает серверное кэширование ответов.

## Заголовки

На безопасных маршрутах для anonymous:

```text
Cache-Control: public, max-age=300
ETag: "a1b2c3d4e5f6..."
```

`max-age` из `mxheadless_cache_ttl` (default 300 с).

## Серверный кэш

Помимо заголовков, `HttpCacheMiddleware` при включённом кэше сохраняет тело успешного ответа (`2xx`) анонимного `GET`/`HEAD` в MODX cache и повторно отдаёт его без вызова обработчика. Ключ собирается из пути, отсортированных query-параметров и контекста (`X-Context` или `?context`), а TTL равен `mxheadless_cache_ttl`. Контекст входит в серверный ключ, но заголовок `Vary: X-Context` не отправляется: перед общим CDN настройте ключ кэша по `X-Context`/`context`, иначе ответы разных контекстов могут смешаться.

При `mxheadless_cache_enabled=false` анонимные `GET`/`HEAD` получают `Cache-Control: private, no-store` вместо публичного; ETag и `304` продолжают работать.

## Conditional GET

Передайте ETag из прошлого ответа:

```bash
curl -s -D - https://example.com/api/v1/resources/5 \
  -H 'If-None-Match: "a1b2c3d4e5f6..."'
```

Если представление не изменилось, сервер ответит `304 Not Modified` без тела.

При включённом CORS и совпавшем Origin заголовок `Access-Control-Expose-Headers` содержит `ETag`, чтобы браузерный `fetch` мог revalidate. См. [CORS](/components/mxheadless/configuration/cors).

## Сессия и preview

Ответы с сессией, API key или `?preview=true`:

```text
Cache-Control: private, no-store
```

Не кладите их на общий CDN.

## Инвалидация

Успешные `POST`/`PUT`/`PATCH`/`DELETE` через API сбрасывают теги кэша объекта и списков. Плагин пакета висит только на `OnHandleRequest`, поэтому сохранение и удаление ресурса в менеджере MODX кэш не инвалидируют и webhooks не порождают: до истечения TTL витрина может отдавать старый JSON. Для headless-фронта используйте [webhooks](/components/mxheadless/operations/webhooks) и [ISR revalidation](/components/mxheadless/operations/isr-revalidation).

## См. также

- [Системные настройки](/components/mxheadless/settings)
- [Preview](preview)
