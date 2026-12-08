---
title: controlErrorLog
description: The MODX error log in a manager window and on the site. View, copies, download, clearing and email notifications
logo: https://modstore.pro/assets/extras/controlerrorlog/logo-md.png
author: sergant210
categories: utilities
modstore: https://modstore.pro/packages/utilities/controlerrorlog
repository: https://github.com/sergant210/controlErrorLog
compatibility:
  - modx2
  - modx3
items:
  - text: Quick start
    link: quick-start
  - text: Settings
    link: settings
  - text: Frontend panel
    link: frontend
  - text: Cron notifications
    link: cron
  - text: Entry points and processors
    link: integration
---

# controlErrorLog

controlErrorLog shows the MODX error log in the manager: a user menu icon, a log window, copies, download and clearing. A cron script sends email when the log changes. During development the log panel can also be enabled on the site.

![Error log window in the manager](/components/controlerrorlog/screenshots/mgr-window.jpg)

## Features

- State icon in the user menu: a yellow warning triangle when the log has entries, a check mark when it is empty.
- Log window: formatted or raw text, copy selection, refresh, making a copy, clearing or deleting, download.
- Large log: only the last lines are shown (15 by default), the full file can still be downloaded.
- Frontend log panel for users authenticated in the manager and the current context.
- Email notifications when the log changes, sent by cron.
- Rendered log cache: invalidated when the file, template, date format, language, output format or parsed message shape changes.

## Requirements

- MODX Revolution 2.x or 3.x.
- PHP 7.4–8.5.

## Installation

Through Package Management: [modstore.pro](https://modstore.pro/packages/utilities/controlerrorlog). Component settings are in System Settings, namespace `controlerrorlog`.

Next: [Quick start](/en/components/controlerrorlog/quick-start).

## Permissions

| Permission | What it allows |
| --- | --- |
| `error_log_view` | See the log icon, open the window, download the file |
| `error_log_erase` | Clear the main log |
| `error_copy_erase` | Clear and delete copies |
| `error_log_copy` | Make a copy of the log |

`error_log_view` and `error_log_erase` ship with MODX. controlErrorLog checks `error_log_copy` and `error_copy_erase`, but the installer does not add them to the ACL. Until a permission is granted, copies and deleting them are available only to administrators with `sudo`.
