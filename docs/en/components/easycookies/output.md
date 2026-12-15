---
title: Output on the site
description: The EasyCookies plugin, the EasyCookies and EasyCookiesAllowed snippets, the cookie settings link and the JS API
---

# Output on the site

## Plugin

The **EasyCookies** plugin on the `OnWebPagePrerender` event outputs the banner of the active profile for the page's context. Nothing needs to be added to templates.

The page gets two parts:

- right after `<head>` — Google Consent Mode signals, if the profile needs them;
- before `</head>` — styles, the profile settings (`window.EasyCookiesConfig`) and the banner script with `defer`.

The banner goes only to HTML pages: resources with a JSON, XML, CSS or similar content type are skipped. Single pages are excluded with the `easycookies.exclude_resources` setting, and automatic output as a whole is switched off with `easycookies.auto_inject`.

Which profile to output is set by `easycookies.auto_inject_profile` (name or id). Empty means the active profile of the page's context.

::: tip
If the response has no `</head>`, there is nowhere to put the banner: the plugin outputs nothing and writes a warning to the MODX error log.
:::

## EasyCookies snippet

If automatic output is off or a page needs another profile, call the snippet in the template's `<head>` — as high as possible, before Google tags:

::: code-group

```modx
[[!EasyCookies]]
[[!EasyCookies? &profile=`Cookie consent`]]
```

```fenom
{'!EasyCookies' | snippet}
{'!EasyCookies' | snippet : ['profile' => 'Cookie consent']}
```

:::

| Parameter | Default | Description |
| --- | --- | --- |
| `profile` | active profile of the context | Profile name or id |

If the snippet has already output the banner on a page, the plugin does not add it a second time.

Call the snippet uncached, with `!`. The consent log accepts only requests signed by the page, and the signature lives for a week: from the resource cache it would come out expired, and entries would stop being accepted. For the same reason do not keep a page with the banner in a proxy or CDN cache for longer than a week.

## "Cookie settings" button

A compliant banner can show a "Cookie settings" button in the corner of the page: visitors can change their mind at any moment, even without a footer link. It is on for new compliant profiles. In profiles created before version 1.1 you switch it on in the "Look" card with the "Button in the corner of the page that reopens the preferences" checkbox. The button's label on the site is the title of the preferences window in the visitor's language.

## "Cookie settings" link

Any element with `data-cc="show-preferencesModal"` opens the preferences window. Put such a link in the site footer so visitors can change their mind:

```html
<a href="#" data-cc="show-preferencesModal">Cookie settings</a>
```

![Cookie preferences window on the site](/components/easycookies/screenshots/site-preferences.png)

## EasyCookiesAllowed snippet

An embedded video, a map or a form with reCAPTCHA can be shown only to those who allowed the right category. Each visitor has their own choice, so call the snippet uncached:

::: code-group

```modx
[[!EasyCookiesAllowed?
  &category=`marketing`
  &tpl=`youtube`
  &tplElse=`youtube.stub`
]]

[[!EasyCookiesAllowed?
  &category=`analytics`
  &service=`ym`
  &tpl=`@INLINE <p>Thank you for helping us improve the site</p>`
]]

[[!EasyCookiesAllowed:is=`1`:then=`[[$map]]`:else=`[[$map.stub]]`? &category=`functionality`]]
```

```fenom
{'!EasyCookiesAllowed' | snippet : [
  'category' => 'marketing',
  'tpl' => 'youtube',
  'tplElse' => 'youtube.stub',
]}

{if ('!EasyCookiesAllowed' | snippet : ['category' => 'functionality'])}
  {'map' | chunk}
{else}
  {'map.stub' | chunk}
{/if}
```

:::

| Parameter | Default | Description |
| --- | --- | --- |
| `category` | — | `functionality`, `analytics` or `marketing`; `necessary` is always allowed |
| `service` | — | Service id from the profile (`ym`, `ga4`, `vk`…); empty means the whole category |
| `tpl` | — | Chunk or `@INLINE` markup when allowed |
| `tplElse` | — | Chunk or `@INLINE` markup when not |
| `client` | `0` | `1` — the browser picks the block, without a page reload |
| `profile` | active profile of the context | Profile name or id |

Without `tpl` and `tplElse` the snippet returns `1` or an empty string — for output modifiers and conditions.

### A site behind a full-page cache

Behind a proxy or CDN cache every visitor gets the same page, so the server cannot pick the block. For such a site there is ``&client=`1` ``: both versions of the block go into the page and the banner shows the right one. There is no reload, the block changes right after the answer. Such a call can be cached:

::: code-group

```modx
[[EasyCookiesAllowed?
  &client=`1`
  &category=`marketing`
  &tpl=`youtube`
  &tplElse=`youtube.stub`
]]
```

```fenom
{'EasyCookiesAllowed' | snippet : [
  'client' => 1,
  'category' => 'marketing',
  'tpl' => 'youtube',
  'tplElse' => 'youtube.stub',
]}
```

:::

The allowed version sits in a `<template>` tag and does nothing until consent: the video does not load, scripts do not run. The fallback is in the page from the start; search robots and browsers without scripts see it too. Scripts of the allowed version run in order, as they do in a regular page.

The mode needs `tpl` or `tplElse`; it does not work with output modifiers (`:is=`). It also needs the banner on the same page: the block follows that banner, not the profile from `&profile`. Where there is no banner (a resource listed in `easycookies.exclude_resources`; automatic output is off and the template does not call `[[!EasyCookies]]`), the fallback stays.

How the snippet decides:

- a visitor who has not answered yet counts as agreed to the categories that have a working service for a simple banner, and as not agreed for a compliant one;
- an answer to a previous revision of the profile does not count;
- the GPC signal (when honoured) denies marketing;
- without an active profile everything is allowed: there is no banner, nothing to deny.

A typo in `&category` or `&profile` is written to the MODX error log: a block with an unknown category is not shown, and a profile that is not found is replaced with the active one.

A service id is the `id` key in the profile settings: the first service of each type gets its type as id (`ym`, `ga4`, `gtm`, `vk`, `meta`, `custom`), a repeated one gets a number (`ym-2`).

A page with such a call is reloaded by the banner when the allowed categories change, so the block appears or disappears at once.

::: warning
Behind full-page caching on a proxy or CDN the snippet does not work: there the page is the same for every visitor.
:::

## JS API

The banner script is loaded with `defer`, so `window.EasyCookies` is available by `DOMContentLoaded`.

```js
EasyCookies.show() // show the banner again
EasyCookies.showPreferences() // open the preferences window
EasyCookies.accepted('analytics') // whether a category is allowed
EasyCookies.CookieConsent // the CookieConsent library itself
```

For example, send a Metrika goal only when analytics is allowed:

```js
document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('.order-button')?.addEventListener('click', () => {
    if (EasyCookies.accepted('analytics') && window.ym) {
      ym(94817263, 'reachGoal', 'order')
    }
  })
})
```

`EasyCookies.CookieConsent` gives access to the whole [library API](https://cookieconsent.orestbida.com/reference/api-reference.html): `acceptedService()`, `getUserPreferences()`, `getCookie()` and more.
