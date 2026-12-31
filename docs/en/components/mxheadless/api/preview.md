---
title: Preview
description: Unpublished content via ?preview=true
---

# Preview

The `?preview=true` parameter on a resource or page GET includes unpublished content. Preview removes only the `published` filter: it does not return deleted (`deleted`) resources; those require `include_deleted=1` (alias `includeDeleted`) with a separate permission set.

## Who can

| Identity | Condition |
| --- | --- |
| Anonymous | Denied |
| Session | MODX permission `view_unpublished` |
| API key / OAuth | Scope `preview` |

The check is a single condition: the key or token has the `preview` scope, or the current MODX session has the `view_unpublished` permission. The ACL of the user who created the key is not part of the check: the key identity is never injected into `modX` as a user. For GET `/resources` and `/pages/{uri}`, the key or token must additionally hold the base scope `resources.read` (or `*`): `preview` is an extra scope, not a replacement for read permission.

```bash
curl -s 'https://example.com/api/v1/resources/12?preview=true' \
  -H 'Authorization: Bearer mxh_...'
```

Context and field policy still apply. Hidden fields are not returned.

## Cache

Preview responses use `Cache-Control: private, no-store`. Do not cache on a CDN. See [HTTP caching](http-caching).

## See also

- [Resources and Pages](resources)
- [Scopes and ACL](/components/mxheadless/authorization)
