---
title: Custom endpoints
description: registerEndpoint in the mxHeadless Extension API
---

# Custom endpoints

`ExtensionApi::registerEndpoint()` adds routes outside the generic `/objects/{name}` routes. The `ExtensionApi` instance is available in the `OnMxHeadlessRegister` event parameters under the `api` key. `Application` only exposes the `extensionApi()` getter; there is no `extension()` method. See the [overview](overview).

## Basic registration

```php
<?php
use Psr\Http\Message\ServerRequestInterface;

/** @var \MxHeadless\Extension\ExtensionApi $api */
$api = $modx->event->params['api'];

$api->registerEndpoint(
    'newsletter.subscribe',
    ['POST'],
    '/newsletter/subscribe',
    static fn (ServerRequestInterface $request, array $params): array => [
        'data' => ['subscribed' => true],
    ],
    'newsletter.write',
    false,
);
```

Arguments: route name, methods, path (relative to `/v1`), handler, `permission` (the scope checked for an API key or OAuth token), the `public` flag, followed by `defaults`, description, tags, and parameters. The handler receives a `ServerRequestInterface` and an array of path parameters and returns an `array`.

Two special cases in `RouteDispatcher`:

- A handler may return a `ResponseInterface`; that response is sent as-is, without an envelope.
- A `POST` to a route whose name ends in `.create` gets status `201`. All other responses get `200`.

The `public` flag controls keyless access (the `Authorizer` logic):

- `public=true` with no `permission` set — the route is fully open to anonymous users for every HTTP method.
- `public=true` with `permission` set — anonymous access is allowed only for the safe methods `GET`/`HEAD`; `POST`/`PUT`/`PATCH`/`DELETE` require an identity and the scope.
- `public=false` — every method requires credentials and the `permission`.

After `freeze()`, a late `registerEndpoint` call throws a `RuntimeException` with the message `Route collection is frozen`.

## Metadata for catalog and OpenAPI

Optional arguments appear in `GET /meta/endpoints` and live OpenAPI:

```php
use MxHeadless\Routing\RouteParameter;

$api->registerEndpoint(
    'newsletter.subscribe',
    ['POST'],
    '/newsletter/subscribe',
    $handler,
    'newsletter.write',
    false,
    [],
    'Subscribe email to newsletter',
    ['Newsletter'],
    [
        new RouteParameter('email', 'query', true, 'Subscriber email', ['type' => 'string', 'format' => 'email']),
    ],
);
```

Path parameters in `{braces}` are inferred automatically. A `RouteParameter` with the same name overrides the inferred path param.

## See also

- [Swagger and OpenAPI](/components/mxheadless/api/swagger)
- [Object registration](objects)
