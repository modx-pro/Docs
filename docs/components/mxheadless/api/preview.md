---
title: Preview
description: Неопубликованный контент через ?preview=true
---

# Preview

Параметр `?preview=true` на GET ресурса или страницы включает неопубликованный контент. Preview снимает только фильтр `published`: удалённые (`deleted`) ресурсы он не возвращает, для них нужен `include_deleted=1` (алиас `includeDeleted`) с отдельным набором прав.

## Кто может

| Identity | Условие |
| --- | --- |
| Anonymous | Запрещено |
| Сессия | Право MODX `view_unpublished` |
| API key / OAuth | Scope `preview` |

Проверка идёт одним условием: scope `preview` у ключа или токена либо право `view_unpublished` у текущей сессии MODX. ACL пользователя, создавшего ключ, в проверку не входит: identity ключа никогда не пробрасывается в `modX` как пользователь. Для GET `/resources` и `/pages/{uri}` ключ или токен должен дополнительно иметь базовый scope `resources.read` (или `*`): `preview` — дополнительный scope, а не замена праву чтения.

```bash
curl -s 'https://example.com/api/v1/resources/12?preview=true' \
  -H 'Authorization: Bearer mxh_...'
```

Контекст и политика полей сохраняются. Hidden поля не отдаются.

## Кэш

Ответы preview с `Cache-Control: private, no-store`. Не кладите на CDN. См. [HTTP-кэш](http-caching).

## См. также

- [Resources и Pages](resources)
- [Scopes и ACL](/components/mxheadless/authorization)
