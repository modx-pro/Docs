---
title: Events
description: "fetchit:before, after, success, error, retry, progress, reset: detail, cancelling and order"
---

# Events

Since 4.1.0 the events are dispatched on the form itself and bubble. Listen on the form, on an element around it, or on `document` for all the forms of the page. In FetchIt 4.0 the events came to `document` only.

```js
// One form that is already on the page
document.querySelector('#callback').addEventListener('fetchit:success', (e) => {
  console.log(e.detail.response.message)
})
```

In Alpine and Vue the listener can go right into the markup: `<form @fetchit:success="open = false">`.

Take the form from `event.detail.form`, not from `event.target`, which may be another node. For a form that is loaded later, listen on `document`. The events of a form that was taken off the page before the answer came reach it too. `stopPropagation()` on the form or an element around it keeps the event from `document`.

`event.detail` holds the form (`form`), its data (`formData`) and the FetchIt instance (`fetchit`), and from `fetchit:after` on also the answer of the server (`response`). `fetchit:reset` has only `form` and `fetchit`.

Types of `detail` for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript). Examples in the [form](/en/components/fetchit/examples/form/), [notification](/en/components/fetchit/examples/notifications/), [modal](/en/components/fetchit/examples/modals/) and [validation](/en/components/fetchit/examples/validation/) sections.

| Event | When | Cancelling (`event.preventDefault()`) |
| --- | --- | --- |
| `fetchit:before` | before the submission; fields can be added to `formData` | the form is not sent |
| `fetchit:after` | a FetchIt answer came | the answer is not processed: no field errors, no message, no `fetchit:success` or `fetchit:error`, no clearing |
| `fetchit:success` | the form was accepted; the form message and the notification are already shown. The address to go to, if any, is in `detail.redirect` | the fields are not cleared, no redirect |
| `fetchit:error` | the form was refused or could not be sent | the field errors and the form message are not shown |
| `fetchit:retry` | before a [retry of the submission](/en/components/fetchit/snippets/fetchit#timeout-and-retries) (since 4.1.0) | the retry is not sent, the visitor sees the error |
| `fetchit:progress` | a part of a form with files was sent (since 4.1.0) | not possible |
| `fetchit:reset` | the form is being reset: its button, `form.reset()` or after a success; the fields still hold their values | not possible |

The order on submit: `Message.before` → `fetchit:before` → check of the data size → request → `Message.after` → `fetchit:after` → on an error `Message.error` + `fetchit:error` + `setError` / `setFormMessage('validation')` → on a success `setFormMessage('success')` + `Message.success` + `fetchit:success` → `grecaptcha.reset()` when a widget is on the page → with `clearFieldsOnSuccess`, the reset of the form → the redirect, when the answer leads to another page.

The `FetchIt.Message` hooks run before the event of the same moment, so cancelling the event does not undo them.

## fetchit:before

Add fields or stop the submission:

```js
document.addEventListener('fetchit:before', (e) => {
  const { formData, fetchit } = e.detail

  formData.set('utm_source', 'landing')

  if ((formData.get('name') || '').length < 3) {
    fetchit.setError('name', 'The name is too short')
    e.preventDefault()
  }
})
```

## fetchit:after

Any FetchIt answer:

```js
document.addEventListener('fetchit:after', (e) => {
  const { response } = e.detail
  console.log(response.success, response.message, response.data)
})
```

`message` and `data` are always there, even when the processing snippet left them out: an empty string and an empty object.

## fetchit:success

A successful submission. Handy to close a modal or send an analytics goal:

```js
document.addEventListener('fetchit:success', (e) => {
  const { form, response } = e.detail
  if (form.id === 'callback') {
    ym(12345678, 'reachGoal', 'form_' + form.id)
  }
})
```

Cancelling the event keeps the fields filled and the visitor on the page.

`detail.redirect` holds the address FetchIt [goes to after the event](/en/components/fetchit/snippets/fetchit#redirect-after-a-submission). It is not in `response`.

## fetchit:error

A validation error, a refusal of the [protection](/en/components/fetchit/protection), an error in the logic of the snippet — or a request that never arrived. `response.data` holds the map of field to message.

```js
document.addEventListener('fetchit:error', (e) => {
  const { response, error } = e.detail

  if (response === null) {
    // No FetchIt answer: network, timeout, someone else's answer, a captcha with no answer, too much data
    console.error(error)
    return
  }

  console.warn(response.data)
})
```

When there is no answer, `error.name` can tell the cause:

- `TimeoutError`: the time of the `&timeout` property ran out;
- `TooLargeError`: the data is [over the limits of the server](/en/components/fetchit/examples/scenarios/files#server-limits), and the form was not sent.

## fetchit:retry

Since 4.1.0. An attempt failed, and another follows after a pause. `detail` also has `attempt` (the number of the retry, from 1) and `error` (why the attempt failed).

```js
document.addEventListener('fetchit:retry', (e) => {
  const { form, attempt } = e.detail
  form.querySelector('[data-status]').textContent = `No connection, retry ${attempt}…`
})
```

Cancelling the event ends the retries, and the visitor sees the error of the last attempt.

## fetchit:progress

Since 4.1.0. It comes while a form with at least one file is being sent. A form without files does not get it. `detail` also has `loaded` and `total`: the bytes sent and the bytes to send, the other fields included.

```js
document.addEventListener('fetchit:progress', (e) => {
  const { form, loaded, total } = e.detail
  form.querySelector('[data-status]').textContent = `Uploaded ${Math.floor(loaded / total * 100)}%`
})
```

- For a small form the event may come only once.
- When `loaded` reaches `total`, the form is sent but the answer is still to come.
- `loaded` goes back when the form is sent from the start again: on a retry, or when the server asked for a new token or more proof of work. In the second case there is no `fetchit:retry`.

`fetch()` does not report the upload, so FetchIt sends forms with files through `XMLHttpRequest`. Ready progress bars, the percentage on the button and the reset after the answer: [File uploads](/en/components/fetchit/examples/scenarios/files#upload-progress).

## fetchit:reset

A reset of the form: its reset button, `form.reset()` or the clearing after a success. The fields still hold their values at that moment, so they can be read. Hiding your own UI over the standard clearing belongs here too.
