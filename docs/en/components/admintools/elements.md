---
title: Log and plugins
description: The element log and the interface for binding plugins to events
---

# Log and plugins

Two buttons in the element tree toolbar: a log of recent changes and a table of plugins with bound events.

## Element log

The button opens the "Edited elements list" window. The table shows ID, type, element name, edit date and user. Toolbar filters: user, start and end date, element name.

Double-clicking a row opens the element in the manager. If the element is already deleted, a "Element not found!" message appears instead of the page. The list is built from the `manager_log` table, so it contains only what MODX has already written to the manager log.

Enabled by `admintools_enable_elements_log`.

## Plugin and event interface

The button opens the "Plugins" window: MODX events and the plugins bound to them. Toolbar filters: event and a search string by plugin category or name. A button switches grouping: by event or by plugin. Groups can be collapsed, or all expanded at once. Plugin priority is edited right in the table row.

What you can do:

- bind a plugin to an event;
- unbind a plugin from an event (with confirmation);
- enable or disable a plugin;
- delete a plugin (with confirmation);
- quickly create a plugin: name, description, category, events, "Disabled" flag, cache clearing and code.

The "Generate plugin code" button builds a `switch` skeleton for the selected events and replaces the old code.

Enabled by `admintools_plugins_events`.

## Element permission checks

`admintools_check_elements_permissions` affects only users with `sudo`: disabling it removes permission checks when the tree loads for them, and the tree builds faster. For all other users permissions are checked regardless of the setting.
