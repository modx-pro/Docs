---
title: Spam protection
description: Token, fill time, trap field and rate limit, proof of work, captcha, full-page cache, refusal counters and plugin events
---

# Spam protection

Every FetchIt form is protected right after the install, with nothing to configure. The checks run before FormIt or your snippet — both for FetchIt submissions and for forms sent without JavaScript.

The [`fetchit.protection`](/en/components/fetchit/settings#fetchitprotection) setting turns it all off. Turn it off for debugging only.

## What is always checked

**Token.** A hidden `fetchit_token` field is added to the form, signing the key of the form, the time the page was output and a random number. The token is single-use and needs no session. A new token is only issued in answer to a well-signed token of that form, so a bot that never loaded the page cannot submit it. The answer to a submission carries the next token in the `X-FetchIt-Token` header, so the form can be sent again without a reload.

**Fill time.** A form sent sooner than `fetchit.protection.min_time` seconds after the page was output (3 by default) is refused. A resend counts from the same output, so a person who fixed a field after an error is not refused.

**Trap field.** A hidden field with a random name per installation: people do not see it and browser autofill does not recognise it. A bot that fills it gets an answer of success with the `successMessage` of the form, but the form is not processed and no e-mail is sent. Such cases go to the MODX log.

**Rate limit.** No more than `fetchit.protection.rate_limit` submissions of one form from one address per `fetchit.protection.rate_window` seconds — 10 per 10 minutes by default. Every attempt with a well-signed token counts, refused ones included, so replaying an old token does not get around the limit. Since 4.1.0 IPv6 addresses are counted by their /64 network.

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
| `hcaptcha` | [hCaptcha](https://www.hcaptcha.com/) | Since 4.1.0. A widget in the same place as Turnstile. When the visitor has not ticked it, the check starts at the submission |

Until both keys are set the captcha stays off, and the log says what is missing — the same goes for a typo in the name of the service. FetchIt adds the script of the service itself and gets its answer before each submission.

The answer is checked on the server last among the protection checks (`OnFetchItBeforeProcess` plugins run after it), so bots without a token never reach the captcha service.

::: warning
The captcha works through FetchIt only: a form sent without JavaScript will not pass it.
:::

For a development site Turnstile has [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/): site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. So does [hCaptcha](https://docs.hcaptcha.com/#integration-testing-test-keys): site `10000000-ffff-ffff-ffff-000000000001`, secret `0x0000000000000000000000000000000000000000`. hCaptcha does not work on `localhost`, so give the site a name in the `hosts` file.

## What the visitor sees

A refusal arrives as an ordinary form error: a message from the lexicon, the `fetchit:error` event and a notification.

| Lexicon key | When |
| --- | --- |
| `fetchit_err_token` | the form is stale: no token, or one that does not fit |
| `fetchit_err_too_fast` | sent sooner than `min_time` |
| `fetchit_err_rate` | the rate limit is reached |
| `fetchit_err_store` | the protection store failed: for example, the mark of a used token could not be written |
| `fetchit_err_pow` | the proof of work did not add up |
| `fetchit_err_captcha` | the captcha service did not accept the answer |
| `fetchit_err_captcha_unavailable` | the captcha service is unreachable or did not accept the secret key |
| `fetchit_err_captcha_client` | the captcha gave no answer in the browser: a blocker, a CSP, the visitor closed the challenge |

Three more messages arrive the same way but are not refusals of the protection: `fetchit_err_too_large` (the data is [over the limits of PHP](/en/components/fetchit/examples/scenarios/files#server-limits)), `fetchit_err_timeout` and `fetchit_err_pending` ([timeout and retries](/en/components/fetchit/snippets/fetchit#timeout-and-retries)).

When the token of a page is stale (the page was open for long, the key has changed), FetchIt sends the form once more with a new token by itself, and the visitor notices nothing.

Without JavaScript the message goes to `[[+fi.validation_error_message]]`, and the entered values are kept, as in the `tpl.FetchIt.example` chunk of the package.

## Full-page cache

nginx, a CDN or a static cache plugin gives every visitor the same page with the same token. The properties of the form are kept in the session of the visitor the page was output for, so everyone else is told that the form was not found (`fetchit_err_action_nf`). By default, pages with forms have to be left out of such a cache.

Since 4.1.0 you can turn on [`fetchit.page_cache`](/en/components/fetchit/settings#fetchit.page_cache) instead. Then:

- the properties of the forms are kept in the [protection store](#store) for 90 days after the page was last rendered (being served from the cache does not count);
- on the first focus on the form, or before the first submission if there was no focus, the script exchanges the token of the page for a fresh one with a single request;
- after the exchange the script waits `fetchit.protection.min_time` plus a quarter of a second before it sends the form.

After turning it on, clear the page cache and keep pages in it for less than 90 days.

::: warning
Without JavaScript only the first submission from a cached page passes: all visitors share its token, and it is not accepted twice.
:::

- Token exchanges have a rate limit of their own, with the same `fetchit.protection.rate_limit` and `fetchit.protection.rate_window`.
- The token of any page that was ever cached can be exchanged until `fetchit.protection.secret` is changed. A new key revokes all tokens.
- When the properties of a form depend on the request, on `[[!+get.x]]` for example, each combination takes a record of its own in the store.

## Store

The protection remembers used tokens, counts submissions and keeps a few other kinds of data. The [`fetchit.protection.store`](/en/components/fetchit/settings#fetchit.protection.store) setting, new in 4.1.0, says where. With `files`:

| What | Where | Kept for |
| --- | --- | --- |
| Marks of used tokens | `core/cache/fetchit/tokens/` | `fetchit.protection.token_ttl` |
| Properties of forms for `fetchit.page_cache` | `core/cache/fetchit/forms/` | 90 days |
| Answers for [retries](/en/components/fetchit/snippets/fetchit#timeout-and-retries) | `core/cache/fetchit/answers/` | an hour |
| [Refusal counters](#refusal-counters) | `core/cache/fetchit/tallies/` | 7 days |
| Rate limit counters | the MODX cache | `fetchit.protection.rate_window` |

"Clear cache" resets only the rate limit counters and leaves the folders in `core/cache/fetchit/` alone. When a used token cannot be marked, the form is refused and the cause is logged.

On several servers set it to `db`: all of the above moves to the `fetchit_store` table in the database of the site. The installer creates the table; it works on MySQL, MariaDB and SQL Server. The clocks of the servers have to be in sync (NTP).

::: warning
Switching the store carries nothing over. A token used before the switch can be sent once more until `token_ttl` runs out, a retry of an earlier submission is processed again, and the refusal counters start from zero. Switch at a quiet time and, with `fetchit.page_cache` on, clear the page cache afterwards.
:::

## Refusal counters

Since 4.1.0 the package installs a dashboard widget, "FetchIt: spam protection". For each of the last 7 days it shows how many submissions the protection let through and refused, by reason: token, rate limit, trap field, proof of work, sent too fast, captcha not passed, captcha unavailable, refused by a plugin. The numbers help to tune `min_time`, `pow` and `rate_limit`.

You put the widget on a dashboard yourself, under Dashboards in the manager.

- A submission that was let through has passed the protection, but the validation of FormIt may still refuse it.
- A form the script resent by itself, because of a stale token or a raised `pow`, counts twice: as a refusal and by the outcome of the resend.
- With `fetchit.protection` off nothing is counted, not even refusals by plugins.
- Refusals caused by a failure of the store itself are not counted; look for them in the log.
- The counters hold no visitor addresses and nothing of what the forms contained.

## What to keep in mind

- **Many forms in one session.** The session of a visitor keeps the properties of the 50 forms shown last, or of all the forms of one page when it has more. An older page left open answers that the form was not found until it is reloaded. With `fetchit.page_cache` the properties are also in the protection store, and such a page keeps working.
- **FormIt 5.2 and later** can send forms over AJAX on its own. For FetchIt forms that mode is turned off: FetchIt removes the stored FormIt properties, the `fi.ajaxToken` placeholder and `formit.js`, or the form could be sent through FormIt's `action.php` past the protection. FormIt forms of their own on the same page keep their AJAX mode. The reCAPTCHA of FormIt 5.2 gets its answer through `formit.js`, so it does not work in FetchIt forms: use `fetchit.captcha` instead. Captcha hooks that read the answer from their field themselves work, as long as `fetchit.captcha` is not set to the same service.
- **Forms loaded after the page** (a modal loaded over AJAX, pdoPage, mFilter2) are protected and sent like any other since 4.1.0. What they need: [Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later).
- **Behind a proxy or a CDN** every visitor arrives from one address and the limit becomes shared across the site. List the proxy addresses in `fetchit.protection.proxies` (IPs or CIDR, comma separated; a range with a wrong mask is skipped) and the header with the visitor's address in `fetchit.protection.ip_header` (`X-Forwarded-For`, `CF-Connecting-IP`).
- **The log**, `fetchit.protection.log`: `0` writes nothing, `1` (the default) writes problems and refusals that may affect people (the trap, the limit, writing the marks, an unreachable captcha service), `2` writes every refusal, captcha answers the service did not accept included. Mistakes in the captcha and proof-of-work settings and problems of the `fetchit_store` table are always logged.
- **On a development site** and in automated tests set `fetchit.protection.min_time` and `fetchit.protection.rate_limit` to `0`. Turning the whole protection off is for debugging only.

## Your own JavaScript instead of the bundled script

Your script has to send the form to `action.php` with the `X-FetchIt-Action` header equal to the `data-fetchit` attribute of the form, and a `pageId` field with the id of the page. On top of that it has to:

- send the `fetchit_token` field of the form and take the next token from the `X-FetchIt-Token` header of every answer;
- send the form once more with the new token when an answer carries `X-FetchIt-Refused: token`;
- with proof of work, send in `fetchit_pow` the solution for the token that goes in this request, and solve it again on a resend. On a `pow` refusal the `X-FetchIt-Pow` header tells the difficulty needed;
- with a captcha, send the answer of the service in its own field (`cf-turnstile-response`, `g-recaptcha-response`, `smart-token` or `h-captcha-response`), and run reCAPTCHA v3 with the `fetchit` action.

With `fetchit.page_cache` the script also has to exchange the token before the first submission. The first focus on the form is the best moment, so that the fill time passes while the visitor types:

- send a POST to `action.php` with the headers `X-FetchIt-Action` and `X-FetchIt-Exchange: 1` and the fields `fetchit_token` and `pageId`;
- from the answer with status 204 take the fresh token (`X-FetchIt-Token`), the difficulty of the proof of work (`X-FetchIt-Pow`) and the fill time in seconds (`X-FetchIt-Min-Time`);
- send the form only after that time has passed since the exchange;
- when `X-FetchIt-Refused` with `token`, `rate` or `store` comes instead of a token, keep the token of the page;
- when a `token` refusal of the submission itself carries `X-FetchIt-Min-Time`, wait that long before the resend.

Without `fetchit.page_cache` the exchange request is answered with 204 and neither a token nor a refusal.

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

Since 4.1.0 a plugin on the `OnFetchItAfterProcess` event learns how the processing by FormIt or your snippet ended. One plugin for all forms can pass the submission to a CRM or write it to a log. It gets:

| Parameter | What is in it |
| --- | --- |
| `$action` | the key of the form |
| `$fields` | the submitted fields, without the service ones and without files, which are in `$_FILES` |
| `$properties` | the properties of the snippet call |
| `$response` | the answer as an array: `success`, `message`, `data` (with FormIt, the errors by field) and `redirect` when the answer leads to another page. `null` when your snippet returned neither an array nor a JSON object |
| `$FetchIt` | the service instance |

```php
// A plugin on the OnFetchItAfterProcess event
if (!empty($response['success'])) {
    $modx->runSnippet('sendToCrm', ['fields' => $fields]); // a snippet of your site
}
```

The event fires for forms sent by the script and without JavaScript, also after a redirect and with the protection off. One processed submission gives one event. There is none when:

- the protection or a plugin on `OnFetchItBeforeProcess` refused the submission;
- a [retry](/en/components/fetchit/snippets/fetchit#timeout-and-retries) got the kept answer;
- the form or the snippet was not found;
- the processing ended without an answer: a PHP error, `exit` or `die(json_encode(…))`. Return the answer of your snippet with `return`.

::: warning
The visitor waits for the plugin to finish, so keep long requests out of it. Do not call `exit` or `$modx->sendRedirect()` in the plugin. Leave the `fi.` placeholders alone too: without JavaScript the page renders after the plugin.
:::

The plugin does not change the answer to the visitor: its output is ignored and its exceptions are logged.

With the protection off, a form sent without JavaScript is processed by every FetchIt call on the page with different properties, and each gives an event. Give the FormIt calls a `&submitVar`: a form FormIt passes over because of it gives none.
