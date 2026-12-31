---
title: Swagger and OpenAPI
description: Swagger UI, live OpenAPI, and endpoint catalog for mxHeadless
---

# Swagger and OpenAPI

mxHeadless builds the spec from `RouteCollection` and `ObjectRegistry` on the **current** install. Extras registered via `OnMxHeadlessRegister` appear in meta routes alongside core.

Public meta routes need no authentication.

## Swagger UI

Interactive docs at:

```text
GET /api/v1/docs
```

The UI loads Swagger UI from a CDN (version pinned in the package) and uses the spec at `/api/v1/meta/openapi.json`. `tryItOutEnabled` and `persistAuthorization` are enabled: the entered token is kept across reloads. The UI has ONE Bearer field — both an `mxt_*` token and an `mxh_*` API key are pasted into it; the spec has no separate field for the `X-API-Key` header.

Toggle: `mxheadless_swagger_enabled` (default `true`). When `false`, `/docs` returns `404`, while the raw `/meta/openapi.json` document stays public.

On a production site, teams often disable the UI when external docs are not needed. See the [production checklist](/components/mxheadless/operations/production-checklist).

## Live OpenAPI

Inside the envelope (like the API's other JSON responses):

```bash
curl -s https://example.com/api/v1/meta/openapi | jq '.data.openapi'
```

The `data` field is an OpenAPI 3.0.3 document: paths, parameters, security schemes, tags.

Raw JSON without the envelope, for Swagger UI and client generators:

```bash
curl -s https://example.com/api/v1/meta/openapi.json | jq '.openapi'
```

Content-Type: `application/openapi+json`.

## Endpoint catalog

Route list with metadata (core + extras via `registerEndpoint`):

```bash
curl -s https://example.com/api/v1/meta/endpoints | jq
```

Fields of each record:

| Field | Meaning |
| --- | --- |
| `name` | Route name (`resources.create`, `objects.list`, …) |
| `methods` | List of HTTP methods |
| `path` | Public path with placeholders |
| `pattern` | Same value as `path`: the router and the catalog return the same string |
| `public` | Whether anonymous access is allowed |
| `permission` | Scope string or `null` |
| `object` | Object name from the registry or `null` |
| `description` | Description text or `null` |
| `tags` | Explicit route tags; core CRUD routes often have `[]` (OpenAPI tags are derived from the route name — these are two different sources) |
| `parameters` | Explicit `RouteParameter` entries from registration; core routes return `[]` — the OpenAPI generator synthesizes core path/query parameters, not the catalog |

Discovery (`GET /api/v1`) links to the meta URLs in `links`. Full core route list: [API overview](overview).

The root of the OpenAPI document contains the non-standard `x-mxheadless.objects` extension with a list of all registered object names. Client generators ignore it, but it is handy for checking which objects are available on a given install.

## Schema vs OpenAPI

| Source | Path | Describes |
| --- | --- | --- |
| Schema | `GET /schema` | Registry objects: fields, filterable, sortable, relations, CRUD flags |
| OpenAPI | `GET /meta/openapi`, `/meta/openapi.json` | HTTP: methods, path/query params, status codes, security |

Schema fits a query client. OpenAPI fits the HTTP contract and client generation. Registering a new object through the Extension API updates both schema and OpenAPI on the site.

## TypeScript client generation

Point the generator at `/api/v1/meta/openapi.json`, not the wrapped `/meta/openapi`, if the tool expects a root `openapi` field.

Example with [openapi-typescript](https://github.com/drwpow/openapi-typescript):

```bash
npx openapi-typescript https://your-site.example/api/v1/meta/openapi.json -o mxheadless.d.ts
```

On CI, compare the static `openapi.yaml` from the [mxHeadless repository](https://github.com/Ibochkarev/mxHeadless/blob/main/docs/openapi.yaml) against the live specification on staging.

## See also

- [API overview](overview)
- [Querying](querying)
- [System settings](/components/mxheadless/settings)
- [Endpoint registration](/components/mxheadless/extensions/endpoints)
