---
title: Trusted proxies
description: Trusted proxies and X-Forwarded-For for mxHeadless
---

# Trusted proxies

The `mxheadless_trusted_proxies` setting is a comma-separated list of IPs. Spaces around values are trimmed. Newline separators and CIDR notation are not parsed.

## Behavior

The TrustedProxyMiddleware determines `client_ip` for the request attribute:

| `REMOTE_ADDR` | `X-Forwarded-For` | `client_ip` |
| --- | --- | --- |
| In the list | Present | First address in the header list (leftmost) |
| In the list | Absent | `REMOTE_ADDR` |
| Not in the list, or the list is empty | Any | `REMOTE_ADDR`; the header is ignored |

An empty list is safe for direct connections: the client-supplied header is not taken into account.

`client_ip` is used only for rate limiting: the counter key is computed as `sha1(identity + ':' + ip)`. The IP is not written to the `mxheadless_api_log` table; there is no column for it, so changing proxies does not affect the audit log.

## Limitations

- Comparison is strict against the full IP list: CIDR is not supported, specify the exact load balancer addresses.
- Only `X-Forwarded-For` is read from proxy headers. `X-Forwarded-Proto` and `X-Forwarded-Host` are ignored; the URL scheme and host are assembled from `$_SERVER['HTTPS']` and `HTTP_HOST`. Configure HTTPS on the reverse proxy.
- The header is taken as-is: if several proxies sit in front of mxHeadless, the first address in `X-Forwarded-For` must be the real client IP, otherwise rate limiting counts requests by the proxy.

## Example

```text
203.0.113.10,203.0.113.11
```

## See also

- [CORS](cors)
- [Limits](limits)
- [System settings](../settings)
