---
title: Sendex
description: Email newsletters in MODX — subscribers, send queue, and a front-end subscribe form
categories: notifications
logo: https://modstore.pro/assets/extras/sendex/logo-lg.jpg
author: modx-pro
modstore: https://modstore.pro/packages/alerts-mailing/sendex
repository: https://github.com/modx-pro/Sendex
dependencies: pdoTools

compatibility:
  - modx2
  - modx3
  - php74
items: [
  { text: 'Quick start', link: 'quick-start' },
  {
    text: 'Snippets',
    items: [
      { text: 'Sendex', link: 'snippets/sendex' },
    ],
  },
  {
    text: 'Interface',
    items: [
      { text: 'Subscriptions', link: 'interface/subscriptions' },
      { text: 'Email queue', link: 'interface/queue' },
    ],
  },
  { text: 'System settings', link: 'settings' },
  { text: 'Events', link: 'integration/events' },
  { text: 'PHP API', link: 'integration/api' },
  { text: 'FAQ', link: 'faq' },
]
---
# Sendex

Email newsletter component for MODX Revolution: newsletters and subscribers in the manager, a send queue, and a subscribe form on the site via the `Sendex` snippet.

## Features

- **Newsletters in the manager**: letter template, subject, sender, subscribers.
- **Site subscription**: logged-in users subscribe in one click. Guests confirm by email by default. Confirmation can be disabled with `&confirmEmail=0` or the `sendex_confirm_email` setting. Confirmation and unsubscribe links from emails open a form: the action runs after the form is submitted, not when the link is opened.
- **Group subscribe**: add active, unblocked MODX users from a user group.
- **Send queue**: build the queue, send in batches from the manager with a progress indicator, or flush via cron.
- **Subscriber export**: CSV from the manager.
- **Manager permissions**: the package installs a `SendexPolicy` policy with `sendex_view`, `sendex_manage`, `sendex_send`, and `sendex_export` permissions.
- **Guest → user merge**: when a MODX account is created or activated with the same email.

## Requirements

| Requirement | Description |
| --- | --- |
| MODX Revolution | 2.8+ or 3.x |
| PHP | 7.4–8.5 |
| pdoTools | 2.1.0-pl or newer; if missing, the installer offers to download it automatically |
| ExtJS | MODX manager (MODX 3: namespace + action) |

The component passes integration checks in CI on MODX **2.8.8** and **3.2.4**: package install and reinstall, migrations, manager menu, and every manager action. xPDO models are global `sx*` classes (not namespaced).

## Installation

### Via ModStore

1. [Connect the ModStore repository](https://modstore.pro/info/connection)
2. Open **Extras → Installer** and click **Download Extras**
3. Find **Sendex**, click **Download**, then **Install**
4. **Manage → Clear cache**

Package page: [modstore.pro](https://modstore.pro/packages/alerts-mailing/sendex).

On install and upgrade the `migrations` resolver runs Phinx schema migrations. Tables are **not removed** on package uninstall.

### After install

Open **Components → Sendex**. Create a newsletter, place `[[!Sendex]]` on a page, and set up cron for the queue.

See [Quick start](quick-start) and [System settings](settings).

## Quick links

| Section | Description |
| --- | --- |
| [Quick start](quick-start) | First newsletter and subscription test |
| [Sendex snippet](snippets/sendex) | Parameters, chunks, AJAX |
| [Subscriptions](interface/subscriptions) | Newsletters and subscribers in the manager |
| [Email queue](interface/queue) | Sending and cron |
| [System settings](settings) | `sendex_*` keys |
| [Events](integration/events) | `sxOn*` hooks |
| [PHP API](integration/api) | Subscribe and queue from code |
| [FAQ](faq) | Common issues |

## History

The component was originally written as a MODX development demo on bezumkin.ru. The current version is maintained in [modx-pro/Sendex](https://github.com/modx-pro/Sendex).

2.x releases:

- 2.0.0-pl (2026-07-25)
- 2.0.1-pl (2026-07-30)
- 2.0.2-pl (2026-12-03)
- 2.0.3-pl (2026-12-07)
- 2.1.0-pl (2026-12-11)

Full changelog: [changelog.txt](https://github.com/modx-pro/Sendex/blob/master/core/components/sendex/docs/changelog.txt).
