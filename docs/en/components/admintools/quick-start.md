---
title: Quick start
description: Installing AdminTools, updating and moving from MODX 2 to MODX 3
---

# Quick start

## Installation

1. Download the package for your MODX version: `admintools-<version>-pl-modx2.transport.zip` or `admintools-<version>-pl-modx3.transport.zip`. Do not install the MODX 2 package on MODX 3 or the other way round.
2. Install it through Package Management from [modstore.pro](https://modstore.pro/packages/utilities/admintools) or from [GitHub Releases](https://github.com/sergant210/AdminTools/releases).
3. Open "System → System Settings" and filter by the `admintools` namespace: every feature is switched on and off here.

The component has no separate menu item: the tools are embedded in the manager. After installation the element tree gets favorites, log and plugin buttons, and the user menu gets notes and lock. The tool set depends on the settings.

## First steps

- [Favorite elements](/en/components/admintools/favorites) are enabled by `admintools_enable_favorite_elements`.
- [Log and plugins](/en/components/admintools/elements) are buttons in the element tree toolbar.
- [Notes](/en/components/admintools/notes) appear in the user menu with `admintools_enable_notes`.
- [Panel lock](/en/components/admintools/authorization) appears in the user menu with `admintools_show_lockmenu`.

All keys: [Settings](/en/components/admintools/settings).

## Moving from MODX 2 to MODX 3

Make a full backup of the database and files first, especially AdminTools data: notes, favorites, permissions.

1. Upgrade MODX with the official migration procedure.
2. Install AdminTools for your MODX version (`modx2` or `modx3`).
3. When upgrading from 1.15.x, the package moves AdminTools tables to InnoDB. Do not upgrade without a backup.
4. Clear the MODX cache and log in to the manager.

Known risk: in some installations data in AdminTools tables is lost during the 1.15.x → 1.16.x upgrade (issue [#54](https://github.com/sergant210/AdminTools/issues/54)). After the upgrade check notes, favorites and resource permissions.

## Compatibility

| MODX | PHP | Status |
| --- | --- | --- |
| 2.8.8-pl | 8.1, 8.2, 8.3 | CI-tested: install and upgrade |
| 3.2.4-pl | 8.1, 8.2, 8.3 | CI-tested: install |

MODX 3.2.x is supported as the main MODX 3 line. Older MODX 3 builds may behave differently. If the site has deprecated class aliases disabled (`load_deprecated_global_class_aliases = false`), use AdminTools 1.16.0 or newer.
