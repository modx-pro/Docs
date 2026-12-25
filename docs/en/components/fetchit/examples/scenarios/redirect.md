---
title: Redirect to another page
description: Redirect to a "Thank you" or order page after a successful FetchIt form submission
---

# Redirect to another page

After the submission the visitor is often taken to a separate page: "Thank you for your request", the order page, the account area. Since 4.1.0 this needs no JavaScript.

## The page is known in advance

With FormIt add the `redirect` hook last and name the page in `redirectTo`:

::: code-group

```modx
[[!FetchIt?
  &form=`callback.tpl`
  &hooks=`email,redirect`
  &emailTo=`sales@example.com`
  &redirectTo=`15`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'callback.tpl',
  'hooks' => 'email,redirect',
  'emailTo' => 'sales@example.com',
  'redirectTo' => 15,
]}
```

:::

`15` is the ID of the page the form leads to. [Your own snippet](/en/components/fetchit/snippets/custom) needs no hook, `redirectTo` is enough. All the properties: [Redirect after a submission](/en/components/fetchit/snippets/fetchit#redirect-after-a-submission).

## The address depends on the data

When the address is known only during the processing, after an order is created for example, your own snippet makes an ordinary MODX redirect:

```php
<?php
/** @var modX $modx */
/** @var array $fields */
if (empty($fields)) {
    return '';
}

// ... check the fields and create the request
$orderId = 42;

$modx->sendRedirect($modx->makeUrl(15, '', ['order' => $orderId], 'full'));
```

FetchIt passes the address to the script with a successful answer, and the page changes. The message is then the standard one, `fetchit_success_submit` from the lexicon.

## Show a message before the redirect

The visitor will most likely not notice the success notification on the original page: the page changes at once. To give them time to read it, cancel the redirect in `fetchit:success` and make it later:

```js
document.addEventListener('fetchit:success', (e) => {
  const { form, redirect, fetchit } = e.detail
  if (!redirect) {
    return
  }

  e.preventDefault()
  form.reset()
  setTimeout(() => fetchit.navigate(redirect), 1500)
})
```

Cancelling the event also turns off the clearing of the fields, so the listener resets the form itself. The reset removes the `[data-success]` message too, so this option is meant for [notifications](/en/components/fetchit/examples/notifications/).

## Address in the markup

This way also works in FetchIt 4.0. The address is in an attribute of the form, and one script serves all forms of the site:

::: code-group

```modx
<form action="[[~[[*id]]]]" method="post" data-redirect="[[~15]]">
```

```fenom
<form action="{$_modx->resource.id | url}" method="post" data-redirect="{15 | url}">
```

:::

```js
document.addEventListener('fetchit:success', ({ detail: { form } }) => {
  if (form.dataset.redirect) {
    window.location.assign(form.dataset.redirect)
  }
})
```
