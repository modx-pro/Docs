---
title: Quick start
description: Installing frontendManager, launching the panel on the site for the first time and basic settings
---

# Quick start

## Installation

1. Open **Extras → Installer** in the MODX manager.
2. Find **frontendManager** in the package provider list or upload the transport zip.
3. Click **Install**. If **pdoTools** is not installed, the installer downloads and installs it.
4. Clear the MODX cache.

## First launch

1. Log in to the MODX manager.
2. Open any site page on the frontend while still logged in to the manager.
3. The FM panel with menu items appears at the top.

![frontendManager panel at the top of the site page](/components/frontendmanager/screenshots/frontendmanager-panel-top.png)

Click a panel item, for example **Edit**: the manager section opens in a modal iframe over the page. Close the window with `Esc`, the cross or a click on the dimmed backdrop.

Who sees the panel:

- By default the panel is visible only to the **Administrator** group (`frontendmanager_active_groups`).
- An empty `frontendmanager_active_groups` value shows the panel to all users with manager access.
- The user must have an active manager session (`mgr`), otherwise the panel is not rendered.

## Hide and restore the panel

A regular click on the MODX icon collapses the panel, and another click restores it. `Ctrl+Click` (`Cmd+Click` on macOS), `Shift+Click`, `Enter` and the middle mouse button open the manager in a new tab. The state is stored in the `fm-hide` cookie. With `frontendmanager_frontend_hover` enabled, the hidden panel is revealed on hover or focus.

## If the panel is missing

Check in order:

1. The user is a member of `frontendmanager_active_groups` (or the setting is empty).
2. The page content type is listed in `frontendmanager_contenttypes` (`1`, HTML, by default). An empty value disables the panel for all types.
3. The resource and its template are not listed in `frontendmanager_ignore_resources` / `frontendmanager_ignore_templates`. Resources without a template are skipped.
4. The page template has closing `</head>` and `</body>` tags: otherwise the panel is not inserted.
5. pdoTools is installed: without it the panel is disabled and a message is written to the MODX error log.
6. The cache is cleared after changing settings.

Next: [Panel on the site](panel), [System settings](settings).
