---
title: FetchIt
description: Lightweight AJAX form submission in MODX via the Fetch API on top of FormIt or a custom snippet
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

A component for MODX Revolution 2 and 3: submit HTML forms through the Fetch API without a page reload, with spam protection out of the box. By default the forms are processed by [FormIt](https://github.com/Sterc/FormIt), but you can plug in your own snippet instead.

<!-- markdownlint-disable MD033 -->
<div class="hero">
<div class="hero-body">
<div class="hero-text">
<p class="hero-title">Spam-protected MODX&nbsp;forms <em>without&nbsp;page&nbsp;reloads</em></p>
<p class="hero-lead">Keep your markup and FormIt, and let FetchIt handle the sending.</p>
<ul>
<li>MODX&nbsp;2.8 and&nbsp;3</li>
<li>Works with FormIt</li>
<li>4&nbsp;spam checks by default</li>
<li>Free, GPL-2.0</li>
</ul>
</div>
<img class="logo" src="/components/fetchit/images/layers-en.svg" alt="Three layers: the template on top, FetchIt under it, FormIt at the base" width="640" height="592">
</div>
</div>
<!-- markdownlint-enable MD033 -->

## Why

FormIt alone answers with a normal POST and a full reload. FetchIt keeps FormIt (or your code) on the server and adds a client layer: FormData, a JSON response, field errors, notifications and events. And it closes the forms to bots, which usually takes a component of its own.

[AjaxForm](https://github.com/modx-pro/AjaxForm) covers a similar job. The server side is close. FetchIt differs:

- no required jQuery or jquery-form: the native Fetch API and `FormData` only, and the script is loaded with `defer`;
- [spam protection](/en/components/fetchit/protection) works right after the install, with nothing to configure;
- notifications are built in, or your own through `FetchIt.Message`.

## Features

- **FormIt out of the box.** Properties such as `&hooks`, `&validate` and `&emailTo` are passed to FormIt as they are. Instead of FormIt you can name [your own snippet](/en/components/fetchit/snippets/custom).
- **Your own markup.** All it takes is a form chunk and the [attributes](/en/components/fetchit/selectors): `data-error` on field errors, `data-success` and `data-validation-error` on form messages.
- **Works without JavaScript too.** With FormIt the form is submitted the normal way, and the messages and entered values are output by its placeholders. Except with proof of work and a captcha: they need JavaScript.
- **[Spam protection](/en/components/fetchit/protection) by default:** a signed single-use token, a minimum fill time, a hidden trap field and a rate limit. Optionally a proof of work and a captcha: Cloudflare Turnstile, Google reCAPTCHA v3, Yandex SmartCaptcha or hCaptcha. Rules of your own are added with a plugin, and a [dashboard widget](/en/components/fetchit/protection#refusal-counters) counts the refusals by reason.
- **No dependencies.** Apart from the script of the captcha service, when one is on, the script loads no other files.
- **[Built-in notifications](/en/components/fetchit/examples/notifications/#built-in-notifications)** or your own through `FetchIt.Message`: Bootstrap, SweetAlert2, anything.
- **[Events](/en/components/fetchit/frontend/events)** `fetchit:*` on the form itself: add data, cancel a submission, open a modal or show the upload progress.
- **[Redirect after a submission](/en/components/fetchit/snippets/fetchit#redirect-after-a-submission)** with the `redirect` hook of FormIt or the `&redirectTo` property.
- **[Timeout and retries](/en/components/fetchit/snippets/fetchit#timeout-and-retries)** for poor connections: a retry does not process the form twice.
- **[Forms loaded later](/en/components/fetchit/snippets/fetchit#forms-loaded-later):** a modal loaded over AJAX, pdoPage and mFilter2 work with no extra code.
- **[Errors that screen readers announce](/en/components/fetchit/selectors#accessibility-of-errors):** the focus goes to the first invalid field, and the error text is linked to its field.
- **[A strict Content-Security-Policy](/en/components/fetchit/frontend/class#content-security-policy):** the forms start without inline code on the page.
- **[TypeScript types](/en/components/fetchit/frontend/typescript)** sit next to the script.
- **Several forms on one page**, each with its own key and processing snippet, as long as the snippet calls differ in their properties.
- **Fenom and `@FILE` chunks** through pdoTools on MODX 2 and MODX 3.

## Installation

Via Package Manager:

- [modstore.pro](https://modstore.pro/packages/utilities/fetchit) ([how to connect the repository](https://modstore.pro/faq))
- [extras.modx.com](https://extras.modx.com/package/fetchit)

Or build a transport package from [GitHub](https://github.com/GulomovCreative/FetchIt).

FetchIt 4 is one package for MODX 2.8 and MODX 3 instead of the 1.x and 3.x lines. It installs over the version already there: system settings and chunks are kept. What may affect your code: [Upgrading to FetchIt 4](/en/components/fetchit/upgrade).

FormIt is installed together with FetchIt when the site does not have it yet.

Next: [Quick start](/en/components/fetchit/quick-start).

## Requirements

- MODX Revolution 2.8+ or 3.x.
- PHP 7.4 or later.
- FormIt, if it is what processes the forms.
- pdoTools, if the form chunks use Fenom or live in files.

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
