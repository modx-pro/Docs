---
title: Panel on the site
description: frontendManager menu items, MODX permissions, the iframe modal, panel position and the fm-hide cookie
---

# Panel on the site

On the frontend the panel is rendered before `</body>` for users with an active manager session. Its items are built from MODX permissions and open manager sections in a modal window.

## Menu items and permissions

| Item | MODX permission | What it opens |
| --- | --- | --- |
| **Edit** | `edit_document` | The editing page of the current resource |
| **Users** | `edit_user` | User management |
| **Orders** | — | The shop orders page, if it is defined |
| **Context settings** | `edit_context` | Settings of the current context |
| **Settings** | `settings` | System settings |
| **Error log** | `error_log_view` | The MODX event log |
| **Clear cache** | `empty_cache` | Cache clearing through the component connector |

If the permission is missing, the item is not rendered. The **Orders** item appears when `frontendmanager_orders_url` is set or a shop is installed: **MiniShop2** on MODX 2, **MiniShop3** on MODX 3. A shop counts as installed when both the namespace and the `core/components/{shop}` directory exist. Without a shop the item is hidden.

## Modal window

Panel links open in an iframe with the added `&frame=1` parameter. On the manager side the plugin uses this parameter to load the FM CSS and JS, which hide unnecessary manager blocks.

```mermaid
flowchart LR
  Panel[Panel] -->|open_url| Iframe[iframe_frame_1]
  Iframe --> Manager[Manager_page]
  Manager --> Plugin[FM_plugin]
  Plugin --> Assets[manager.css_manager.js]
```

![frontendManager modal window editing a resource in an iframe](/components/frontendmanager/screenshots/frontendmanager-modal-iframe.png)

Window behavior:

- `dialog` role, `aria-modal` and `aria-label` attributes;
- the page background becomes `inert` and scrolling is locked;
- focus moves to the close button and stays inside the window on `Tab`;
- `Esc` closes the window, including when focus is inside a same-origin iframe;
- a click on the backdrop or the cross closes the window and returns focus to the link that opened it;
- after saving a resource or chunk in the iframe, the top page reloads.

## Position and behavior

| Setting | Action |
| --- | --- |
| `frontendmanager_frontend_position` | `top` or `bottom`. Other values are replaced with `top`. |
| `frontendmanager_frontend_index` | The panel `z-index`, `1040` by default. |
| `frontendmanager_frontend_offset` | Shifts the page by the panel height. For `bottom` the padding is added at the bottom. |
| `frontendmanager_frontend_hover` | Reveals the hidden panel on hover or focus. |

The panel height is tracked with `ResizeObserver`, or with the `resize` event when it is unavailable.

## Hiding the panel

A regular click on the MODX icon toggles the `fm-hide` class on `body` and writes the `fm-hide` cookie (`path=/`, `SameSite=Lax`). `Ctrl+Click` (`Cmd+Click` on macOS), `Shift+Click`, `Enter` and the middle mouse button open the manager itself in a new tab: the icon is a link with `target="_blank"`. An old cookie scoped to the page directory is removed.

![Hidden frontendManager panel: only the MODX icon is visible](/components/frontendmanager/screenshots/frontendmanager-panel-hidden.png)

You can hide the panel temporarily without changing settings. With `frontendmanager_frontend_hover` enabled, the hidden panel is revealed on hover.

## Cache clearing

The **Clear cache** button clears the site cache and reloads the page. It requires the `empty_cache` permission. Request contract: [Integration](integration#cache-clearing-connector).

```mermaid
flowchart LR
  Panel[Clear_cache_button] -->|POST_clearCache| Connector[connector.php]
  Connector --> Check[Permission_checks]
  Check --> Cache[Cache_clear]
  Cache --> Reload[Page_reload]
```
