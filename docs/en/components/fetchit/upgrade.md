---
title: Upgrading to FetchIt 4
description: One package instead of the 1.x and 3.x lines, the old API on MODX 2 and 3, and what may affect your code
---

# Upgrading to FetchIt 4

FetchIt 1.x was the package for MODX 2 and FetchIt 3.x the package for MODX 3. FetchIt 4 replaces both: one package installs on MODX 2.8 and on MODX 3, over either of the old ones, through Package Manager. System settings and chunks are kept.

::: warning
The FetchIt snippet and plugin are replaced on upgrade, together with the default properties of the snippet, so edits to their code and properties are lost. The snippet calls on your pages need no changes.
:::

## The old API still works

- In your own snippets get FetchIt like this: `$FetchIt = FetchIt::service($modx);`. The 1.x way (`$modx->getService('fetchit', 'FetchIt', MODX_CORE_PATH . 'components/fetchit/model/')`) and the 3.x way (`$modx->services->get('FetchIt')`, MODX 3 only) return the same object.
- The `FetchIt\FetchIt` class of 3.x is the same class, and `instanceof \FetchIt\FetchIt` works. `get_class()` now returns `FetchIt`.
- `storeActionProperties()` / `loadActionProperties()` and their 3.x names `saveActionProperties()` / `getActionProperties()`.
- Chunks through pdoTools (Fenom, `@FILE`) on both MODX 2 and MODX 3.

## What may affect your code

- The service fields of the [protection](/en/components/fetchit/protection) are added to the form. A script of your own instead of the bundled one has to send the token — see [Your own JavaScript instead of the bundled script](/en/components/fetchit/protection#your-own-javascript-instead).
- The `fetchit.frontend.default.notifier` setting no longer loads Notyf; it shows the [built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications). Styles for `.notyf__toast` and calls to `new Notyf()` need to change, or load Notyf yourself.
- `fetchit:error` also fires when a request fails: `detail.response` is then `null` and the cause is in `detail.error`.
- The processing snippet gets only the submitted form in `fields`: the fields of `$_POST` and the files of `$_FILES`. It used to get `$_REQUEST`, which also had GET values and cookies.
- `fetchit:success` can be cancelled: `event.preventDefault()` keeps the fields filled.
- A second submission while a request is running is ignored.
- `method` and `data-fetchit` come last among the attributes of the form tag.

## From 4.0 to 4.1

Snippet calls and chunks need no changes. Pages cached with FetchIt 4.0 keep working. The behaviour of the forms has changed.

### What the visitor notices

- **Focus on the error.** After an answer with errors the focus goes to the first invalid field. The `&focusError=0` property turns this off. More: [Accessibility of errors](/en/components/fetchit/selectors#accessibility-of-errors).
- **A spinner.** While a form is being sent, it has the `aria-busy` attribute. If your CSS framework draws a spinner over the form because of it, set the `&ariaBusy=0` property.
- **Large files.** A form with a file over `upload_max_filesize` is not sent, and the visitor sees the error at once. Such a file used to reach the snippet empty.
- **FormIt errors.** An error of a field that was not in the submitted data is now shown too. An unticked required checkbox is such a case. The visitor used to see a success message.

### JavaScript of your own

- **Events.** They are dispatched on the form itself and [bubble](/en/components/fetchit/frontend/events). Listeners on `document` work as before, but `event.target` is now usually the form.
- **Passing events on.** If your code passed events from `document` on to the form, remove it. A listener on the form would run twice, and passing on a bubbling event would loop forever.
- **Files.** Forms with files are sent through `XMLHttpRequest`. Code that wraps `window.fetch` does not see them.
- **A class of your own.** If it replaces the bundled one under the name `FetchIt`, assign it to `window.FetchIt`. The [FetchIt.create()](/en/components/fetchit/frontend/class#fetchitcreateconfig) section covers classes with a `create()` method.

### The server

- **Form fields.** `fields` gets the name and value of the pressed button. For a submission without JavaScript it also has the files.
- **The order of plugins.** The FetchIt plugin runs on `OnWebPagePrerender` with priority `-10`. It runs before plugins that minify the page.
- **The rate limit.** The counters start anew once.

### What to correct

- The upgrade does not change chunks. If `data-error` is inside `<label>` in your forms, move it out.
- If the policy of the site forbids inline styles, clear the page cache. On pages from the old cache visitors without JavaScript see the [trap field](/en/components/fetchit/frontend/class#the-trap-field).

## After the upgrade

- Check the pages with forms that are cached on the server or by a CDN. Leave them out of the cache or turn on the `fetchit.page_cache` setting. More: [Full-page cache](/en/components/fetchit/protection#full-page-cache).
- On a development site set `fetchit.protection.min_time` and `fetchit.protection.rate_limit` to `0`, so the protection does not get in the way of tests.
- If the site runs FormIt 5.2 or later with reCAPTCHA, turn the captcha on through [`fetchit.captcha`](/en/components/fetchit/protection#captcha) for FetchIt forms: FormIt's own AJAX mode is disabled in them.

The full list of changes is in the [changelog](https://github.com/GulomovCreative/FetchIt/blob/master/core/components/fetchit/docs/changelog.txt) of the component, and the packages of every version are in the [GitHub releases](https://github.com/GulomovCreative/FetchIt/releases).
