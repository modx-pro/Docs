---
title: ISR revalidation
description: meta.revalidate in webhooks for Next.js and Nuxt
---

# ISR revalidation

Tags in `meta.revalidate` help invalidate the headless frontend cache after changes made through the mxHeadless API.

## Flow

```text
Mutation via mxHeadless API → outbox → worker POST → your /api/revalidate → purge Next.js / Nuxt cache
```

mxHeadless does not call the frontend synchronously inside the API HTTP request. Delivery is async via the [webhook worker](workers).

## Admin edits do not emit events

Events are emitted only for mutations through the mxHeadless API: `Services\ObjectService` calls `Services\MutationHooks::afterMutation()` after create, update, and delete. The package plugin hangs on a single `OnHandleRequest`; the package has no `OnResourceSave` or `OnManagerEvent` listeners.

Practical consequence: saving a resource in the MODX admin invalidates neither the mxHeadless cache nor the frontend cache. Options:

1. Edit content through the mxHeadless API.
2. Add your own site-side plugin on `OnResourceSave` that calls your `/api/revalidate`.
3. Call your revalidate handler manually.

## Tag format

Strings in `meta.revalidate`:

| Tag | Invalidate when |
| --- | --- |
| `mxheadless:resources` | Any resource change |
| `mxheadless:resources:{id}` | One resource |
| `mxheadless:uri:{path}` | Page by URI |
| `mxheadless:context:{key}` | Context content |
| `mxheadless:resources:list` | Resource deleted (lists) |
| `mxheadless:resources:{parentId}` | Child changed (parent menu) |

Map tags to router paths in your revalidate handler.

## Signature verification

Delivery header: `X-MxHeadless-Signature`. The package format is `t=<unix>,v1=<hex>`, where `v1` is HMAC-SHA256 of the string `"{t}.{rawBody}"` keyed with the subscription secret. The package never produces a literal `sha256=<hex>`.

The subscriber rejects the request if parsing the header does not yield both fields or if the difference from `time()` exceeds 300 seconds.

## Next.js App Router example

`app/api/revalidate/route.ts`:

```typescript
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';

export async function POST(request: NextRequest) {
  const secret = process.env.MXHEADLESS_WEBHOOK_SECRET ?? '';
  const rawBody = await request.text();
  const header = request.headers.get('x-mxheadless-signature') ?? '';

  if (secret && !verifySignature(secret, rawBody, header)) {
    return NextResponse.json({ error: 'invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    type: string;
    meta?: { revalidate?: string[] };
  };

  for (const tag of event.meta?.revalidate ?? []) {
    revalidateTag(tag);
  }

  return NextResponse.json({ revalidated: true, type: event.type });
}

function verifySignature(secret: string, body: string, header: string): boolean {
  let timestamp: number | null = null;
  let signature: string | null = null;

  for (const part of header.split(',')) {
    const [key, value] = part.trim().split('=');
    if (key === 't') timestamp = Number(value);
    if (key === 'v1') signature = value;
  }

  if (timestamp === null || signature === null) return false;
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;

  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.${body}`)
    .digest('hex');

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
```

The subscription secret in MODX and the frontend env must match.

## Subscription

1. Create a row in `mxheadless_webhook_subscriptions` via `bin/webhook-subscribe.php`.
2. URL: `https://frontend.example/api/revalidate`
3. Events: exact names `resources.created,resources.updated,resources.deleted` or `*`
4. Secret shared with the frontend
5. [Worker](workers) on cron every minute

Event matching is strict: only an exact name from the list or the literal `*` matches. Prefix patterns such as `resources.*` are not supported; a subscription using them receives no events at all.

See also [Webhooks](/components/mxheadless/operations/webhooks) and [Next.js](/components/mxheadless/examples/nextjs).

## mxHeadless cache invalidation

A mutation through the API raises tag versions in the MODX cache (namespace `mxheadless/tags`):

- `object:{name}` for all requests to that object
- `context:{context_key}` for context content

The versions are part of the HTTP cache key together with path, query, and context, so any API mutation clears `GET`/`HEAD` entries for that object and context. Without a mutation, an entry lives until `mxheadless_cache_ttl`. Requests with credentials use a private cache and are not stored.
