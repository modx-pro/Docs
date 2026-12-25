---
title: FetchIt class
description: "Static properties and methods of FetchIt: forms, instances, Message, observe, init, create, createNotifier, sanitizeHTML and a strict Content-Security-Policy"
---

# FetchIt class

The global class is declared in the script of the component. The plugin loads the file in `<head>` with `defer`, so it does not block parsing. The name of the class comes from the `fetchit.frontend.js.classname` setting.

Types for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript).

## FetchIt.forms

- Type: `HTMLFormElement[]`

Every form an instance was created for. A form taken off the page leaves the list.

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

With the `fetchit.frontend.default.notifier` setting on and no `Message` set, FetchIt puts the [built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications) there when it starts the forms. When your `Message` has neither `success` nor `error`, they are added to it — provided `Message` is set before `DOMContentLoaded`: in a deferred script, not in a `DOMContentLoaded` handler of your own.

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

Since 4.1.0. Starts the forms of the page and watches it: forms inserted later get an instance, and [`destroy()`](/en/components/fetchit/frontend/instance#destroy) is called on removed ones. The script calls the method itself on `DOMContentLoaded`; another call only applies the options:

| Option | Description |
| --- | --- |
| `defaultNotifier` | Show the answers with the built-in notifications |
| `notifierCloseLabel` | The label of the close button of a notification |

A form whose config is broken, or that cannot start, is sent the normal way and the cause is logged in the console. The other forms are not affected.

## FetchIt.init(root)

Since 4.1.0. Starts the forms in `root` (`document` by default) right away, `root` itself included. It is for when you need the instance as soon as the form is inserted: [Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later).

```js
container.append(form)
FetchIt.init(form)
FetchIt.instances.get(form).setError('email', 'Check the address')
```

## FetchIt.create(config)

Creates instances for the forms with the key `config.action` and then calls `observe()`. When no form matches, the console gets a warning.

In FetchIt 4.0 this method started all the forms. Since 4.1.0 it is called by pages cached with FetchIt 4.0. It also matters for a class of your own in `fetchit.frontend.js.classname`:

- a class with a `create()` of its own gets one `create(config)` call per form key, as in 4.0, and then `observe()`;
- a script of your own without `observe()` gets only the `create()` calls, for the forms on the page when it loads.

## FetchIt.events

The names of the events (`before`, `success`, `retry`, `progress` and the rest). Handy when extending the class.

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

Since 4.1.0 the forms also work under a policy without `'unsafe-inline'` in `script-src`. FetchIt adds no inline code to the page: the options are in `<meta name="fetchit">`, and `fetchit.js` starts the forms itself. The policy has to allow:

- the script file, by its address (`'self'`) or by a `nonce` that the site puts on the tag. FetchIt adds no `nonce` of its own;
- with a [captcha](/en/components/fetchit/protection#captcha), also what its service needs.

When `fetchit.frontend.js.classname` or `fetchit.frontend.js` names a class or a file of your own, the page keeps the inline script that starts the forms. When the policy blocks it:

- the bundled `fetchit.js` starts your class, provided the class is a property of `window`:

  ```js
  class Forms extends FetchIt {
    // …
  }

  window.Forms = Forms
  ```

- a file of your own that replaces `fetchit.js` has to start the forms itself.

The trap field of the [protection](/en/components/fetchit/protection) stays hidden under a policy without `'unsafe-inline'` in `style-src` too. The browser then blocks the style that hides the field, so the `hidden` attribute hides it at first, and `fetchit.js` applies the blocked style itself when it starts the form.

::: warning
The `hidden` attribute has no effect when the styles of the site set `display` on every `div` in a form, as `form div { display: flex }` does. Under such a policy visitors then see the field until `fetchit.js` starts the form. Without JavaScript, or with a script of your own instead of `fetchit.js`, they see it all the time. A form with the field filled in is not processed, although the answer says it was a success. Add this rule to the styles of the site:

```css
[hidden] {
  display: none !important;
}
```

:::

On the styles of the notifications under a strict policy: [Built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications).

## When the class is already there

A file script with `defer` runs after the document is parsed. By the time your `defer` file runs, `FetchIt` is available if its tag comes after the script of the component.

Inline without `defer`:

```js
document.addEventListener('DOMContentLoaded', () => {
  console.log(typeof FetchIt)
})
```
