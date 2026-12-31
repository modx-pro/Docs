---
title: Schema
description: GET /schema and ObjectRegistry in mxHeadless
---

# Schema

`GET /api/v1/schema` returns objects from `ObjectRegistry` after startup. Clients use it to learn public names, fields, and allowed mutations on **this** install.

No authentication required. The response contains only what is registered in code. Fields from `hiddenFields` remain in the schema `fields`; the serializer removes them from the JSON response.

```bash
curl -s https://example.com/api/v1/schema
```

## Format

```json
{
  "data": {
    "objects": {
      "resources": {
        "class": "MODX\\Revolution\\modResource",
        "fields": ["id", "type", "pagetitle", "longtitle", "description", "alias", "..."],
        "filterable": ["id", "parent", "published", "deleted", "context_key", "template", "alias", "class_key", "hidemenu", "isfolder", "menuindex"],
        "sortable": ["id", "menuindex", "pagetitle", "createdon", "editedon", "publishedon"],
        "searchable": ["pagetitle", "longtitle", "description", "introtext", "alias", "uri"],
        "required": ["pagetitle"],
        "protected": ["createdby", "editedby", "deletedby", "publishedby"],
        "immutable": ["id", "createdon", "createdby", "editedon", "editedby", "deletedon"],
        "readable": true,
        "creatable": true,
        "updatable": true,
        "deletable": true,
        "relations": [
          { "name": "parent", "target": "resources", "type": "to_one" },
          { "name": "children", "target": "resources", "type": "to_many" }
        ]
      }
    }
  },
  "meta": {
    "count": 8
  }
}
```

In the example the `objects` map is shown only for `resources` (while `meta.count` is 8), and its `fields` list is truncated: the real `resources` definition contains 39 fields, including `type`, `link_attributes`, `pub_date`, `unpub_date`, `introtext`, `content`, `richtext`, `menuindex`, `searchable`, `cacheable`, `deleted`, `deletedon`, `deletedby`, `publishedon`, `publishedby`, `menutitle`, `content_dispo`, `class_key`, `context_key`, `content_type`, `uri`, `uri_override`, `hide_children_in_tree`, `show_in_tree`, `properties`. The other lists are shown in full.

`meta.count` is the total number of registered objects. The eight core objects (`resources`, `contexts`, `chunks`, `templates`, `snippets`, `tvs`, `categories`, `content_types`) are registered before the request pipeline starts, so over HTTP `count` is at least 8 and is never zero. Extras add their objects through `OnMxHeadlessRegister`.

| Key | Meaning |
| --- | --- |
| `class` | FQCN of the MODX/xPDO object class |
| `fields` | Schema fields; hidden fields are never returned in responses even with expanded rights, while other fields may require a field-level permission |
| `filterable` | Fields for `filter[field][op]` |
| `sortable` | Fields for `sort` |
| `searchable` | Fields for the `q` parameter |
| `required` | Required on create, required in the body on `PUT`, and cannot be cleared |
| `protected` | Field-level permission required for both read and write |
| `immutable` | An explicit write returns `422` |
| `readable` / `creatable` / `updatable` / `deletable` | Flags from `ObjectDefinition` |
| `relations` | Relations (`name`, `target`, `type`); only readable relations are available for `include=`, plus the special resource `tv`/`tvs` segment that is absent from `relations` |

## Schema vs OpenAPI

Schema describes objects and query parameters from PHP definitions. OpenAPI describes HTTP paths and response codes. See [Swagger and OpenAPI](swagger).

## See also

- [Objects](objects)
- [Querying](querying)
- [Extension API](/components/mxheadless/extensions/overview)
