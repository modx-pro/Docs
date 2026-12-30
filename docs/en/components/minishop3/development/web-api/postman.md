---
title: Postman collection
description: "A ready-to-use Postman collection and environment for MiniShop3 Web API integration testing"
---

# Postman collection

The collection covers all 58 Web API routes (`/api/v1`) from `config/routes/web.php`. Use it for manual walks through the scenarios or run it with Postman Collection Runner / Newman.

## Download

- [Web API collection](/components/minishop3/minishop3-web-api.postman_collection.json)
- [Environment](/components/minishop3/minishop3-web-api.postman_environment.json)

The source of truth lives in the MiniShop3 repository: `core/components/minishop3/tests/Postman/`. The contract test `tests/Unit/Router/PostmanCollectionContractTest.php` compares the requests with the routes, so the collection cannot silently drift from the code.

## Import and first request

1. Import both JSON files in Postman (**Import → File**).
2. Select the **MiniShop3 Web API - local** environment.
3. Set `baseUrl` to the full `api.php` URL, e.g. `https://shop.example/assets/components/minishop3/api.php`.
4. Run **Customer - Auth → Token get (bootstrap)**. The response contains `data.token`; the built-in test script stores it in the `token` variable.
5. Check **Health** and **Catalog → Product list** — both are public.

## Variables

| Variable | Source |
| --- | --- |
| `token` | `data.token` from `login`, `token/get`, `token/refresh` (set automatically) |
| `customerId`, `tokenExpiresAt` | `data.customer.id` and `data.expires_at` from the same responses |
| `productId`, `categoryId`, `deliveryId`, `paymentId` | IDs of test entities on your site |
| `productKey` | `data.last_key` from the **Cart add** response |
| `addressId`, `addressHash` | `data.id` and `data.hash` from **Address create** |
| `orderId` | from **Order submit** or **Orders list** |
| `resetToken`, `verificationToken` | tokens from emails (manually) |
| `webhookSignature` | provider HMAC signature of the raw body (manually) |

The environment contains no passwords or secrets: all sensitive values are empty and are filled during a run.

## Collection structure

| Folder | What it checks |
| --- | --- |
| Health | API availability |
| Catalog - Product / Category | catalog, filters, gallery, category tree |
| Checkout discovery | active deliveries and payments |
| Cart | add, change, remove, clean |
| Order - Checkout | draft, fields, cost, address, submit |
| Customer - Auth | token, login, register, password reset, email verification |
| Customer - Cabinet | profile, addresses, order history and cancellation |
| Webhooks | delivery and payment callbacks with a provider signature |

## Typical run

```text
Token get → Health → Product list → Category tree
→ Delivery list / Payment list (take real IDs)
→ Cart add → Cart get → Order set fields → Order cost → Order submit
→ Login → Me → Addresses list → Address create → Orders list
→ Token refresh
```

## Limitations

- The HttpOnly `ms3_token` cookie cannot be read by Postman scripts: the token is taken from the response body only. Bootstrap via `/customer/token/get` is required.
- The default limit is 60 requests per minute per IP (`ms3_rate_limit_max_attempts`). Raise it on the test site for a full run.
- `/order/submit` requires a non-empty cart and a compatible delivery/payment pair.
- Webhook requests carry sample bodies: the format and headers depend on the provider; without a valid signature the response is `401`.

See also: [Endpoint map](endpoints), [Examples](examples), [Errors](errors).
