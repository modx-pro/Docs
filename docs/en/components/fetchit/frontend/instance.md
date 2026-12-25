---
title: FetchIt instance
description: "Methods of a FetchIt instance: field errors, form messages, disabling the fields, going to another page and detaching from the form"
---

# FetchIt instance

Access: `FetchIt.instances.get(formElement)`. In events the instance is in `e.detail.fetchit`.

Types of the methods for TypeScript: [`fetchit.d.ts`](/en/components/fetchit/frontend/typescript).

Properties:

| Property | Description |
| --- | --- |
| `form` | `HTMLFormElement` |
| `config` | The config of the form from the `data-fetchit-config` attribute: the address to send to, the page ID, the error classes, the options of the submission and the protection |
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

Marks a field invalid:

- puts the error classes and `aria-invalid` on it;
- writes the text into `[data-error]`;
- since 4.1.0 links the field to that text through `aria-describedby`.

The message goes through `sanitizeHTML`. An empty string or a string of spaces is ignored. The method does not move the focus.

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

Since 4.1.0. The method opens the page a successful answer leads to. FetchIt calls it itself after `fetchit:success`.

It takes `http:` and `https:` addresses. A relative address is resolved against the page.

| What the method returns | What it means |
| --- | --- |
| `true` | the page is being left, the form stays disabled until then |
| `false` | the visitor stays on the page, the form is available again |

The method can be overridden. You need this when the address gives a file to download: the page does not change, and the form would stay disabled. Return `false` for such an address:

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

The address can be passed to a router of your own in the same way.

## destroy()

Since 4.1.0. The method detaches FetchIt from the form:

- takes the form out of `FetchIt.instances` and `FetchIt.forms`;
- removes the listeners;
- stops the proof of work;
- removes the captcha widget.

When a form is taken off the page, the script calls the method itself. A form put back on the page gets a new instance.
