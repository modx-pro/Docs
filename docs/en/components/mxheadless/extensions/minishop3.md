---
title: MiniShop3
description: MiniShop3 catalog and orders via mxHeadless Extension API
---

# MiniShop3

[MiniShop3](https://github.com/modx-pro/MiniShop3) connects through the Extension API. mxHeadless core has no shop dependency. MS3 docs on this site: [/components/minishop3/](/components/minishop3/).

## Typical objects

The names `products`, `ms_categories`, `orders`, and the rest are an example integration registered through the Extension API. mxHeadless core ships no MiniShop3 bridge and none of these objects: a separate integration registers them (the full example is in the [repository](https://github.com/Ibochkarev/mxHeadless/blob/main/docs/ru/extensions/minishop3.md)).

| Name | Description |
| --- | --- |
| `products` | Products (price, SKU, options) |
| `ms_categories` | Product categories. The `categories` name is taken by core `modCategory` |
| `orders` | Orders. Not public: scope and ACL only |
| `order_addresses` | Addresses |
| `product_options` | Options |
| `product_links` | Product links |

Orders require a scope following the `{name}.read` pattern, that is `orders.read`, plus MODX ACL. They are never public.

## Registration example

```php
<?php
use MxHeadless\Definition\ObjectDefinition;
use MxHeadless\Definition\RelationDefinition;

/** @var \MxHeadless\Extension\ExtensionApi $api */
$api = $modx->event->params['api'];

$api->registerObject(
    ObjectDefinition::create('products')
        ->setName('products')
        ->class('MiniShop3\\Model\\msProduct')
        ->fields(['id', 'pagetitle', 'alias', 'uri', 'price', 'article', 'parent', 'published'])
        ->filterable(['id', 'parent', 'price', 'published', 'article'])
        ->sorts(['id', 'price', 'pagetitle'])
        ->readable()
);

$api->registerRelation('products', RelationDefinition::create('category')
    ->to('ms_categories') // category object name; core `categories` is modCategory
    ->toOne()
    ->foreignKeyField('parent')
    ->fields(['id', 'pagetitle', 'alias'])
);
```

Full example with `orders` is in the [repository](https://github.com/Ibochkarev/mxHeadless/blob/main/docs/ru/extensions/minishop3.md).

## Storefront

```bash
# Category grid (requires a key/token with the products.read scope)
curl -s 'https://example.com/api/v1/objects/products?filter[parent]=15&filter[published]=1&sort=price&limit=24' \
  -H 'Authorization: Bearer mxh_...'

# Product with category
curl -s 'https://example.com/api/v1/objects/products/101?include=category' \
  -H 'Authorization: Bearer mxh_...'
```

The generic `/objects/{name}` routes are not public, so every curl example needs the `Authorization: Bearer mxh_...` header.

## Two APIs

| | mxHeadless | MiniShop3 Web API |
| --- | --- | --- |
| Purpose | Catalog, CMS, admin orders | Cart, checkout, customer token |
| Entry | `/api/v1/...` | `assets/components/minishop3/api.php?route=/api/v1/...` |
| Envelope | `{ data, meta, links }` | `{ success, message, data, ... }` |

Friendly URL `/api/v1/cart/...` is intercepted by the mxHeadless plugin and returns `404`. Call the cart through `api.php?route=`.

## CORS

`ms3_cors_allowed_origins` is a MiniShop3 setting, not an mxHeadless one. MS3 reads it while building the Web API middleware in `core/components/minishop3/config/routes/web.php` and passes it to `MiniShop3\Middleware\CorsMiddleware` together with a hardcoded `allow_credentials: true`. An empty value means same-origin-only CORS.

The mxHeadless package does not know this key: it only has `mxheadless_cors_*`. If a browser SPA calls both APIs, duplicate the origin in both settings.

## Frontend

Two base URLs (CMS and shop), a server proxy, or an nginx split. Nuxt and Next examples: [docs/examples in the repository](https://github.com/Ibochkarev/mxHeadless/tree/main/docs/examples).
