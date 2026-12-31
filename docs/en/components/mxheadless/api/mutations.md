---
title: Mutations
description: Write API, PUT vs PATCH, validation, and Idempotency-Key in mxHeadless
---

# Mutations

`POST`, `PUT`, `PATCH`, `DELETE` on resources and objects require credentials and write scopes.

| Method | Path | Scope | Success |
| --- | --- | --- | --- |
| POST | `/resources`, `/objects/{name}` | `{name}.create` | `201` |
| PUT, PATCH | `/resources/{id}`, `/objects/{name}/{id}` | `{name}.update` | `200` |
| DELETE | `/resources/{id}`, `/objects/{name}/{id}` | `{name}.delete` | `200` |

The overall mutation path from checks to response:

```mermaid
flowchart TD
  R[Mutation] --> DEF{Object registered?}
  DEF -->|no| E404[404 not_found]
  DEF -->|yes| SC{Write scope?}
  SC -->|no| E403[403 scope_denied]
  SC -->|yes| BODY{Body valid?}
  BODY -->|no| E422[422 validation_failed]
  BODY -->|yes| WRITE[Write to DB]
  WRITE --> SOFT{Soft delete?}
  SOFT -->|yes| CHILDREN[Children marked deleted]
  SOFT -->|no| HOOKS[afterMutation]
  CHILDREN --> HOOKS
  HOOKS --> OUTBOX[Outbox]
  OUTBOX --> RESP[Response 201/200]
```

## Body

`Content-Type: application/json` for `POST`/`PUT`/`PATCH`. Size is limited by `mxheadless_max_body_bytes` (1 MB).

```bash
curl -s -X POST https://example.com/api/v1/resources \
  -H 'Authorization: Bearer mxh_...' \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: create-about-001' \
  -d '{"pagetitle":"About","template":1,"published":1}'
```

An empty body on `PUT` / `PATCH` is allowed only for `PATCH`. Session mutations require the `X-CSRF-Token` header.

## PUT and PATCH

`PATCH` sends a delta: only the provided fields change, the rest stay as they were.

`PUT` is validated as a full replacement. All fields from the object definition's `required` list must be present in the body, otherwise `422 validation_failed`. For `resources` this is `pagetitle`.

The same request with a different method gives a different result:

```http
PATCH /api/v1/resources/12 HTTP/1.1
Content-Type: application/json

{"menuindex":3}
```

`200` response: only `menuindex` changes.

```http
PUT /api/v1/resources/12 HTTP/1.1
Content-Type: application/json

{"menuindex":3}
```

The same request on `PUT` returns `422`:

```json
{
  "type": "https://mxheadless.dev/problems/validation",
  "title": "Unprocessable Entity",
  "status": 422,
  "detail": "Missing required fields",
  "instance": "/api/v1/resources/12",
  "code": "validation_failed",
  "errors": {
    "pagetitle": ["This field is required."]
  }
}
```

Fields from `required` cannot be cleared either: `null`, an empty string, an array, or a boolean all return `422`.

## Why 422 is returned

Body validation runs after permission checks and before writing to the database. The checks are the same for `resources` and for extras objects, but some rules only make sense for resources.

| Check | Condition | Response code |
| --- | --- | --- |
| Fields from `required` | Missing (on `PUT`), `null`, empty string, array, or boolean | 422 |
| Field from `immutable` | Any explicit write: `id`, `createdon`, `createdby`, `editedon`, `editedby`, `deletedon` | 422 |
| Field from `hiddenFields` | Any write: e.g. `properties` on `resources` | 422 |
| Field not in `fields` | Unknown name in the body | 422 |
| Field from `protectedFields` | Missing field-level permission: `fields.{field}` on the key, `mxheadless_fields_{field}` for a session | 422 |
| Non-scalar value | Array or object instead of string, number, boolean | 422 |
| Field type | `template`, `parent`, `content_type`, `menuindex` must be integers | 422 |
| Boolean type | `published`, `deleted`, `hidemenu`, `isfolder`, and others: `0`, `1`, `true`, `false` | 422 |
| Body is not JSON | `POST`/`PUT`/`PATCH` without a parseable JSON object | 422 |
| `Idempotency-Key` | Longer than 128 characters or outside `A-Za-z0-9._:-` | 422 |

Additional checks for resources:

| Check | Condition | Response code |
| --- | --- | --- |
| `alias` uniqueness | Such an `alias` already exists among live resources with the same `parent` and `context_key` | 422 |
| `alias` longer than 255 characters | Value is rejected, not truncated | 422 |
| `parent` cycle | New `parent` points to the resource itself or to its descendant | 422 |
| `parent` existence | No resource with this id | 422 |
| `parent` state | Parent resource is marked `deleted` | 422 |
| `class_key` | Class does not exist or does not extend `modResource` | 422 |
| `template` | `0` or id of an existing `modTemplate`, otherwise 422 | 422 |
| `content_type` | Positive id of an existing `modContentType`, otherwise 422 | 422 |
| `context_key` | Not in `mxheadless_allowed_contexts`, does not exist, or is not loaded in the current request | 422 |

Integer-like strings are cast to numbers (`"3"` → `3`); values of boolean fields are accepted as `0`, `1`, `true`, `false`. Other values are rejected.

A field error is returned in `errors`, keyed by the field name:

```json
{
  "type": "https://mxheadless.dev/problems/validation",
  "title": "Unprocessable Entity",
  "status": 422,
  "detail": "Invalid field value",
  "instance": "/api/v1/resources",
  "code": "validation_failed",
  "errors": {
    "alias": ["Alias already exists for this parent and context"]
  }
}
```

Field validation errors use the `errors` object keyed by field name. Generic failures and non-JSON request bodies may return an empty `errors` object.

`alias` uniqueness is the most common cause of `422` in practice: in MODX this is a standard constraint on the `alias` + `parent` + `context_key` tuple, and the check repeats it at the API level.

The full set of validated fields: [Schema](schema).

## Idempotency

When `mxheadless_idempotency_enabled=true` (default), on **POST** you can send:

```text
Idempotency-Key: <unique-string>
```

Key: 1–128 characters `A-Za-z0-9._:-`. The response to the first request carries the `Idempotency-Key` header. A repeat with the same key and the same body returns the stored response with the `Idempotency-Replayed: true` header. A different body or a concurrent request with the same key → `409` `idempotency_conflict`.

The key fingerprint is `sha256(actor|path|Idempotency-Key)`: it includes the identity (`actor`), the path, and the key itself, so the same key from different clients or on different paths does not conflict. For the method and raw body, a separate `payload_hash = sha256(METHOD|rawBody)` is computed and compared on replay. TTL: `mxheadless_idempotency_ttl` (86400 s).

## Soft delete

`DELETE` on resources is soft: the package marks the resource `deleted` and also all of its descendants (`softDeleteResourceTree`). Permanent deletion: `?force=1` — it calls xPDO `remove()`, which cascade-deletes composite children, including the `Children` tree (see the warning below).

Restore: `PATCH` with `{"deleted":0}`. The `include_deleted=1` parameter is not read in this operation, but `update()` also looks up the row among soft-deleted records, so `PATCH` restores the resource without it.

::: warning Resource deletion is cascading

Soft delete (`DELETE /resources/{id}` without `force`) collects all descendants recursively through the `Children` tree and marks them `deleted`, `deletedby`, `deletedon` in one operation (`ObjectService::softDeleteResourceTree`). The response contains only the deleted resource id, but the entire branch disappears from selections, including published pages in nested sections.

Permanent deletion (`?force=1`) calls xPDO `$object->remove()`. On `modResource`, the `Children` relation is declared composite (`modx.mysql.schema.xml`), and xPDO recursively deletes composite children together with the parent, so force physically removes the whole branch, not just one row. This is xPDO/MODX behavior, not separate package code; before deleting a large branch, verify the cascade on a stand with a real database.

How to avoid losing needed pages:

- Before deleting a parent, move needed children to another parent: `PATCH /resources/{id}` with `{"parent":0}` or `{"parent":<id>}`.
- Delete leaf resources, or reassign `parent` on the branch point by point.
- For extras objects, the `Children` cascade exists only on `modResource`; for other objects `DELETE` touches a single record unless their schema defines its own composite relations.

Restoring with `PATCH {"deleted":0}` after a soft delete returns only the resource itself to the selection; descendants must be restored separately. After force, restoration is impossible — the rows are deleted from the database.

:::

```bash
curl -s -X DELETE 'https://example.com/api/v1/resources/12?force=1' \
  -H 'Authorization: Bearer mxh_...'
```

Soft delete response:

```json
{
  "data": { "id": "12", "deleted": true, "permanent": false },
  "meta": {}
}
```

Any object without a `deleted` field in its definition always has `permanent` set to `true`.

## Webhooks

After a successful mutation, core enqueues events in the outbox (`resources.created`, etc.). Delivery runs via the CLI worker. See [Webhooks](/components/mxheadless/operations/webhooks).

## See also

- [Schema](schema)
- [Authorization](/components/mxheadless/authorization)
- [Errors](errors)
