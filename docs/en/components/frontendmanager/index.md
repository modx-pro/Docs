---
title: frontendManager
description: The MODX manager panel on the site frontend — quick access to page editing, users, orders and settings in a modal iframe
author: alexsoin
repository: https://github.com/modx-pro/frontendmanager
dependencies: pdoTools
categories: utilities
compatibility:
  - modx2
  - modx3
  - php74
items: [
  { text: 'Quick start', link: 'quick-start' },
  { text: 'Panel on the site', link: 'panel' },
  { text: 'System settings', link: 'settings' },
  { text: 'Integration', link: 'integration' },
]
---

# frontendManager

**frontendManager** (FM) renders a MODX manager panel on the site frontend with access to editing the current page, users, orders, context settings, the error log and cache clearing. A logged-in manager user opens the needed manager section in a modal iframe without leaving the page.

The component loads the manager page into an iframe and adds CSS that hides unnecessary blocks.

## Features

- Edit the current page.
- Users.
- Orders (MiniShop2 / MiniShop3).
- Context settings.
- System settings.
- Error log.
- Clear cache.
- Custom menu items via the `OnFrontendManagerPanelItems` event.

## Requirements

| Requirement | Value |
| --- | --- |
| MODX | >= 2.7 (MODX 2.x and 3.x) |
| PHP | >= 7.4 |
| pdoTools | Required dependency, installed automatically |

The panel targets modern browsers: it needs ES2019+, `fetch` and `:scope` in selectors. Internet Explorer is not supported.

## Installation

Install the package in **Extras → Installer**: pdoTools is installed automatically. Details: [Quick start](quick-start).

## Sections

| Page | Contents |
| --- | --- |
| [Quick start](quick-start) | Installation, first launch, hiding the panel |
| [Panel on the site](panel) | Menu items and permissions, modal window, position, cookie |
| [System settings](settings) | All `frontendmanager_*` keys |
| [Integration](integration) | The `OnFrontendManagerPanelItems` event, `frontendManager.open()`, a custom chunk, the connector |
