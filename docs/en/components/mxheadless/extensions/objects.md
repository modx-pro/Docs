---
title: Registering objects
description: ObjectDefinition and relations for mxHeadless Extension API
---

# Registering objects

Register xPDO classes via `ExtensionApi::registerObject` on `OnMxHeadlessRegister`.

## Minimum

```php
<?php
use MxHeadless\Definition\ObjectDefinition;

/** @var \MxHeadless\Extension\ExtensionApi $api */
$api = $modx->event->params['api'];

$api->registerObject(
    ObjectDefinition::create('products')
        ->setName('products')
        ->class(\MiniShop3\Model\msProduct::class)
        ->fields(['id', 'pagetitle', 'price'])
        ->filterable(['id', 'parent', 'price'])
        ->sorts(['id', 'price'])
        ->readable()
);
```

After freeze, late registration throws `RegistryFrozenException`.

## Relations

```php
use MxHeadless\Definition\RelationDefinition;

$api->registerRelation('products', RelationDefinition::create('category')
    ->to('categories')
    ->toOne()
    ->foreignKeyField('parent')
    ->localKeyField('id')
    ->fields(['id', 'pagetitle'])
    ->readable()
);
```

Types: `to_one` and `to_many`. The client requests `?include=category`.

For `toOne`, `foreignKeyField` is the field on the current object that holds the foreign key (for example `parent`), while `localKeyField` is the field on the target object whose value is matched (default `id`). For `toMany` the roles swap: `localKeyField` is the current object's key, and `foreignKeyField` is the field on the target records (default `{object}_id`). `readable(false)` removes the relation from `include=`. The `maxDepth()` method stores a value, but the relation loader does not enforce it: nesting depth of nested `include` is limited only by the global `mxheadless_max_include_depth` setting (default `2`).

A `to_many` relation is loaded with a separate query for every object in the list, with no batching and no pagination: `?include=` on a `to_many` relation issues one query per parent. Do not use `to_many` on large lists.

## HTTP

A registered object is available at `/api/v1/objects/{name}`. The scope follows the `{name}.{action}` pattern: `products.read`, `products.create`. See [Objects API](/components/mxheadless/api/objects) and the live `/schema`.

## See also

- [Overview](overview)
- [MiniShop3](minishop3)
