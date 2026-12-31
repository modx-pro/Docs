---
title: Objects
description: Generic CRUD at /objects/{name} for registered xPDO objects
---

# Objects

Generic CRUD for objects from `ObjectRegistry`. The URL uses a name (`products`, `orders`), not a PHP class.

| Method | Path | Scope | Success |
| --- | --- | --- | --- |
| GET | `/objects/{name}` | `{name}.read` | `200` |
| GET | `/objects/{name}/{id}` | `{name}.read` | `200` |
| POST | `/objects/{name}` | `{name}.create` | `201` |
| PUT / PATCH | `/objects/{name}/{id}` | `{name}.update` | `200` |
| DELETE | `/objects/{name}/{id}` | `{name}.delete` | `200` |

The pattern is fixed in `RoutesRegistrar`: `{name}.{action}`. Not `objects.{name}.read`.

```bash
curl -s 'https://example.com/api/v1/objects/products?limit=10' \
  -H 'Authorization: Bearer mxh_...'
```

## Registry

An object appears in the API only after registration via core bootstrap or the `OnMxHeadlessRegister` event. See [Extensions](/components/mxheadless/extensions/overview).

Unregistered name → `404`.

## MiniShop3

Typical names: `products`, `ms_categories`, `orders`. Core `categories` is occupied by the `modCategory` elements. Orders are usually registered read-only and hide part of their fields through `protectedFields` together with scope/ACL checks. There is no `protected` state or method on `ObjectDefinition`: read-only behavior comes from the registration flags and write scopes, while `protectedFields` only restricts individual fields. Details: [MiniShop3](/components/mxheadless/extensions/minishop3).

## Query and mutations

Same [querying](querying) and [mutations](mutations) rules as resources. Fields and filters come from the object definition.

Cascade and validation differences:

- For ordinary extras objects, `DELETE` touches a single row; but if the object is a `modResource` subclass (for example `msProduct`), soft delete cascades through the `Children` tree just like `resources`. With `?force=1`, the cascade follows the composite relations of the object's xPDO schema.
- Validation rules are applied according to the definition's fields: the `alias`, `parent`, `class_key`, `template`, and `content_type` checks fire for any object that has the corresponding fields (including extras with `alias`/`parent`); for other objects the effective checks are type checks, `immutable`, `hidden`, and `required`.
