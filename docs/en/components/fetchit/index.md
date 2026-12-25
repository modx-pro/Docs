---
title: FetchIt
description: Sends MODX forms without reloading the page, with spam protection
categories: utilities
popular: true
logo: https://modstore.pro/assets/extras/fetchit/logo.png
author: GulomovCreative
modstore: https://modstore.pro/packages/utilities/fetchit
modx: https://extras.modx.com/package/fetchit
repository: https://github.com/GulomovCreative/FetchIt

items:
  - text: Quick start
    link: quick-start
  - text: FetchIt snippet
    link: snippets/fetchit
  - text: Spam protection
    link: protection
  - text: Component settings
    link: settings
  - text: Selectors
    link: selectors
  - text: Upgrading to FetchIt 4
    link: upgrade
  - text: Migration from AjaxForm
    link: migration-from-ajaxform
  - text: Custom snippet handling
    link: snippets/custom
  - text: JS API
    items:
      - text: FetchIt class
        link: frontend/class
      - text: FetchIt instance
        link: frontend/instance
      - text: Events
        link: frontend/events
      - text: TypeScript
        link: frontend/typescript
  - text: Form markup
    link: examples/form/
    items:
      - text: Bootstrap form
        link: examples/form/bootstrap
      - text: Bulma form
        link: examples/form/bulma
      - text: UIkit form
        link: examples/form/uikit
      - text: Fomantic-UI form
        link: examples/form/fomantic
      - text: Pico.css form
        link: examples/form/pico
      - text: Cirrus CSS form
        link: examples/form/cirrus
      - text: Vanilla form
        link: examples/form/vanilla
  - text: Ready-made scenarios
    link: examples/scenarios/
    items:
      - text: Submit indicator
        link: examples/scenarios/loading
      - text: Thank-you instead of the form
        link: examples/scenarios/thank-you
      - text: Redirect to another page
        link: examples/scenarios/redirect
      - text: Phone mask
        link: examples/scenarios/phone-mask
      - text: File uploads
        link: examples/scenarios/files
      - text: Several forms on a page
        link: examples/scenarios/multiple-forms
      - text: Goals in Yandex Metrika and Google Analytics
        link: examples/scenarios/analytics
      - text: Requests to Telegram
        link: examples/scenarios/telegram
  - text: Popup notifications
    link: examples/notifications/
    items:
      - text: Notyf
        link: examples/notifications/notyf
      - text: SweetAlert2
        link: examples/notifications/sweetalert2
      - text: Notiflix.Notify
        link: examples/notifications/notiflix-notify
      - text: Toastify JS
        link: examples/notifications/toastifyjs
      - text: Awesome Notifications
        link: examples/notifications/awesome-notifications
      - text: AlertifyJS
        link: examples/notifications/alertifyjs
      - text: jGrowl
        link: examples/notifications/jgrowl
  - text: Modals
    link: examples/modals/
    items:
      - text: Modals with dialog
        link: examples/modals/dialog
      - text: Popover form
        link: examples/modals/popover
      - text: a11y-dialog modals
        link: examples/modals/a11y-dialog
      - text: Micromodal.js modals
        link: examples/modals/micromodaljs
      - text: Bootstrap modals
        link: examples/modals/bootstrap
      - text: UIkit modals
        link: examples/modals/uikit
      - text: Fancybox modals
        link: examples/modals/fancybox
  - text: Validation
    link: examples/validation/
    items:
      - text: Browser validation
        link: examples/validation/native
      - text: Validation with Zod
        link: examples/validation/zod
      - text: Validation with Valibot
        link: examples/validation/valibot
      - text: Validation with yup
        link: examples/validation/yup
      - text: Phone and e-mail with validator.js
        link: examples/validation/validator
---

# FetchIt

A component for MODX Revolution 2 and 3. It sends HTML forms with the Fetch API, without a page reload, and checks submissions for spam. The forms are processed by [FormIt](https://github.com/Sterc/FormIt) or your own snippet.

<!-- markdownlint-disable MD033 -->
<div class="hero">
<div class="hero-body">
<div class="hero-text">
<p class="hero-title">Spam-protected MODX&nbsp;forms <em>without&nbsp;page&nbsp;reloads</em></p>
<p class="hero-lead">An ordinary FormIt form, sent with the Fetch&nbsp;API.</p>
<ul>
<li>MODX&nbsp;2.8 and&nbsp;3</li>
<li>On top of FormIt</li>
<li>Spam protection without a&nbsp;captcha</li>
<li>GPL-2.0</li>
</ul>
<a class="hero-star no-icon" href="https://github.com/GulomovCreative/FetchIt" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>Star on GitHub<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z"/></svg></a>
</div>
<img class="logo" src="/components/fetchit/images/layers-en.svg" alt="Three layers: the template on top, FetchIt under it, FormIt at the base" width="640" height="592">
</div>
</div>
<!-- markdownlint-enable MD033 -->

## Why

When a visitor submits an ordinary FormIt form, the whole page reloads. FetchIt sends the same form in the background: the page stays open, and the field errors and the success message appear in the form itself. FormIt, or a snippet of yours, still processes the form on the server.

FetchIt also checks submissions for spam, a job that usually takes a separate component.

[AjaxForm](/en/components/ajaxform) used to do this job. On June 13, 2023 its team, MODX RSC, [ended support for it](https://github.com/modx-pro/AjaxForm#readme) and now recommends FetchIt. Unlike AjaxForm, FetchIt does not need jQuery, and its [spam protection](/en/components/fetchit/protection) is on right after the install. To move the forms you already have, see [Migration from AjaxForm](/en/components/fetchit/migration-from-ajaxform).

## Features

- **All FormIt properties.** Write `&hooks`, `&validate`, `&emailTo` and the rest in the FetchIt call, and they are passed to FormIt unchanged. [A snippet of your own](/en/components/fetchit/snippets/custom) can take the place of FormIt.
- **Your own markup.** The form is in your chunk. To show FetchIt where the text goes, add [attributes](/en/components/fetchit/selectors): `data-error` for the error of a field, `data-success` and `data-validation-error` for the messages of the whole form.
- **Works without JavaScript.** If scripts do not run in the browser, a FormIt form is sent with a page reload, and FormIt outputs the messages and the entered values. With a captcha or a proof of work (a task the browser solves before sending) such a form does not get through, because both need JavaScript.
- **[Spam protection](/en/components/fetchit/protection).** Four checks are on from the start: a single-use token, a minimum fill time, a hidden trap field and a rate limit. You can add a proof of work and a captcha: Cloudflare Turnstile, Google reCAPTCHA v3, Yandex SmartCaptcha or hCaptcha. A plugin can add rules of your own, and a [dashboard widget](/en/components/fetchit/protection#refusal-counters) shows how many submissions were refused and why.
- **No third-party libraries.** The only outside script is that of the captcha service, if you turn a captcha on.
- **[Notifications](/en/components/fetchit/examples/notifications/).** Turn on the built-in ones, or show the answer with Bootstrap, SweetAlert2 or another library.
- **[JavaScript events](/en/components/fetchit/frontend/events).** The form reports each step of a submission with a `fetchit:*` event. Use them to add data, cancel the submission or open a modal.
- **[Upload progress](/en/components/fetchit/examples/scenarios/files#upload-progress).** While a form with files is being sent, you can show a progress bar or the percentage on the button. The scenario has ready variants.
- **[Redirect after a submission](/en/components/fetchit/snippets/fetchit#redirect-after-a-submission).** After a success the visitor can be taken to another page, with the `redirect` hook of FormIt or the `&redirectTo` property.
- **[Timeout and retries](/en/components/fetchit/snippets/fetchit#timeout-and-retries).** On a poor connection the script can send the form again by itself. If the first attempt did arrive, the server returns the answer it already has and does not process the form twice.
- **[Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later).** A form may appear after the page has loaded: in a modal loaded over AJAX, in a pdoPage or mFilter2 list. You do not have to write code to start it.
- **[Errors for screen readers](/en/components/fetchit/selectors#accessibility-of-errors).** After an answer with errors the focus moves to the first invalid field, and a screen reader reads the error text together with the field.
- **[Content-Security-Policy](/en/components/fetchit/frontend/class#content-security-policy).** The forms also work on a site whose security policy forbids scripts written inside the HTML.
- **[TypeScript types](/en/components/fetchit/frontend/typescript).** The package includes a file with the types.
- **Several forms on one page.** Each has its own properties and its own processing. The snippet calls have to differ in at least one property.
- **Fenom and chunks in files (`@FILE`).** Both work through pdoTools on MODX 2 and MODX 3.

## Installation

Via Package Manager:

- [modstore.pro](https://modstore.pro/packages/utilities/fetchit) ([how to connect the repository](https://modstore.pro/faq))
- [extras.modx.com](https://extras.modx.com/package/fetchit)

Or build the package from the source on [GitHub](https://github.com/GulomovCreative/FetchIt).

FetchIt 4 works on both MODX 2.8 and MODX 3. These used to be separate versions, 1.x and 3.x. The new package installs over the old one and keeps the system settings and chunks. What you may have to change in your code: [Upgrading to FetchIt 4](/en/components/fetchit/upgrade).

If the site does not have FormIt yet, it is installed together with FetchIt.

Next: [Quick start](/en/components/fetchit/quick-start).

## Requirements

- MODX Revolution 2.8+ or 3.x.
- PHP 7.4 or later.
- FormIt, unless a snippet of yours processes the forms.
- pdoTools, if the form chunks are written in Fenom or live in files.

<!-- markdownlint-disable-next-line MD033 -->
<style scoped>
.hero {
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin: 24px 0;
  border: 1px solid #2a313b;
  border-radius: 20px;
  background: radial-gradient(ellipse 75% 100% at 50% 100%, rgb(0 166 244 / .4), rgb(20 70 200 / .22) 45%, transparent) #07090c;
  color: #f3f5f7;
}

.hero::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  background:
    linear-gradient(rgb(255 255 255 / .08) 1px, transparent 1px) center bottom / 48px 48px,
    linear-gradient(90deg, rgb(255 255 255 / .08) 1px, transparent 1px) center bottom / 48px 48px;
  -webkit-mask: radial-gradient(ellipse 70% 90% at 60% 75%, #000, transparent);
  mask: radial-gradient(ellipse 70% 90% at 60% 75%, #000, transparent);
}

.hero-body {
  display: grid;
  gap: 16px;
  padding: 24px 20px 12px;
}

.hero p {
  margin: 0;
}

.hero .hero-title {
  font-size: clamp(18px, 6.6cqi, 34px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -.02em;
  text-wrap: balance;
}

.hero em {
  display: block;
  color: #5cc8fa;
  font-style: normal;
}

.hero .hero-lead {
  margin-top: 12px;
  color: #a3acb9;
  font-size: 15px;
  line-height: 1.5;
}

.hero ul {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 18px 0 0;
  padding: 0;
  color: #a3acb9;
  font-size: 13px;
  line-height: 20px;
  list-style: none;
}

.hero li {
  position: relative;
  margin: 0;
  padding-left: 13px;
}

.hero li::before {
  content: '';
  position: absolute;
  top: 7px;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #00a6f4;
}

.hero .hero-star {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 8px 14px;
  border-radius: 10px;
  background: #f3f5f7;
  color: #07090c;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  text-decoration: none;
  transition: background-color .15s;
}

.hero .hero-star:hover {
  background: #d5dbe2;
}

.hero .hero-star:focus-visible {
  outline: 2px solid #5cc8fa;
  outline-offset: 3px;
}

.hero img {
  width: min(100%, 300px);
  margin: 0 auto;
}

@container (min-width: 560px) {
  .hero-body {
    grid-template-columns: 56% 1fr;
    align-items: center;
    gap: 8px;
    padding: 8px 12px 8px 32px;
  }

  .hero-text {
    padding-block: 20px;
  }

  .hero .hero-title {
    font-size: clamp(24px, 4.1cqi, 34px);
  }

  .hero img {
    width: 100%;
  }
}
</style>
