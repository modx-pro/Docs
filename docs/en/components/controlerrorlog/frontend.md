---
title: Frontend panel
description: The error log on site pages for authenticated users
---

# Frontend panel

The frontend log panel is useful during development: errors are visible on the page without switching to the manager. It is enabled by `control_frontend`; off by default.

## Who sees the panel

The panel is output when three conditions hold:

- the user is authenticated in both the manager and the current site context;
- `control_frontend` is on;
- the user has the `error_log_view` permission in the current context.

The plugin attaches the panel on the `OnBeforeRegisterClientScripts` event.

The panel is the `errorLogPanel.tpl` chunk: "Open", "Refresh", "Clear" buttons, a close cross and a slide-out window with the message list. The bottom of the window shows the record count and the log file size.

## What it does

| Button | Action |
| --- | --- |
| "Open" | Expands and collapses the panel |
| "Refresh" | Re-reads the log |
| "Clear" | Clears the main log; requires the `error_log_erase` permission. The button is inactive when the log is empty |

The panel calls `assets/components/controlerrorlog/api.php` and sends the session token (`token`) in the request body. Without a valid token the server responds with HTTP 403.

## Styles and script

`css_file` and `js_file` set the panel style and script URLs; by default these are package files under `assets/components/controlerrorlog/`. An empty value disables the corresponding file.

## Limitations

- The panel cannot select a copy, download a file or make a copy: that is available in the manager.
- `control_frontend` does not affect email notifications.
