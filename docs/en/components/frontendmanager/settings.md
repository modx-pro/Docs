---
title: System settings
description: All frontendmanager_* keys for the site panel, the manager iframe, exclusion lists and MiniShop
---

# System settings

Namespace: **`frontendmanager`**. Database key: `frontendmanager_<name>`. The package registers 14 settings in the **Frontend** and **Manager** areas.

Manager path: **System settings** → filter `frontendmanager`. Clear the cache after changing settings.

## Frontend area

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `frontendmanager_frontend_position` | textfield | `top` | Panel position: `top` or `bottom`. Other values are replaced with `top`. |
| `frontendmanager_frontend_index` | numberfield | `1040` | The panel `z-index`. Raise it if site elements overlap the panel. |
| `frontendmanager_frontend_offset` | combo-boolean | `0` | Shifts the page by the panel height so the panel does not overlap content. For the `bottom` position the padding is added at the bottom. |
| `frontendmanager_frontend_hover` | combo-boolean | `0` | Reveals the hidden panel on hover or focus. |
| `frontendmanager_frontend_tpl` | textfield | `tpl.frontendmanager` | The panel chunk. |
| `frontendmanager_frontend_css` | textfield | `frontend.css` | Panel stylesheet from `assets/components/frontendmanager/css/web/`. |
| `frontendmanager_frontend_js` | textfield | `frontend.js` | Panel script from `assets/components/frontendmanager/js/web/`. |
| `frontendmanager_orders_url` | textfield | _(empty)_ | Orders link. When empty, it is detected from the installed MiniShop2 or MiniShop3. Without a shop the Orders item is not rendered. |

## Manager area

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `frontendmanager_contenttypes` | textfield | `1` | Content types that render the panel. Comma-separated. An empty value disables the panel for all types. |
| `frontendmanager_active_groups` | textfield | `Administrator` | User groups that see the panel. Comma-separated. An empty value: all users with manager access. |
| `frontendmanager_ignore_resources` | textfield | _(empty)_ | Resource IDs that do not render the panel. Comma-separated. |
| `frontendmanager_ignore_templates` | textfield | _(empty)_ | Template IDs that do not render the panel. Comma-separated. |
| `frontendmanager_manager_css` | textfield | `manager.css` | Styles for the manager page in the iframe. They hide unnecessary blocks and buttons. |
| `frontendmanager_manager_js` | textfield | `manager.js` | Script for the manager page in the iframe. It reloads the top page after saving. |

## Value formats

- Lists (`contenttypes`, `active_groups`, `ignore_resources`, `ignore_templates`) are comma-separated. Spaces around values are trimmed and empty items are dropped.
- `frontendmanager_frontend_position`: only `top` and `bottom`, case-sensitive.
- `frontendmanager_frontend_index`: an integer greater than zero, otherwise `1040`.

## Service overrides

These keys are not registered by the package, but the code reads them if you create them manually:

| Key | Purpose |
| --- | --- |
| `frontendmanager_core_path` | Path to the `core/components/frontendmanager/` directory. |
| `frontendmanager_assets_url` | URL of the `assets/components/frontendmanager/` directory. |
