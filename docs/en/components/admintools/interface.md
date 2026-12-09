---
title: Manager interface
description: Themes, tree, custom styles and scripts, package actions, template and resource links
---

# Manager interface

Appearance settings and small manager improvements.

## Themes

`admintools_theme` accepts `default`, `dark`, `purple` or an empty value. `default` and an empty value add no class to the page body; `dark`, `purple` and a custom theme add the `<theme>-theme` class.

Custom theme: copy `assets/components/admintools/css/mgr/themes/purple.css`, rename the `.purple-theme` class to your own, for example `.green-theme`, and set `green` in the setting.

## Resource tree position

`admintools_modx_tree_position`: `left` keeps the tree on the left, `right` moves it to the right together with the action buttons.

## Animation and descriptions

- `admintools_animate_menu` enables the smooth appearance of submenus.
- `admintools_hide_component_description` hides descriptions in the "Extras" menu.

## Custom styles and scripts

`admintools_custom_css` and `admintools_custom_js` take file addresses separated by commas. The `{adminToolsCss}` mask is replaced with `assets/components/admintools/css/mgr/`, `{adminToolsJs}` with `assets/components/admintools/js/mgr/`.

![Example of a custom script in the manager](/components/admintools/screenshots/custom-js.png)

## Package actions

`admintools_package_actions` forbids actions in Package Management. Format:

```javascript
{Ace: {remove: false, message: "Do not delete!"}}
```

Actions: `install`, `reinstall`, `uninstall`, `update`, `remove`, `checkupdate`, `details`, `all`.

Values:

- `true` allows the action;
- `false` forbids it with the common message;
- a string forbids it with the given text.

The `message` key sets the common message.

## Messages indicator

The unread personal message counter is shown next to the user name and updates when a message is read, marked unread again or deleted. The installer does not create the `admintools_messages` key; the indicator is on by default.

## Template and resource links

With `admintools_template_resource_relationship` enabled, the template gets a tab listing its resources, and in the resource form the template link becomes an icon.

## Saving a resource

With `admintools_clear_only_resource_cache` enabled, saving a resource clears only that document's cache, not the whole site's. An existing resource gets a "Create cache" checkbox in the form: it creates the cache after saving. The initial checkbox state comes from `admintools_create_resource_cache` (off by default). The cache is cleared on resource update when the resource has `syncsite` enabled.
