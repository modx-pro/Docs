---
title: Events
description: "FetchIt events: where to listen, what event.detail holds, what cancelling does and the order they come in"
---

# Events

Since 4.1.0 the form dispatches the events itself, and they bubble up the page. In FetchIt 4.0 the events came to `document` only.

You can listen for an event in three places:

- on the form itself, when you need only that form;
- on an element around the form, such as a modal;
- on `document`, when you need all the forms of the page.

```js
// One form that is already on the page
document.querySelector('#callback').addEventListener('fetchit:success', (e) => {
  console.log(e.detail.response.message)
})

// All the forms of the page, those that appear later included
document.addEventListener('fetchit:success', (e) => {
  console.log(e.detail.form.id, e.detail.response.message)
})
```

In Alpine and Vue the listener can go right into the markup:

```html
<form @fetchit:success="open = false">
```

::: tip Take the form from `event.detail.form`
The answer may come when the form is no longer on the page. For example, the visitor closed a modal and its markup was removed. The events of such a form still reach `document`, but `event.target` is then `document` and not the form. `event.detail.form` always holds the form.
:::

::: warning The listener on `document` does not run
Check whether other code calls `stopPropagation()` on the form or on an element around it. That call stops the event, and it never reaches `document`.
:::

## What `event.detail` holds

| Field | What it is | Which events have it |
| --- | --- | --- |
| `form` | the form | all |
| `fetchit` | the [FetchIt instance](/en/components/fetchit/frontend/instance) of this form | all |
| `formData` | the data being sent | all except `fetchit:reset` |
| `response` | the answer of the server | `fetchit:after`, `fetchit:success`, `fetchit:error`. In `fetchit:error` it is `null` when no FetchIt answer came |
| `error` | the cause of the failure | `fetchit:retry`, and `fetchit:error` when no FetchIt answer came |
| `redirect` | the address the page goes to | `fetchit:success`, when the answer leads to another page |
| `attempt` | the number of the retry, counted from 1 | `fetchit:retry` |
| `loaded` | the bytes sent so far | `fetchit:progress` |
| `total` | the bytes to send | `fetchit:progress` |

Types of `detail` for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript). Examples in the [form](/en/components/fetchit/examples/form/), [notification](/en/components/fetchit/examples/notifications/), [modal](/en/components/fetchit/examples/modals/) and [validation](/en/components/fetchit/examples/validation/) sections.

## All events

| Event | When | Cancelling (`event.preventDefault()`) |
| --- | --- | --- |
| `fetchit:before` | before the submission; fields can be added to `formData` | the form is not sent |
| `fetchit:after` | a FetchIt answer came | the answer is not processed: no field errors, no message, no `fetchit:success` or `fetchit:error`, no clearing |
| `fetchit:success` | the form was accepted, its message and the notification are already shown | the fields are not cleared, no redirect |
| `fetchit:error` | the form was refused or could not be sent | the field errors and the form message are not shown |
| `fetchit:retry` | since 4.1.0: before a [retry of the submission](/en/components/fetchit/snippets/fetchit#timeout-and-retries) | the retry is not sent, the visitor sees the error |
| `fetchit:progress` | since 4.1.0: a part of a form with files was sent | not possible |
| `fetchit:reset` | the form is being reset: its button, `form.reset()` or after a success; the fields still hold their values | not possible |

## Order of events

This is what happens after the submit button is pressed:

1. The `Message.before` hook is called.
2. `fetchit:before` comes. The submission can still be cancelled here.
3. FetchIt checks the size of the data against the limits of the server. When there is too much data, no request is made.
4. The form is sent to the server. While files are uploading, `fetchit:progress` comes. Before each retry `fetchit:retry` comes.
5. The server has answered. The `Message.after` hook is called, then `fetchit:after` comes.
6. The rest depends on the answer.

   On an error:

   1. The `Message.error` hook is called.
   2. `fetchit:error` comes.
   3. FetchIt shows the field errors and the message of the form.

   On a success:

   1. FetchIt shows the message of the form.
   2. The `Message.success` hook is called.
   3. `fetchit:success` comes.
   4. The reCAPTCHA widget is reset if the site added one itself.
   5. The fields are cleared if `clearFieldsOnSuccess` is on. `fetchit:reset` comes at that moment.
   6. Another page opens if the answer leads to one.

When there is too much data, or the server never answered, there is no fifth step. `Message.error` is called, `fetchit:error` comes, and the form shows a message about the failure.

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

When the event is cancelled, the fields stay filled and the visitor stays on the page.

A successful answer may lead to another page. FetchIt [opens it after the event](/en/components/fetchit/snippets/fetchit#redirect-after-a-submission), and the address is in `detail.redirect`. It is not in `response`.

## fetchit:error

A validation error, a refusal of the [protection](/en/components/fetchit/protection), an error in the logic of the snippet — or a request that never arrived. `response.data` holds the map of field to message.

```js
document.addEventListener('fetchit:error', (e) => {
  const { response, error } = e.detail

  if (response === null) {
    // No FetchIt answer came, the cause is in error
    console.error(error)
    return
  }

  console.warn(response.data)
})
```

There is no FetchIt answer when:

- the connection dropped;
- the time of the `&timeout` property ran out;
- something other than FetchIt answered, such as PHP with an error page;
- the captcha gave no answer in the browser;
- the data is [over the limits of the server](/en/components/fetchit/examples/scenarios/files#server-limits), and the form was not sent.

`error.name` tells two of these causes:

| `error.name` | What happened |
| --- | --- |
| `TimeoutError` | the time ran out |
| `TooLargeError` | there is too much data |

## fetchit:retry

Since 4.1.0. The event comes when an attempt has failed and the form will be sent again after a pause. `attempt` holds the number of the retry, and `error` holds the cause of the failure.

```js
document.addEventListener('fetchit:retry', (e) => {
  const { form, attempt } = e.detail
  form.querySelector('[data-status]').textContent = `No connection, retry ${attempt}…`
})
```

When the event is cancelled, there are no more retries. The visitor sees the error of the last attempt.

## fetchit:progress

Since 4.1.0. The event comes while a form with at least one file is being sent. A form without files does not get it.

Two fields let you work out the percentage. `loaded` holds the number of bytes sent, and `total` holds the number to send. They count the whole form, the other fields included.

```js
document.addEventListener('fetchit:progress', (e) => {
  const { form, loaded, total } = e.detail
  form.querySelector('[data-status]').textContent = `Uploaded ${Math.floor(loaded / total * 100)}%`
})
```

- For a small form the event may come only once.
- When `loaded` equals `total`, the form is sent, but the answer is still to come.
- On a retry the form is sent from the start, and `loaded` goes back.
- The same happens when the server asks for a new token or a harder proof of work. There is no `fetchit:retry` in that case.

FetchIt sends forms with files through `XMLHttpRequest`, because `fetch()` does not report the upload.

The [File uploads](/en/components/fetchit/examples/scenarios/files#upload-progress) scenario has ready progress bars and a button with the percentage.

## fetchit:reset

A reset of the form: its reset button, `form.reset()` or the clearing after a success. The fields still hold their values at that moment, so they can be read. Hiding your own UI over the standard clearing belongs here too.
