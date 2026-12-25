---
title: FetchIt instance
description: "Instance methods: field errors, form messages, disable/enable, navigate, destroy"
---

# FetchIt instance

Access: `FetchIt.instances.get(formElement)`. In events the instance is in `e.detail.fetchit`.

Types of the methods for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript).

Properties:

| Property | Description |
| --- | --- |
| `form` | `HTMLFormElement` |
| `config` | The config of the form from its `data-fetchit-config` attribute: `actionUrl`, `pageId`, classes, `clearFieldsOnSuccess`, `timeout`, `retries`, protection |
| `formData` | The data of the submission in progress or of the last one; `undefined` before the first |
| `fields` | The `input`, `select` and `textarea` elements of the form |
| `elements` | All elements of the form |

## clearErrors()

Clears errors from all fields.

```js
document.addEventListener('fetchit:after', (e) => {
  e.detail.fetchit.clearErrors()
})
```

## clearError(name)

Clears errors for one field. Returns `{ fields, errors, customErrors }`.

```js
const { fields, errors, customErrors } = fetchit.clearError('password')
```

## setError(name, message)

Marks a field invalid: classes, `aria-invalid`, text in `[data-error]` and, since 4.1.0, a link to it in `aria-describedby`. The method does not move the focus. The message goes through `sanitizeHTML`. An empty/whitespace string is ignored.

```js
document.addEventListener('fetchit:before', (e) => {
  const { formData, fetchit } = e.detail
  if (!formData.get('email')) {
    fetchit.setError('email', 'Enter an email')
    e.preventDefault()
  }
})
```

<!--@include: ../parts/validation.warning.md-->

## setFormMessage(type, message)

Shows a form-level message.

- `type`: `'success'` → `[data-success]`, otherwise → `[data-validation-error]`
- the paired block is hidden

```js
fetchit.setFormMessage('success', 'Done')
fetchit.setFormMessage('validation', 'Check the fields')
```

## clearFormMessages()

Hides and clears `[data-success]` and `[data-validation-error]`.

## disableFields() / enableFields()

During the request the script calls `disable` / `enable` itself. You can call them manually. Fields disabled in the markup stay disabled after a submission.

## getFields(name)

Array of fields with `name` or `name[]`.

## getErrors(name)

Elements `[data-error="name"]` and `[data-error="name[]"]`.

## getCustomErrors(name)

Elements `[data-custom="name"]` and `[data-custom="name[]"]`.

## navigate(url)

Since 4.1.0. Goes to the page of a successful answer; FetchIt calls the method after `fetchit:success`. It takes only `http:` and `https:` addresses and resolves relative ones against the page. It returns `true` when the page is being left and `false` when the visitor stays on it.

While the page is being left, the form stays disabled. When the address gives a file to download, the page does not change, and the method has to be overridden to return `false`:

```js
const fetchit = FetchIt.instances.get(form)
const navigate = fetchit.navigate.bind(fetchit)

fetchit.navigate = (url) => {
  if (!url.includes('/download/')) {
    return navigate(url)
  }

  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.src = url
  document.body.append(frame)
  return false
}
```

A router of your own is plugged in the same way.

## destroy()

Since 4.1.0. Detaches FetchIt from the form: takes it out of `FetchIt.instances` and `FetchIt.forms`, removes the listeners, stops the proof of work and removes the captcha widget. The script calls the method itself for a form taken off the page. A form put back on the page gets a new instance.
