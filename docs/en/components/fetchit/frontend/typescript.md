---
title: TypeScript
description: "FetchIt types for sites written in TypeScript: fetchit.d.ts, event details and form instances"
---

# TypeScript

The types live in `assets/components/fetchit/js/fetchit.d.ts`. Copy the file into your project or reference it:

```ts
/// <reference path="../assets/components/fetchit/js/fetchit.d.ts" />

document.addEventListener('fetchit:error', event => {
  // response is null when no FetchIt answer came, the cause is then in error
  if (event.detail.response === null) {
    console.error(event.detail.error)
  }
})

const form = document.querySelector('form')
if (form) {
  FetchIt.instances.get(form)?.setError('email', 'Check the address')
}
```

The file describes the `FetchIt` class, the config and the instance of a form, the notifications and the `detail` of every event. The script of the component is checked against the same file, so the types do not drift apart from the code.

::: warning
Remove any FetchIt declaration of your own (`declare var FetchIt: any`): the two would clash.
:::

## What is described

| Type | What it is |
| --- | --- |
| `FetchItStatic` | the global `FetchIt` with all its static properties and methods |
| `FetchItConfig` | the config of a form, which the snippet writes into `data-fetchit-config` |
| `FetchItObserveOptions` | the options of `FetchIt.observe()` |
| `FetchItInstance` | a form instance with all its methods |
| `FetchItResponse` | the answer of the server: `success`, `message`, `data` |
| `FetchItMessage` | the notification hooks `before`, `after`, `success`, `error`, `reset` |
| `FetchItNotifierOptions` | the options of `FetchIt.createNotifier()` |
| `FetchItBeforeDetail` and the other `*Detail` types | the `detail` of each event |

The event map is added to `DocumentEventMap` and, since 4.1.0, to `ElementEventMap`. A listener on `document` and a listener on the form itself therefore both know the type of `event.detail` without a cast:

```ts
form.addEventListener('fetchit:success', event => {
  console.log(event.detail.response.message)
})
```
