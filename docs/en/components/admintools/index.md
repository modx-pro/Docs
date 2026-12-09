---
title: AdminTools
description: MODX administrator toolkit. Favorites, element log, notes, resource permissions, email login and manager appearance
logo: https://modstore.pro/assets/extras/admintools/logo-md.jpg
author: sergant210
categories: utilities
modstore: https://modstore.pro/packages/utilities/admintools
repository: https://github.com/sergant210/AdminTools
compatibility:
  - modx2
  - modx3
items:
  - text: Quick start
    link: quick-start
  - text: Settings
    link: settings
  - text: Favorite elements
    link: favorites
  - text: Log and plugins
    link: elements
  - text: Notes
    link: notes
  - text: Resource permissions
    link: permissions
  - text: Login and lock
    link: authorization
  - text: Manager interface
    link: interface
---

# AdminTools

AdminTools extends the MODX manager with tools for administrators and developers. Most features are switched on and off by a system setting, some are off by default.

## Features

- [Favorite elements](/en/components/admintools/favorites): a star in the tree and context menu items, with a personal list for each user.
- [Element log and plugin interface](/en/components/admintools/elements): buttons in the element tree toolbar.
- [Notes](/en/components/admintools/notes): private and shared records in the user menu, search by title, text and tags.
- [Resource permissions](/en/components/admintools/permissions): a "Permissions" tab in the resource form for guests, groups and users.
- [Email login and panel lock](/en/components/admintools/authorization): an authentication link and a lock screen.
- [Manager interface](/en/components/admintools/interface): themes, tree position, template and resource links, custom styles and scripts, package actions.
- Faster element tree: permission checks can be switched off.

## Requirements

- MODX Revolution 2.8.x or 3.2.x.
- PHP 8.1–8.3.

## Installation

Since 1.16.0 one codebase supports MODX 2 and MODX 3. There are two packages: `admintools-<version>-pl-modx2.transport.zip` and `admintools-<version>-pl-modx3.transport.zip`. Install the package that matches your MODX version.

- [modstore.pro](https://modstore.pro/packages/utilities/admintools) via Package Management.
- [GitHub Releases](https://github.com/sergant210/AdminTools/releases) with two archives per release.

Component settings are in System Settings, namespace `admintools`.

Next: [Quick start](/en/components/admintools/quick-start).

## Permissions

AdminTools does not create its own MODX permissions; it uses the standard manager permissions:

| Permission | Where it is needed |
| --- | --- |
| `element_tree` | Element tree tools: favorites, log, plugins |
| `settings` | Remembering the system settings filter |
| `access_permissions` | "Permissions" tab in the resource form |
| `frames` | Manager login through the email link |
