---
title: FetchIt snippet
description: FetchIt snippet properties, FormIt, redirect after a submission, timeout and retries, forms loaded over AJAX, files and property sets
---

# FetchIt snippet

The snippet renders the form chunk, stores call parameters under an action key, and registers the front-end script. On submit, `action.php` loads those parameters, runs the checks of the [protection](/en/components/fetchit/protection) and calls the snippet from `snippet` (FormIt by default).

## Parameters

| Parameter | Default | Description |
| --- | --- | --- |
| `form` | `tpl.FetchIt.example` | Chunk with the form markup. With pdoTools it can be `@FILE`, `@INLINE` and Fenom |
| `snippet` | `FormIt` | Handler. You can use `FormIt@PropertySet` |
| `actionUrl` | `[[+assetsUrl]]action.php` | Connector URL |
| `clearFieldsOnSuccess` | `1` | Clear fields after a successful AJAX response |
| `formState` | `1` | Since 4.1.0. Put the [state of the submission](/en/components/fetchit/selectors#data-fetchit-state-and-aria-busy) into `data-fetchit-state` of the form |
| `ariaBusy` | `1` | Since 4.1.0. Put `aria-busy="true"` on the form while it is sent |
| `focusError` | `1` | Since 4.1.0. Move the focus [to the first invalid field](/en/components/fetchit/selectors#accessibility-of-errors) |
| `redirectTo` | | Since 4.1.0. The resource ID or the address that [opens after a successful submission](#redirect-after-a-submission). With FormIt it is the property of its `redirect` hook |
| `redirectParams` | | Since 4.1.0. A JSON object with the parameters for the `redirectTo` address |
| `timeout` | `0` | Since 4.1.0. How many seconds to [wait for the answer](#timeout-and-retries) to one attempt. `0` means no limit |
| `retries` | `0` | Since 4.1.0. How many times to [send the form again](#timeout-and-retries) when no answer came: `0` to `5` |

All other parameters go to the named snippet. For FormIt that means the usual `hooks`, `validate`, `emailTo`, `validationErrorMessage`, `successMessage`, `placeholderPrefix`, and so on.

On AJAX, `successMessage` lands in the response `message` and in `[data-success]`.

## Example

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &hooks=`email`
  &emailSubject=`Email subject`
  &emailTo=`info@domain.com`
  &validate=`name:required,email:required`
  &validationErrorMessage=`The form contains errors!`
  &successMessage=`Message sent successfully!`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'hooks' => 'email',
  'emailSubject' => 'Email subject',
  'emailTo' => 'info@domain.com',
  'validate' => 'name:required,email:required',
  'validationErrorMessage' => 'The form contains errors!',
  'successMessage' => 'Message sent successfully!',
]}
```

:::

## Redirect after a submission

Since 4.1.0 FetchIt takes the visitor to another page after a successful submission by itself.

With FormIt its `redirect` hook works as it does for a normal submission:

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &hooks=`email,redirect`
  &emailTo=`info@domain.com`
  &redirectTo=`15`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'hooks' => 'email,redirect',
  'emailTo' => 'info@domain.com',
  'redirectTo' => 15,
]}
```

:::

[Your own snippet](/en/components/fetchit/snippets/custom) needs no hook, just the `redirectTo` and `redirectParams` properties:

::: code-group

```modx
[[!FetchIt?
  &snippet=`MySnippet`
  &form=`myForm.tpl`
  &redirectTo=`15`
  &redirectParams=`{"from":"callback"}`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'snippet' => 'MySnippet',
  'form' => 'myForm.tpl',
  'redirectTo' => 15,
  'redirectParams' => '{"from":"callback"}',
]}
```

:::

You can give an address instead of a resource ID. A path without a domain is taken from the address of the site in the `site_url` setting.

Your snippet can also open another page itself, with a `$modx->sendRedirect()` call. The browser gets a successful answer with the address to go to.

The page changes after the [`fetchit:success`](/en/components/fetchit/frontend/events#fetchitsuccess) event. A listener can show a message first or cancel the redirect. The [Redirect to another page](/en/components/fetchit/examples/scenarios/redirect) scenario has examples.

::: warning
Without JavaScript the `redirectTo` property of your own snippet has no effect. The visitor stays on the page with the form.
:::

## Timeout and retries

Since 4.1.0 you can limit the wait for the answer and send the form again over a poor connection. Both properties are off by default.

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &timeout=`15`
  &retries=`2`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'timeout' => 15,
  'retries' => 2,
]}
```

:::

### How long to wait for the answer

The `timeout` property sets how many seconds to wait for the answer to one attempt. The upload of files and the reading of the answer count too. Give large files enough time.

When the last attempt runs out of time, the visitor sees the `fetchit_err_timeout` message. It warns that the form may have been sent already.

### When the form is sent again

The `retries` property sets the number of retries. The form is sent again when:

- there was a network error;
- the time ran out;
- a proxy answered with 502, 503 or 504.

An answer with field errors is not retried: the form arrived, and FetchIt processed it.

The pauses between attempts grow: 1, 2 and 4 seconds, then 8 seconds each. The [`fetchit:retry`](/en/components/fetchit/frontend/events#fetchitretry) event comes before each retry and can cancel it.

### Why the form is not processed twice

Every submission has a key. The script sends it in the `X-FetchIt-Submission` header, and the server keeps the answer in the [protection store](/en/components/fetchit/protection#store) for an hour. That makes a retry safe:

- When the form arrived and the answer was lost, the retry gets the same answer.
- When the first attempt is still being processed, the server answers with status 409 and the `fetchit_err_pending` message. The script waits for the next attempt.

The key also helps when the attempts are over and the visitor sends the form again themselves. With the same data it goes with the same key. If the visitor changed or reset the form, it is a new submission.

There is a key only when `retries` is above zero.

::: warning
When the store cannot be written to, the form is processed without a key. A retry may then process it again. The cause goes to the MODX log.
:::

## Forms loaded later

Since 4.1.0 a form may appear on the page after it has loaded. For example:

- in a modal loaded over AJAX;
- in a pdoPage list;
- in mFilter2 results.

This needs no extra code: every form has a config of its own in the `data-fetchit-config` attribute. When a form is taken off the page, the script forgets it.

::: warning
Output such a form with an uncached `[[!FetchIt]]` call. It then has a token of its own.
:::

### When the page has no forms yet

The FetchIt script is added to the page together with a form. If the form comes only later, add the script with the `FetchItScript` snippet. It has no properties:

::: code-group

```modx
[[!FetchItScript]]
```

```fenom
{'!FetchItScript' | snippet}
```

:::

Put the call into the markup of the template, not inside an attribute.

A cached `[[FetchItScript]]` call works too. It leaves the marker `<!--FetchItScript-->` in the page. On every view the FetchIt plugin finds the marker, adds the script and removes the marker.

::: warning
The marker is lost when another plugin strips HTML comments before FetchIt. The FetchIt plugin has priority `-10` on the `OnWebPagePrerender` event. The other plugin has to run after it.
:::

### When you need the instance at once

A form inserted by your own code is picked up a moment later. If you cannot wait, call [`FetchIt.init()`](/en/components/fetchit/frontend/class#fetchitinitroot):

```js
const response = await fetch('/callback-form')
modal.innerHTML = await response.text()
FetchIt.init(modal)

const fetchit = FetchIt.instances.get(modal.querySelector('form'))
```

## FormIt and reCAPTCHA

FormIt errors `recaptcha`, `recaptchav2_error`, and `recaptchav3_error` collapse into one key `data.recaptcha` in the AJAX response. In markup use `data-error="recaptcha"`. After success the client calls `grecaptcha.reset()` if the widget is on the page.

::: warning
The reCAPTCHA of FormIt 5.2 gets its answer through `formit.js`, which is disabled in FetchIt forms together with FormIt's AJAX mode. For such forms turn the captcha on with the [`fetchit.captcha`](/en/components/fetchit/protection#captcha) setting.
:::

## FormIt and property sets

::: code-group

```modx
[[!FetchIt?
  &snippet=`FormIt@ContactForm`
  &form=`tpl.contact`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'snippet' => 'FormIt@ContactForm',
  'form' => 'tpl.contact',
]}
```

:::

Property set parameters merge with the call. Explicit FetchIt parameters win when building `$scriptProperties` for the snippet.

## Files and context

The script sends the data of the form, files included, to the address from `actionUrl`. It passes the key of the form in the `X-FetchIt-Action` header.

The `pageId` field goes along with the data. It is the ID of the resource the snippet was called from, and the form is processed in the context of that resource. For a form loaded into another page as a fragment, it is the ID of the fragment resource.

Since 4.1.0 the server takes only a page the visitor may open. The form is processed in the `web` context with no resource when the page is:

- unpublished;
- deleted;
- closed by access policies.

An empty POST to `action.php` without an action redirects to the site start page.

## Service fields

The [spam protection](/en/components/fetchit/protection) adds service fields to the form:

- the snippet puts the token and the trap field right after the form tag;
- the script adds the solution of the proof of work and the answer of the captcha when it sends the form.

They are removed from `$_POST` before the processing. These fields reach neither e-mails nor `fields`.

The snippet itself sets `method="post"` and the `data-fetchit` and `data-fetchit-config` attributes on the form. If the tag already has them, their values are replaced.

## Where action parameters live

When a form arrives, the server finds the properties of its call by the action key. The key is an md5 of those properties. They are kept in one of two places:

| Where | When | For how long |
| --- | --- | --- |
| `$_SESSION['FetchIt'][$action]` | there is a session | while the form is among the 50 shown last |
| the MODX cache, `fetchit/props_*` | there is no session | an hour |

When the properties are not found, the visitor sees the `fetchit_err_action_nf` message. Check that:

- front-end sessions are on;
- the cache is not cleared too often;
- the [`fetchit.page_cache`](/en/components/fetchit/protection#full-page-cache) setting is on for pages from a full-page cache.

## Chunk without pdoTools

If pdoTools is installed, the chunk renders through it. Otherwise it uses `modX::getChunk`.
