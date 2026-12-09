---
title: Settings
description: AdminTools system settings by area, defaults and value formats
---

# Settings

All keys have the `admintools_` prefix and the `admintools` namespace. Find them in "System → System Settings" with a namespace filter.

## Main

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `admintools_favorites_icon` | string | empty | Icon class for a favorite element, for example `icon-star` |
| `admintools_enable_favorite_elements` | yes/no | yes | Enable favorite elements |
| `admintools_enable_elements_log` | yes/no | yes | Element log button in the tree |
| `admintools_enable_notes` | yes/no | yes | Enable notes |
| `admintools_remember_system_settings` | yes/no | yes | Remember the system settings filter |
| `admintools_plugins_events` | yes/no | yes | Plugin and event interface |
| `admintools_template_resource_relationship` | yes/no | yes | Resources tab on the template and a template link on the resource |
| `admintools_clear_only_resource_cache` | yes/no | no | Clear only the resource cache on save |
| `admintools_hide_component_description` | yes/no | no | Hide descriptions in the "Extras" menu |
| `admintools_animate_menu` | yes/no | yes | Main menu animation |
| `admintools_theme` | string | `default` | Theme: `default`, `dark`, `purple` or empty |
| `admintools_modx_tree_position` | string | `left` | Resource tree position: `left` or `right` |
| `admintools_custom_css` | string | empty | Custom style files, comma-separated |
| `admintools_custom_js` | string | empty | Custom script files, comma-separated |
| `admintools_package_actions` | string | empty | Forbidden actions in Package Management |
| `admintools_only_current_context_user` | yes/no | no | Do not load the `mgr` user on the site when they are not logged in to the current context |

## Authentication

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `admintools_email_authorization` | yes/no | no | Manager login by email link |
| `admintools_authorization_ttl` | number | `600` | Link lifetime in seconds |
| `admintools_loginform_resource` | number | empty | ID of the resource that calls `[[!adminLogin]]` |

## Permissions

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `admintools_alternative_permissions` | yes/no | yes | "Permissions" tab in the resource form |
| `admintools_check_elements_permissions` | yes/no | yes | Check element permissions when building the tree for `sudo` administrators; disabling speeds it up |

## Security

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `admintools_show_lockmenu` | yes/no | yes | Lock item in the user menu |
| `admintools_lock_timeout` | number | `0` | Minutes of inactivity before locking; `0` disables it |
| `admintools_unlock_code` | string | empty | Unlock code; empty means unlocking by password |

## Value formats

`admintools_custom_css` and `admintools_custom_js` take file addresses separated by commas. The `{adminToolsCss}` mask is replaced with `assets/components/admintools/css/mgr/`, the `{adminToolsJs}` mask with `assets/components/admintools/js/mgr/`.

`admintools_package_actions` defines restrictions as a JavaScript object. Package names are case-sensitive:

```javascript
{Ace: {remove: false, message: "Do not delete!"}}
// the same as
{Ace: {remove: "Do not delete!"}}
```

Actions: `install`, `reinstall`, `uninstall`, `update`, `remove`, `checkupdate`, `details`, `all`.

Values:

- `true` allows the action;
- `false` forbids it with the common message;
- a string forbids it with the given text.

The `message` key sets the default message.

## Keys the installer does not create

The code reads three more keys:

| Key | What it does | Default |
| --- | --- | --- |
| `admintools_messages` | Unread messages indicator | on |
| `admintools_rememberme` | Remember login | `0` |
| `admintools_create_resource_cache` | "Create cache" checkbox | off |

To change such a key, create the record manually.
