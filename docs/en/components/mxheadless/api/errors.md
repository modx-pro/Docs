---
title: Errors
description: RFC 9457 problem+json and mxHeadless error codes
---

# Errors

Failed requests return [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) (`application/problem+json`). There is no `{data, meta}` wrapper.

## Format

```json
{
  "type": "https://mxheadless.dev/problems/unauthorized",
  "title": "Unauthorized",
  "status": 401,
  "detail": "Authentication required",
  "instance": "/api/v1/resources",
  "code": "token_required"
}
```

| Field | Role |
| --- | --- |
| `type` | Category URI |
| `title` | Short title |
| `status` | HTTP code |
| `detail` | Production-safe text |
| `instance` | Request path |
| `code` | Stable code for clients |
| `errors` | Optional: field errors |

## Codes

| `code` | HTTP | When |
| --- | --- | --- |
| `service_disabled` | 503 | `mxheadless_enabled=false` |
| `token_required` | 401 | No credentials |
| `invalid_token` | 401 | Invalid / expired / revoked |
| `scope_denied` | 403 | Authorization failed: missing scope, object or context permission, preview access, or failed CSRF check |
| `rate_limited` | 429 | Rate limit |
| `idempotency_conflict` | 409 | Idempotency-Key conflict |
| `invalid_grant` | 400 | OAuth rejected |
| `not_found` | 404 | No route, object, or name in the registry |
| `validation_failed` | 422 | Body, fields, filters, or sorting failed validation |
| `internal_error` | 500 | Unhandled exception |

The list matches the `code` enum in the package's OpenAPI schema: a client generated from the specification knows all the codes.

The `code` field is not present on every error: `406`, `413`, `414`, and `415` omit it; `400 invalid_grant` (`POST /auth/token`) does carry the `invalid_grant` code. For generic handling, use `status` + `type`.

## HTTP

| Code | When |
| --- | --- |
| 400 | `invalid_grant`: client or grant rejected on `POST /auth/token` |
| 401 / 403 | Auth: no credentials, invalid token, missing scope |
| 404 | Route, object, or `{name}` outside the registry |
| 406 | `Accept` without `application/json`, `application/openapi+json`, and `*/*`; an empty `Accept` passes the check |
| 409 | `Idempotency-Key` is taken or arrived with a different body |
| 413 | `Content-Length` above `mxheadless_max_body_bytes` (1 MB) |
| 414 | Path longer than `mxheadless_max_uri_bytes` (2048 bytes) |
| 415 | For `POST`/`PUT`/`PATCH` with a non-empty `Content-Type` other than `application/json` and `application/x-www-form-urlencoded`; the check is not applied to other methods or to an empty header |
| 422 | Validation, unknown filter/field/sort |
| 429 | Rate limit |
| 500 | Server |
| 503 | Kill switch |

The package does not return `405`: an unknown path and an unknown method on an existing path both produce `404 not_found`, with no `Allow` header. Any `OPTIONS` request is intercepted by the CORS middleware before routing and returns `204`. The `Accept: text/html` exception applies to paths ending in `/docs` (Swagger UI); on other paths such an `Accept` yields `406`. A mixed `Accept` containing `application/json` or `*/*` passes.

## Not errors

Two codes from the same list of HTTP statuses indicate success:

| Code | When |
| --- | --- |
| 201 | `POST` on `*.create` routes |
| 304 | `GET`/`HEAD` with a matching `If-None-Match` |

When `mxheadless_debug=false`, responses contain no SQL, stack traces, or file paths.

## See also

- [API overview](overview) — envelope and headers.
- [Querying](querying) — filters, pagination, and fields.
- [Mutations](mutations) — `422`, `409`, and idempotency.
