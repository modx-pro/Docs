---
title: FetchIt class
description: "Properties and methods of the FetchIt class: the list of forms, notifications, starting the forms and a strict Content-Security-Policy"
---

# FetchIt class

The global class is declared in the script of the component. The plugin loads the file in `<head>` with `defer`, so it does not block parsing. The name of the class comes from the `fetchit.frontend.js.classname` setting.

Types for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript).

## FetchIt.forms

- Type: `HTMLFormElement[]`

It holds every form an instance was created for. When a form is taken off the page, it leaves the list too.

## FetchIt.instances

- Type: `Map`

Key: the form element, value: the instance.

```js
const form = document.querySelector('#form')
const fetchit = FetchIt.instances.get(form)
```

## FetchIt.Message

- Type: `object` (not declared by default)

Instances call the methods that are there: `before`, `after`, `success`, `error`, `reset`. This is how notifications are added without touching the core.

```js
FetchIt.Message = {
  before() {
    // Before the form is sent
  },
  after(message) {
    // A FetchIt answer came
  },
  success(message) {
    // The form was accepted
  },
  error(message) {
    // The form was refused or could not be sent
  },
  reset() {
    // The form was reset
  },
}
```

`after`, `success` and `error` get the `message` string from the answer of the server — empty when the processing snippet sent none. The hooks run before the event of the same moment (except `reset`: it runs after `fetchit:reset`), so cancelling the event does not undo them. An exception in a hook is logged with its name and does not keep the answer from the form.

::: warning
`before` is called before `fetchit:before`, that is, before client-side validation. If validation cancels the submission, `after` does not come — so do not turn on a spinner or disable the button in `before`. How to build a submit indicator: [example](/en/components/fetchit/examples/scenarios/loading).
:::

`FetchIt` appears once the deferred `fetchit.js` has run, so set `FetchIt.Message` from a deferred script loaded after it, or on `DOMContentLoaded`.

The `fetchit.frontend.default.notifier` setting turns on the [built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications). What happens to your `Message` depends on its hooks:

- when `Message` is not set, the built-in notifications work;
- when it has neither `success` nor `error`, the built-in notifications are added to your hooks;
- when it has at least one of the two, only your `Message` stays.

To have the built-in notifications added to your hooks, set `Message` in a deferred script. A `DOMContentLoaded` handler is too late for that: the forms have been started by then.

Ready examples: [notifications](/en/components/fetchit/examples/notifications/).

## FetchIt.createNotifier(options)

The built-in notifications as an object for `FetchIt.Message` — to turn them on without the system setting, or with other options:

```js
FetchIt.Message = FetchIt.createNotifier({ closeLabel: 'Close', duration: 4000 })
```

| Option | Default | Description |
| --- | --- | --- |
| `closeLabel` | `Close` | The label of the close button |
| `duration` | `6000` | How long a message stays, in milliseconds; `0` means until it is closed |

## FetchIt.observe(options)

Since 4.1.0. The method starts the forms of the page and keeps watching it. A form inserted later gets an instance of its own. For a form taken off the page [`destroy()`](/en/components/fetchit/frontend/instance#destroy) is called.

The script calls the method itself on `DOMContentLoaded`. Another call only applies the options:

| Option | Description |
| --- | --- |
| `defaultNotifier` | Show the answers with the built-in notifications |
| `notifierCloseLabel` | The label of the close button of a notification |

When the config of a form is broken, or the form could not start, it is sent the normal way, with a page reload. The cause appears in the console. The other forms are not affected.

## FetchIt.init(root)

Since 4.1.0. The method starts the forms inside `root` right away, and `root` itself when it is a form. Without an argument it takes the whole `document`.

You rarely need this method: FetchIt picks up an inserted form by itself a moment later. Call it when you need the instance as soon as the form is inserted. More: [Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later).

```js
container.append(form)
FetchIt.init(form)
FetchIt.instances.get(form).setError('email', 'Check the address')
```

## FetchIt.create(config)

The method creates instances for the forms with the key `config.action` and then calls `observe()`. When no form matches, a warning appears in the console.

In FetchIt 4.0 this method started all the forms. Since 4.1.0 it is called by pages cached with FetchIt 4.0.

The method also matters for a class of your own from the `fetchit.frontend.js.classname` setting. How the page starts the forms depends on the methods of the class:

| What the class has | What the page calls |
| --- | --- |
| a `create()` of its own | `create(config)` once for each form key, as in 4.0, then `observe()` |
| no `observe()` | only `create(config)`, for the forms on the page when it loads |

## FetchIt.events

The names of all the events. Take them from here when you extend the class:

```js
FetchIt.events.success // 'fetchit:success'
FetchIt.events.progress // 'fetchit:progress'
```

## FetchIt.notify(hook, message)

Calls a `FetchIt.Message` hook when it is there. An exception in the hook is logged.

## FetchIt.isResponse(value)

`true` when the value looks like a FetchIt answer: an object with a boolean `success`. This is how the script tells the answer of the component from a PHP error page or an answer of a firewall.

## FetchIt.sanitizeHTML(str)

Strips HTML tags from a string. `setError` and `setFormMessage` use it.

## FetchIt.hasErrorMessage(message)

`true` when the message is not empty after stripping and trimming. Empty and whitespace errors from the server are not drawn on the fields.

## FetchIt.tokenField / FetchIt.powField

The names of the service fields of the [spam protection](/en/components/fetchit/protection): `fetchit_token` and `fetchit_pow`.

## FetchIt.defaultRequestErrorMessage

A fallback text for when the form could not be sent (a network error, an answer that is not FetchIt's) and the config of the form carries no message — for example, a page cached before the component was upgraded. Normally the visitor sees `fetchit_err_request` from the lexicon.

## Content-Security-Policy

Since 4.1.0 the forms also work on a site whose security policy forbids inline scripts. That is a policy without `'unsafe-inline'` in `script-src`. FetchIt adds no inline code to the page. The options are in the `<meta name="fetchit">` tag, and the `fetchit.js` file starts the forms.

The policy has to allow:

- the script file. You can allow it by its address, for example with `'self'`, or by a `nonce`. The site itself puts the `nonce` attribute on the tag, FetchIt does not add one;
- the [captcha](/en/components/fetchit/protection#captcha) service, if a captcha is on.

### A class or a file of your own

The `fetchit.frontend.js.classname` and `fetchit.frontend.js` settings can name a class or a file of your own. The page then keeps an inline script that starts the forms, and a strict policy blocks it.

Forms with a class of your own are started by `fetchit.js` in that case. For this the class has to be a property of `window`:

```js
class Forms extends FetchIt {
  // …
}

window.Forms = Forms
```

A file of your own that replaces `fetchit.js` has to start the forms itself.

### The trap field

Visitors must not see the trap field of the [protection](/en/components/fetchit/protection). An inline style normally hides it. A policy without `'unsafe-inline'` in `style-src` blocks such styles, so the field has a fallback:

1. At first the `hidden` attribute hides it.
2. Then `fetchit.js` starts the form and applies the blocked style itself.

::: warning When the field still shows
Some styles of a site are stronger than the `hidden` attribute. For example, the rule `form div { display: flex }` shows every `div` in the form. Under a strict policy visitors then see the trap:

- until `fetchit.js` starts the form;
- all the time, when JavaScript is off or a script of your own works instead of `fetchit.js`.

A form with the trap filled in is not processed, and the visitor sees a success message. To keep requests from being lost, add this rule to the styles of the site:

```css
[hidden] {
  display: none !important;
}
```

:::

How the styles of the notifications behave under a strict policy: [Built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications).

## When the class is already there

A file script with `defer` runs after the document is parsed. By the time your `defer` file runs, `FetchIt` is available if its tag comes after the script of the component.

Inline without `defer`:

```js
document.addEventListener('DOMContentLoaded', () => {
  console.log(typeof FetchIt)
})
```
