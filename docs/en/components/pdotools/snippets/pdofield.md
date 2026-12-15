---
title: Snippet pdoField
description: 'The snippet outputs a field of a specified resource or its parent, including TV parameters.'
---

# pdoField

The snippet outputs a field of a specified resource or its parent, including TV parameters. It historically combines ideas from [getResourceField](https://docs.modx.com/current/en/extras/getresourcefield) and [UltimateParent](http://modx.com/extras/package/ultimateparent).

Unlike those snippets, it works with documents in any context and supports extra select parameters: `&where` (visibility conditions such as `&showHidden` are not applied). With **&class**, it can return a field of a MODX object; a short class name and a fully qualified name are recognized the same way in both lines. It can also be used as an [output filter](/en/system/basics/output-filters).

## Parameters

Accepts [general pdoTools select and output parameters](/en/components/pdotools/general-properties) plus:

| Parameter        | Default           | Description |
|------------------|-------------------|-------------|
| **&id**          | Current document  | Resource ID. Without `&id` and a current resource, an error string `You must specify an id of …` is returned. |
| **&field**       | `pagetitle`       | Resource field, including a TV parameter. Resource fields are matched case-insensitively. In 3.x a TV name is passed as given (case matters on binary collations: write the TV name as in the manager); in 2.x TV names are matched case-insensitively. |
| **&top**         |                   | Without **&ultimate**, the ancestor at level **&top** (climb that many levels from **&id** itself). With **&ultimate** in 3.x it is a deprecated alias of **&topId** (returns the child of the given ancestor, with a warning); in 2.x it is a climb count unless the value matches a real ancestor ID. Without **&ultimate**, a set `&topLevel` takes priority over **&top**. |
| **&topId**       |                   | **3.2.0+ (MODX 3) only.** Ancestor ID in **&ultimate** mode: the ancestor itself is returned. Without **&ultimate** the parameter is ignored with a log warning. |
| **&topLevel**    |                   | Selects the parent of **&id** at **&topLevel** from the context root; without **&ultimate** it takes priority over **&top**, with **&ultimate** it sets the minimum ancestor depth. |
| **&ultimate**    | `0`               | UltimateParent mode: returns the `&field` value of the topmost ancestor. Without `&top`, `&topLevel`, and `&topId` the climb goes to the context root; `&topId` (3.x) sets the target ancestor ID, `&topLevel` sets the minimum ancestor depth. |
| **&default**     |                   | Resource field to return if **&field** is empty. Faster than the *:default=* filter. A set **&output** takes priority over this field. |
| **&output**      |                   | String returned instead of the field value: used when the field is empty, and it suppresses the default field (**&default**). |
| **&toPlaceholder** |                 | If set, the snippet stores the value in a placeholder with this name instead of outputting. |
| **&options**       |                  | Call parameters in one string: a JSON object adds keys to the snippet properties; any other string sets `&field`. |

::: info
If **&top** or **&topLevel** is used and **&context** is not set, an extra database query determines the context.
:::

```mermaid
flowchart LR
  A["&id (or the current resource)"] --> B{"&top or &topLevel set?"}
  B -->|no| F[The resource itself]
  B -->|yes, without ultimate| G{"&topLevel set?"}
  G -->|yes| H[Ancestor at the &topLevel level from the context root]
  G -->|no| I[Climb &top levels]
  B -->|yes, with ultimate| J[Climb to ancestor: &topId in 3.x, &topLevel, or the root]
  F --> K[&field of the chosen resource]
  H --> K
  I --> K
  J --> K
```

The snippet does not support chunks because it returns only one field value.

## Examples

As output filter:

```modx
[[*id:pdofield=`longtitle`]]
```

Parameters as JSON. Second parent and its longtitle:

```modx
[[*id:pdofield=`{"top":2,"field":"longtitle"}`]]
```

Fenom has no such form: the `pdofield` modifier is not registered, so use the regular snippet call:

::: code-group

```modx
[[pdoField?
  &id=`[[*id]]`
  &field=`longtitle`
  &top=`2`
]]
```

```fenom
{'pdoField' | snippet : [
  'id' => $_modx->resource.id,
  'field' => 'longtitle',
  'top' => 2
]}
```

:::
