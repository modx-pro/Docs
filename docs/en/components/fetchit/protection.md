---
title: Spam protection
description: How FetchIt protects forms from spam, what the visitor sees, a full-page cache, refusal counters and plugin events
---

# Spam protection

Every FetchIt form is protected right after the install, with nothing to configure. The checks run before FormIt or your snippet — both for FetchIt submissions and for forms sent without JavaScript.

The [`fetchit.protection`](/en/components/fetchit/settings#fetchitprotection) setting turns it all off. Turn it off for debugging only.

## What is always checked

**Token.** A hidden `fetchit_token` field is added to the form, signing the key of the form, the time the page was output and a random number. The token is single-use and needs no session. A new token is only issued in answer to a well-signed token of that form, so a bot that never loaded the page cannot submit it. The answer to a submission carries the next token in the `X-FetchIt-Token` header, so the form can be sent again without a reload.

**Fill time.** A form sent sooner than `fetchit.protection.min_time` seconds after the page was output (3 by default) is refused. A resend counts from the same output, so a person who fixed a field after an error is not refused.

**Trap field.** A hidden field with a random name per installation: people do not see it and browser autofill does not recognise it. A bot that fills it gets an answer of success with the `successMessage` of the form, but the form is not processed and no e-mail is sent. Such cases go to the MODX log.

**Rate limit.** By default one form can be sent from one address no more than 10 times in 10 minutes. The `fetchit.protection.rate_limit` and `fetchit.protection.rate_window` settings hold the numbers. Every attempt with a well-signed token counts, refused ones included. Replaying an old token therefore does not get around the limit. Since 4.1.0 IPv6 addresses are counted by their /64 network.

The service fields are removed from `$_POST` before FormIt, so they never reach e-mails. The signing key is generated when the package is installed and lives in `fetchit.protection.secret`.

## Proof of work

Off by default, for when spam gets through the checks above. It works only while `fetchit.protection` is on.

`fetchit.protection.pow` sets the difficulty in bits: `0` turns it off, and it never goes above 24 — anything higher, or not a number, is logged and replaced. Before a submission the browser looks for a number `n` whose SHA-256 of `token:n` starts with that many zero bits, and sends it in the `fetchit_pow` field.

The solving starts as soon as the visitor enters the form, so it is usually ready by the time the button is pressed, while every submission costs a bot processor time. At 16 bits it takes about 65 thousand hashes on average: roughly a third of a second on a computer, several times that on a phone. Every further bit doubles the time; 20 bits is about 16 times longer.

When a page from a cache asks for less than the server does, FetchIt solves the task again and sends the form once more.

::: warning
With proof of work on, a form cannot be sent without JavaScript.
:::

## Captcha

Put the service in `fetchit.captcha` and the keys from its dashboard in `fetchit.captcha.site_key` and `fetchit.captcha.secret_key`:

| Value | Service | How it works |
| --- | --- | --- |
| `turnstile` | [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) | A widget in a `.fetchit-captcha` block before the first `type="submit"` button, or at the end of the form when there is none |
| `recaptcha` | [Google reCAPTCHA v3](https://developers.google.com/recaptcha/docs/v3) | No widget; an answer is requested on every submission with the `fetchit` action. A score below `fetchit.captcha.min_score` (`0.5` by default) is refused |
| `smartcaptcha` | [Yandex SmartCaptcha](https://yandex.cloud/en/services/smartcaptcha) | Invisible mode; a challenge is shown only when the service is unsure |
| `hcaptcha` | [hCaptcha](https://www.hcaptcha.com/) | Since 4.1.0. The widget is in the same place as that of Turnstile. When the visitor has not ticked it, the check starts at the submission |

Until both keys are set the captcha stays off, and the log says what is missing — the same goes for a typo in the name of the service. FetchIt adds the script of the service itself and gets its answer before each submission.

The answer is checked on the server last among the protection checks (`OnFetchItBeforeProcess` plugins run after it), so bots without a token never reach the captcha service.

::: warning
The captcha works through FetchIt only: a form sent without JavaScript will not pass it.
:::

For a development site [Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) and [hCaptcha](https://docs.hcaptcha.com/#integration-testing-test-keys) have test keys:

- Turnstile:
  - site key `1x00000000000000000000AA`;
  - secret key `1x0000000000000000000000000000000AA`.
- hCaptcha:
  - site key `10000000-ffff-ffff-ffff-000000000001`;
  - secret key `0x0000000000000000000000000000000000000000`.

hCaptcha does not work on `localhost`. Give the site a name in the `hosts` file.

## What the visitor sees

A refusal arrives as an ordinary form error: a message from the lexicon, the `fetchit:error` event and a notification.

| Lexicon key | When |
| --- | --- |
| `fetchit_err_token` | the form is stale: no token, or one that does not fit |
| `fetchit_err_too_fast` | sent sooner than `min_time` |
| `fetchit_err_rate` | the rate limit is reached |
| `fetchit_err_store` | the protection store failed, for example a used token could not be written to it |
| `fetchit_err_pow` | the proof of work did not add up |
| `fetchit_err_captcha` | the captcha service did not accept the answer |
| `fetchit_err_captcha_unavailable` | the captcha service is unreachable or did not accept the secret key |
| `fetchit_err_captcha_client` | the captcha gave no answer in the browser: a blocker, a CSP, the visitor closed the challenge |

Three more messages arrive the same way but are not refusals of the protection:

| Lexicon key | When |
| --- | --- |
| `fetchit_err_too_large` | the data is [over the limits of PHP](/en/components/fetchit/examples/scenarios/files#server-limits) |
| `fetchit_err_timeout` | the server [did not answer in time](/en/components/fetchit/snippets/fetchit#how-long-to-wait-for-the-answer) |
| `fetchit_err_pending` | the previous attempt [is still being processed](/en/components/fetchit/snippets/fetchit#why-the-form-is-not-processed) |

The token of a page may go stale when the page was open for long or the signing key has changed. FetchIt then sends the form once more with a new token, and the visitor notices nothing.

Without JavaScript the message goes to `[[+fi.validation_error_message]]`, and the entered values are kept, as in the `tpl.FetchIt.example` chunk of the package.

## Full-page cache

nginx, a CDN or a static cache plugin gives every visitor the same page with the same token. The properties of the form are kept in the session of the visitor the page was output for. When other visitors send the form, they get the `fetchit_err_action_nf` message: the form was not found.

By default, pages with forms therefore have to be left out of such a cache. Since 4.1.0 you can turn on the [`fetchit.page_cache`](/en/components/fetchit/settings#fetchit.page_cache) setting instead. It changes how the forms work:

1. The properties of the forms are kept in the [protection store](#store). They stay there for 90 days after the page was last rendered. Being served from the cache does not count as rendering.
2. The script exchanges the token of the page for a fresh one with a single request. It does so on the first focus on the form. If there was no focus, the exchange comes before the first submission.
3. After the exchange the script waits for the time in `fetchit.protection.min_time` plus a quarter of a second. Only then does it send the form.

After turning it on, clear the page cache and keep pages in it for less than 90 days.

::: warning
Without JavaScript only the first submission from a cached page passes. All visitors share its token, and it is not accepted twice.
:::

More about this mode:

- Token exchanges have a rate limit of their own. Its numbers come from the same settings as for submissions.
- The token of a page that was ever cached can be exchanged until the `fetchit.protection.secret` key is changed. A new key revokes all tokens.
- The properties of a form may depend on the request, on `[[!+get.x]]` for example. Each combination then takes a record of its own in the store.

## Store

The protection remembers used tokens, counts submissions and keeps a few other kinds of data. Since 4.1.0 the [`fetchit.protection.store`](/en/components/fetchit/settings#fetchit.protection.store) setting says where. Its default value is `files`, and the data is kept like this:

| What | Where | Kept for |
| --- | --- | --- |
| Marks of used tokens | `core/cache/fetchit/tokens/` | `fetchit.protection.token_ttl` |
| Properties of forms for `fetchit.page_cache` | `core/cache/fetchit/forms/` | 90 days |
| Answers for [retries](/en/components/fetchit/snippets/fetchit#timeout-and-retries) | `core/cache/fetchit/answers/` | an hour |
| [Refusal counters](#refusal-counters) | `core/cache/fetchit/tallies/` | 7 days |
| Rate limit counters | the MODX cache | `fetchit.protection.rate_window` |

The "Clear cache" command resets only the rate limit counters. It leaves the folders in `core/cache/fetchit/` alone.

When a used token cannot be marked, the form is refused and the cause is logged.

### Several servers

If the site runs on several servers, set `fetchit.protection.store` to `db`. All of this data is then kept in the `fetchit_store` table in the database of the site. The installer creates the table, and it works on MySQL, MariaDB and SQL Server.

The clocks of the servers have to be in sync, over NTP for example.

::: warning Switching the store
Switching the store carries nothing over:

- a used token can be sent once more until the time in `fetchit.protection.token_ttl` runs out;
- a retry of an earlier submission is processed again;
- the refusal counters start from zero.

Switch the store at a quiet time. If `fetchit.page_cache` is on, clear the page cache afterwards.
:::

## Refusal counters

Since 4.1.0 the package installs a dashboard widget, "FetchIt: spam protection". For each of the last 7 days it shows how many submissions the protection let through and how many it refused. The refusals are split by reason:

- token;
- rate limit;
- trap field;
- proof of work;
- sent too fast;
- captcha not passed;
- captcha unavailable;
- refused by a plugin.

The numbers help to tune the `min_time`, `pow` and `rate_limit` settings.

You put the widget on a dashboard yourself. This is done in the manager, under Dashboards.

How to read the numbers:

- A submission that was let through has passed the protection. The validation of FormIt may still refuse it.
- Sometimes the script sends a form again by itself: the token was stale, or the proof of work became harder. Such a form counts twice, as a refusal and by the outcome of the resend.
- When the `fetchit.protection` setting is off, nothing is counted, not even refusals by plugins.
- Refusals caused by a failure of the store itself are not counted. Look for them in the log.
- The counters hold no visitor addresses and nothing of what the forms contained.

## What to keep in mind

- **Many forms in one session.** The session of a visitor keeps the properties of the 50 forms shown last. When one page has more forms, all the forms of that page are kept. An older page left open answers that the form was not found until it is reloaded. The `fetchit.page_cache` setting fixes this: the properties are in the protection store as well.
- **Forms loaded after the page.** Since 4.1.0 they are protected and sent like any other. What they need: [Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later).
- **A proxy or a CDN.** Every visitor arrives from one address, and the limit becomes shared across the site. To let FetchIt see the real addresses, fill in two settings:
  - in `fetchit.protection.proxies` list the addresses of the proxies, IPs or CIDR ranges, separated by commas. A range with a wrong mask is skipped;
  - in `fetchit.protection.ip_header` name the header with the address of the visitor, such as `X-Forwarded-For` or `CF-Connecting-IP`.
- **The log.** The [`fetchit.protection.log`](/en/components/fetchit/settings#fetchit.protection.log) setting says what goes to the MODX log. By default these are problems and refusals that may affect people.
- **On a development site** and in automated tests set `fetchit.protection.min_time` and `fetchit.protection.rate_limit` to `0`. Turning the whole protection off is for debugging only.

### FormIt 5.2 and later

FormIt 5.2 can send forms over AJAX on its own. For FetchIt forms that mode is turned off, or the form could be sent through the `action.php` of FormIt past the protection. FetchIt removes:

- the stored FormIt properties;
- the `fi.ajaxToken` placeholder;
- the `formit.js` script.

Forms that `[[!FormIt]]` itself outputs on the same page keep their AJAX mode.

Captchas in FetchIt forms have two peculiarities:

- The reCAPTCHA of FormIt 5.2 does not work, because it gets its answer through `formit.js`. Turn a captcha on with the `fetchit.captcha` setting.
- Captcha hooks that read the answer from their field themselves do work. `fetchit.captcha` must not be set to the same service then.

## Your own JavaScript instead of the bundled script

Your script has to send the form to `action.php` with the `X-FetchIt-Action` header equal to the `data-fetchit` attribute of the form, and a `pageId` field with the id of the page. On top of that it has to:

- send the `fetchit_token` field of the form and take the next token from the `X-FetchIt-Token` header of every answer;
- send the form once more with the new token when an answer carries `X-FetchIt-Refused: token`;
- with proof of work, send in `fetchit_pow` the solution for the token that goes in this request, and solve it again on a resend. On a `pow` refusal the `X-FetchIt-Pow` header tells the difficulty needed;
- with a captcha, send the answer of the service in the field of that service. reCAPTCHA v3 has to be run with the `fetchit` action.

| Captcha service | The field with the answer |
| --- | --- |
| Turnstile | `cf-turnstile-response` |
| reCAPTCHA | `g-recaptcha-response` |
| SmartCaptcha | `smart-token` |
| hCaptcha | `h-captcha-response` |

### The token exchange for cached pages

When `fetchit.page_cache` is on, the script also has to exchange the token before the first submission. The first focus on the form is the best moment: the fill time then passes while the visitor types.

1. Send a POST to `action.php` with the headers `X-FetchIt-Action` and `X-FetchIt-Exchange: 1`. Put the fields `fetchit_token` and `pageId` into the body.
2. Get the answer with status 204 and take the fresh token from its headers.
3. Send the form only after the fill time has passed since the exchange.

What the headers of the answer hold:

| Header | Value |
| --- | --- |
| `X-FetchIt-Token` | the fresh token |
| `X-FetchIt-Pow` | the difficulty of the proof of work |
| `X-FetchIt-Min-Time` | the fill time in seconds |
| `X-FetchIt-Refused` | the reason of a refusal: `token`, `rate` or `store`. It comes instead of a token, keep the token of the page then |

A `token` refusal may also come to the submission itself. If that answer has the `X-FetchIt-Min-Time` header, wait that long before the resend.

When `fetchit.page_cache` is off, the exchange request is answered with status 204 and neither a token nor a refusal.

## Your own rules

A plugin on the `OnFetchItBeforeProcess` event gets:

| Parameter | What is in it |
| --- | --- |
| `$action` | the key of the form |
| `$fields` | the submitted fields, without the service ones and without files |
| `$properties` | the properties of the snippet call, may be `null` |
| `$FetchIt` | the service instance |

To refuse a submission the plugin outputs a message for the visitor, or a lexicon key, through `$modx->event->output()`. Returning a string with `return` does not refuse anything: MODX only writes it to the log.

```php
// A plugin on the OnFetchItBeforeProcess event
$email = isset($fields['email']) && is_string($fields['email']) ? $fields['email'] : '';
if (preg_match('/@(mailinator|tempmail)\./i', $email)) {
    $modx->event->output('Disposable addresses are not accepted.');
}
```

The event fires with the protection off too.

## After the processing

Since 4.1.0 a plugin can learn how the processing by FormIt or your snippet ended. The `OnFetchItAfterProcess` event is there for that. One plugin for all forms can pass the submission to a CRM or write it to a log. It gets:

| Parameter | What is in it |
| --- | --- |
| `$action` | the key of the form |
| `$fields` | the submitted fields without the service ones. There are no files here, they are in `$_FILES` |
| `$properties` | the properties of the snippet call |
| `$response` | the answer as an array, or `null` when your snippet returned neither an array nor a JSON object |
| `$FetchIt` | the service instance |

`$response` has these keys:

| Key | What is in it |
| --- | --- |
| `success` | whether the form was accepted |
| `message` | the text of the message |
| `data` | the data of the answer, with FormIt the errors by field |
| `redirect` | the address, when the answer leads to another page |

For example, this passes only accepted submissions to a CRM:

```php
// A plugin on the OnFetchItAfterProcess event
if (!empty($response['success'])) {
    $modx->runSnippet('sendToCrm', ['fields' => $fields]); // a snippet of your site
}
```

One processed submission gives one event. It comes for a form sent by the script and for a form sent without JavaScript. A redirect and a turned off protection do not get in its way.

There is no event when:

- the protection or a plugin on `OnFetchItBeforeProcess` refused the submission;
- a [retry](/en/components/fetchit/snippets/fetchit#timeout-and-retries) got the kept answer;
- the form or the snippet was not found;
- the processing ended without an answer. A PHP error, `exit` or `die(json_encode(…))` causes this. Return the answer of your snippet with `return`.

::: warning What not to do in the plugin

- Do not make long requests: the visitor waits for the plugin to finish.
- Do not call `exit` or `$modx->sendRedirect()`.
- Do not change the `fi.` placeholders: without JavaScript the page renders after the plugin.

:::

The plugin does not change the answer to the visitor. Its output is ignored, and its exceptions are logged.

::: tip Several forms with the protection off
When the protection is off, a form sent without JavaScript is processed by every FetchIt call on the page with different properties. Each processing gives an event. Give the FormIt calls a `&submitVar` property. FormIt then passes over a form that is not its own, and there is no extra event.
:::
