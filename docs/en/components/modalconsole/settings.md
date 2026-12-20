---
title: System settings
description: modalconsole_* keys for the console, history, CSS/JS and the saved files directory
---

# System settings

Namespace: **`modalconsole`**. Database key: `modalconsole_<name>`. The package registers 5 settings in the **Main** area.

Manager path: **System settings** → filter `modalconsole`.

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `modalconsole_enable` | combo-boolean | `Yes` | Shows the console icon and loads its CSS/JS on manager pages. |
| `modalconsole_history_limit` | numberfield | `20` | How many requests to keep in the history. `0` disables saving the history. |
| `modalconsole_cssUrl` | textfield | `{assets_url}components/modalconsole/css/mgr/modalconsole.css` | Console stylesheet. An empty value disables loading. |
| `modalconsole_jsUrl` | textfield | `{assets_url}components/modalconsole/js/mgr/modalconsole.js` | Console script file. An empty value disables loading. |
| `modalconsole_files_path` | textfield | `{core_path}components/modalconsole/files/` | Directory for saved `.php` files. Can be set separately for a user or a user group. |

## Placeholders

MODX does not expand placeholders in system setting values, so the console replaces them itself:

| Setting | Supports |
| --- | --- |
| `modalconsole_cssUrl`, `modalconsole_jsUrl` | `{assets_url}`, `{base_url}`, `{manager_url}`, `{core_path}`, `{base_path}`, `{assets_path}` |
| `modalconsole_files_path` | `{core_path}`, `{base_path}`, `{assets_path}` |

In `modalconsole_cssUrl` and `modalconsole_jsUrl` the plugin replaces all six placeholders, although the lexicon describes the three main ones. In `modalconsole_files_path` only filesystem paths are replaced.

## Files directory

`modalconsole_files_path` can be set separately in the user or user group settings: the user value wins. The directory is created on the first save if it does not exist.

Do not use a web-accessible directory: saved files contain executable PHP and can be run from a direct URL.

## Service overrides

These keys are not registered by the package, but the code reads them if you create them manually:

| Key | Read by | Purpose |
| --- | --- | --- |
| `modalconsole_assets_url` | Plugin | Base URL of the console assets. Defaults to the `assets_url` setting value + `components/modalconsole/`. Supports the same six placeholders as `modalconsole_cssUrl`. |
| `modalconsole_cssFile`, `modalconsole_jsFile` | Plugin | Legacy CSS/JS names. Used only when `modalconsole_cssUrl` / `modalconsole_jsUrl` are not set. |
| `modalconsole_core_path` | Connector | Path to the `core/components/modalconsole/` directory. |
