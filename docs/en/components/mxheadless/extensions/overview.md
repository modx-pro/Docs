---
title: Extension API
description: OnMxHeadlessRegister event and ExtensionApi in mxHeadless
---

# Extension API

Third-party extras register objects without editing core. Entry point: event **`OnMxHeadlessRegister`**.

## Event

```php
<?php
/** @var \MODX\Revolution\modX $modx */
switch ($modx->event->name) {
    case 'OnMxHeadlessRegister':
        /** @var \MxHeadless\Extension\ExtensionApi $api */
        $api = $modx->event->params['api'];
        $api->registerObject(
            \MxHeadless\Definition\ObjectDefinition::create('products')
                ->setName('products')
                ->class(\MiniShop3\Model\msProduct::class)
                ->fields(['id', 'pagetitle', 'price', 'article'])
                ->filterable(['id', 'price', 'parent'])
                ->sorts(['id', 'price', 'pagetitle'])
                ->readable()
        );
        break;
}
```

After the handlers run, the registry and the route collection freeze (`ExtensionApi::freeze()`). A late `registerObject` or `registerRelation` call throws `RegistryFrozenException`; a late `registerEndpoint` call throws a `RuntimeException` with the message `Route collection is frozen`.

## ExtensionApi methods

| Method | Purpose |
| --- | --- |
| `registerObject(ObjectDefinition)` | xPDO class under a public name |
| `registerRelation(string $object, RelationDefinition)` | Relation for `include=` |
| `registerEndpoint(...)` | Custom route with a handler |
| `registry()` | Access to the registered definitions |

## ObjectDefinition

```php
ObjectDefinition::create('locations')
    ->setName('locations')
    ->class(YmlLocation::class)
    ->fields(['id', 'title', 'lat', 'lng'])
    ->filterable(['id', 'city_id'])
    ->sorts(['id', 'title'])
    ->readable()
    ->creatable(false)
    ->hiddenFields(['internal_note'])
    ->protectedFields(['owner_id'])
    ->contexts(['web']);
```

Flags: `readable`, `creatable`, `updatable`, `deletable`, `searchable`, `hiddenFields`, `protectedFields`, `immutableFields`, `requiredFields`, `primaryKey`, `contexts`, `contextAccessGated`.

`contextAccessGated` disables the check against the `contexts` list and switches access control to an ACL check against the context key of the specific record. The core `contexts` object is marked this way.

## Request chain events

| Event | When |
| --- | --- |
| `OnMxHeadlessRegister` | Register objects, relations, endpoints |
| `OnMxHeadlessRegisterMiddleware` | Before the pipeline is built; `registrar`: `prepend` / `append` |
| `OnMxHeadlessBeforeRequest` | After auth, before the handler. Replace the request with `$modx->Event->returned = ['request' => $request]` |
| `OnMxHeadlessAfterRequest` | After the handler. Replace the response with `$modx->Event->returned = ['response' => $response]` |

## Next steps

- [Registering objects](objects)
- [Custom endpoints](endpoints)
- [MiniShop3](minishop3)
