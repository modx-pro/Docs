---
title: Limits
description: Rate limit, body size, pagination, and include limits in mxHeadless
---

# Limits

## Rate limit

| Key | Default |
| --- | --- |
| `mxheadless_rate_limit_enabled` | `true` |
| `mxheadless_rate_limit_max_requests` | `120` |
| `mxheadless_rate_limit_window_seconds` | `60` |

When set to `false`, the middleware passes the request through without a counter and without rate-limit headers.

Accounting key: `sha1(identity + ':' + ip)`, where `ip` is taken after [trusted proxies](trusted-proxies) processing. The limit and window can be overridden per key: the `rate_limit_max` and `rate_limit_window` columns in `mxheadless_api_keys` and `mxheadless_oauth_clients`.

The limit is counted in the MODX cache (namespace `mxheadless/rate_limit`) using a fixed window: the counter resets after `mxheadless_rate_limit_window_seconds` elapse, and the cache entry has a TTL until the end of the window. The counter is updated with a lock-free read-modify-write sequence, so under parallel requests the actual number of requests can briefly exceed the limit. When `limit <= 0`, requests are not limited.

Successful response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` (unix time of the reset).

Exhausting the limit returns `429` with code `rate_limited` and a `Retry-After` header (seconds until reset, minimum 1):

```text
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1789000060
Retry-After: 42
```

## Request size

| Key | Default | On exceed |
| --- | --- | --- |
| `mxheadless_max_body_bytes` | `1048576` (1 MB) | `413` based on `Content-Length` |
| `mxheadless_max_uri_bytes` | `2048` | `414` based on path length |

`mxheadless_max_uri_bytes` counts only the path. A long `filter[...]` in the query does not fall under the limit: `GET /api/v1/resources?filter[<2000 characters>]` does not produce a 414.

The check runs before routing, so the limit also applies to a nonexistent path.

## Query

| Key | Default | Violation |
| --- | --- | --- |
| `mxheadless_max_limit` | `100` | `limit` is truncated to 100 without an error |
| `mxheadless_max_offset` | `100000` | `offset` is truncated to 100000 without an error |
| `mxheadless_max_fields` | `50` | `422` `validation_failed`, field `fields` |
| `mxheadless_max_include_relations` | `10` | `422` `validation_failed`, field `include` |
| `mxheadless_max_include_depth` | `2` | `422` `validation_failed`, field `include` |
| `mxheadless_allowed_contexts` | `web,mgr` | `422` `validation_failed`, field `context` |

The transport does not create these six keys: they are absent from `_build/elements/settings.php` and will not appear in the admin panel. Set them in `core/config/config.inc.php` or via `getOption`.

Include depth is counted by dots in the relation path: `category` is depth 1, `category.parent` is depth 2.

The default `limit` is 20. `limit` below 1 → `422`. Using `page` and `offset` together → `422`.

See also [Querying](../api/querying).
