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
| `focusError` | `1` | Since 4.1.0. Move the focus to the first invalid field, see [Accessibility of errors](/en/components/fetchit/selectors#accessibility-of-errors) |
| `redirectTo` | | Since 4.1.0. Where to [go after a successful submission](#redirect-after-a-submission): a resource ID or an address. With FormIt it is the property of its `redirect` hook |
| `redirectParams` | | Since 4.1.0. The parameters of the `redirectTo` address, a JSON object |
| `timeout` | `0` | Since 4.1.0. How many seconds to wait for the answer to one attempt; `0` means no limit, see [Timeout and retries](#timeout-and-retries) |
| `retries` | `0` | Since 4.1.0. How many times to send the form again when no answer came, `0` to `5` |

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

An address works in place of a resource ID. A path without a domain is taken from the address of the site (`site_url`).

Your snippet may also call `$modx->sendRedirect()` itself: the browser gets a successful answer with the address to go to.

The script goes there after the [`fetchit:success`](/en/components/fetchit/frontend/events#fetchitsuccess) event; the address is in `event.detail.redirect`. How to show a message first or cancel the redirect: [Redirect to another page](/en/components/fetchit/examples/scenarios/redirect).

Without JavaScript the `redirectTo` of your own snippet has no effect: the visitor stays on the page with the form.

## Timeout and retries

Since 4.1.0 a submission can survive a poor connection. Both properties are off by default.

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

- `timeout` limits the wait for one attempt, in seconds, with the upload of files and the reading of the answer included. Give large files enough time.
- `retries` sends the form again after a network error, a timeout or a 502, 503 or 504 from a proxy. The pauses between attempts are 1, 2 and 4 seconds, then 8 seconds each. A FetchIt answer, one with field errors included, is not retried.

A retry does not process the form a second time. Every submission has a key (the `X-FetchIt-Submission` header), and the server keeps the answer to it for an hour in the [protection store](/en/components/fetchit/protection#store). When the form arrived and the answer was lost, the retry gets the same answer. While the first attempt is still being processed, the server answers with status 409 and the `fetchit_err_pending` message, and the script waits for the next attempt.

::: warning
When the store cannot be written to, the form is processed without a key, and a retry may process it again. The cause goes to the MODX log.
:::

When the last attempt runs out of time, the visitor sees `fetchit_err_timeout`: the form may have been sent already. If they send it again with the same data, it goes with the same key and is not processed twice. This works only with `retries` above zero. A changed or reset form counts as a new submission.

The [`fetchit:retry`](/en/components/fetchit/frontend/events#fetchitretry) event comes before each retry and can cancel it.

## Forms loaded later

Since 4.1.0 FetchIt picks up forms that appear after the page has loaded: a modal loaded over AJAX, a pdoPage list, mFilter2 results. Every form carries its config in the `data-fetchit-config` attribute, so no extra code is needed. The script forgets a form that is taken off the page.

The HTML of the form has to come from an uncached `[[!FetchIt]]` call, so that the form has a token of its own.

When the page itself has no FetchIt form and gets one later, add the script with the `FetchItScript` snippet. It has no properties:

::: code-group

```modx
[[!FetchItScript]]
```

```fenom
{'!FetchItScript' | snippet}
```

:::

Put the call into the markup of the template, not inside an attribute. A cached `[[FetchItScript]]` works too: it leaves the marker `<!--FetchItScript-->` in the page, and on every view the plugin adds the script by that marker and takes the marker out. A plugin that strips HTML comments has to run after the FetchIt plugin, whose priority on `OnWebPagePrerender` is `-10`.

A form inserted by your own code is picked up a moment later. When you need the instance at once, call [`FetchIt.init()`](/en/components/fetchit/frontend/class#fetchitinitroot):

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

The client posts `FormData` (including files) to `actionUrl` with the `X-FetchIt-Action` header. The body also gets `pageId`: the resource ID where the snippet was called. For a fragment loaded into another page it is the resource of the fragment. The form is processed in the context of that resource.

Since 4.1.0 the connector takes only a page the visitor may open. When it is unpublished, deleted or closed by access policies, the form is processed in the `web` context with no resource.

An empty POST to `action.php` without an action redirects to the site start page.

## Service fields

Right after the form tag the snippet adds the hidden fields of the [spam protection](/en/components/fetchit/protection): the token and the trap field. The script adds the solution of the proof of work and the answer of the captcha when it sends the form. They are all removed from `$_POST` before FormIt or your snippet, so they reach neither e-mails nor `fields`.

The snippet also sets `method="post"` and the `data-fetchit` and `data-fetchit-config` attributes on the form, replacing any values of its own.

## Where action parameters live

The action key is an md5 of the call parameters. Properties go into `$_SESSION['FetchIt'][$action]` or, when there is no session, into the cache `fetchit/props_*` for one hour. The session keeps the 50 forms shown last. If front-end sessions are off or the cache is cleared aggressively, you can get `fetchit_err_action_nf`. Check sessions and cache TTL, and turn on [`fetchit.page_cache`](/en/components/fetchit/protection#full-page-cache) for pages from a full-page cache.

## Chunk without pdoTools

If pdoTools is installed, the chunk renders through it. Otherwise it uses `modX::getChunk`.
