---
title: modalConsole
description: Modal PHP console in the MODX manager — run code, inspect the query profile, browse history and save files
author: sergant210
repository: https://github.com/modx-pro/modalConsole
categories: utilities
compatibility:
  - modx2
  - modx3
  - php74
items: [
  { text: 'Quick start', link: 'quick-start' },
  { text: 'Console interface', link: 'interface' },
  { text: 'System settings', link: 'settings' },
]
---

# modalConsole

**modalConsole** adds a modal PHP console window to the MODX manager. You run PHP code in the manager and immediately see the output, the SQL query count, time and memory. The request history is kept per user, and successful snippets can be saved as `.php` files and loaded back.

The component is for developers and administrators who check code on a live site without server file access.

## Features

- Run PHP code in the manager and see the output, the return value and errors.
- Request profile: SQL queries, SQL / PHP / total time and memory (current and peak).
- Request history: back and forward navigation, clearing, a configurable limit. Stored in the MODX cache per user.
- Files: save the current code as `.php` and load it back. The path can be set for the system, a user or a user group.
- Result line wrapping: the **Wrap lines** toggle is remembered in a cookie.
- Result formatting and a choice whether to remember code in the history.
- Hotkeys: `Ctrl+Enter` runs the code, `Esc` closes the window.
- Configurable interface: settings for the icon visibility and custom CSS/JS.

## Requirements

| Requirement | Value |
| --- | --- |
| MODX | Revolution 2.x or MODX 3.x |
| PHP | >= 7.4 (per the package `composer.json`) |
| Access | `console` permission in the manager |

## Installation

Install the package in **Extras → Installer**. Step-by-step setup and the `console` permission: [Quick start](quick-start).

## Sections

| Page | Contents |
| --- | --- |
| [Quick start](quick-start) | Installation, first code run, access permissions |
| [Console interface](interface) | Console window, profile, history, files, hotkeys |
| [System settings](settings) | All `modalconsole_*` keys and service overrides |
