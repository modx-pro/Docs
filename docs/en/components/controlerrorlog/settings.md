---
title: Settings
description: controlErrorLog system settings and related MODX settings
---

# Settings

Component settings live in the `controlerrorlog` namespace (the "Main" area).

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `controlerrorlog.last_lines` | number | `15` | How many last lines to show when the log is 1 MB or more |
| `controlerrorlog.refresh_freq` | number | `60` | Icon auto-refresh interval in seconds |
| `controlerrorlog.auto_refresh` | yes/no | yes | Periodically check the log state |
| `controlerrorlog.control_frontend` | yes/no | no | Output the [frontend log panel](/en/components/controlerrorlog/frontend) |
| `controlerrorlog.admin_email` | string | empty | Recipient of cron email; an empty value disables notifications |
| `controlerrorlog.allow_copy_deletion` | yes/no | yes | Delete copies instead of clearing them |
| `controlerrorlog.tpl` | string | `error_table.tpl` | Smarty template for messages |
| `controlerrorlog.format_output` | yes/no | yes | Formatted output instead of raw text |
| `controlerrorlog.cache_table` | yes/no | no | Cache the rendered log output |
| `controlerrorlog.css_file` | string | `/assets/components/controlerrorlog/css/web/default.css` | Frontend panel styles |
| `controlerrorlog.js_file` | string | `/assets/components/controlerrorlog/js/web/default.js` | Frontend panel script |
| `controlerrorlog.enable` | yes/no | yes | Enable the log window in the manager; does not affect cron |

## Log location

The component reads the log of the same MODX installation:

1. If MODX switched the log to a file in the current request via `setLogTarget()`, its `filepath` and `filename` are used.
2. Otherwise the MODX settings `error_log_filepath` and `error_log_filename`. By default these are `core/cache/logs/` and `error.log`.

`error_log_filepath` supports placeholders like `{core_path}`: each is replaced by the value of the same-named system setting.

A log target set in a template snippet is not visible to later AJAX requests: every request starts fresh.

The file name is normalized: backslashes become forward slashes, empty segments and `.` are dropped, `..` is resolved against the previous segment.

Copies are `*.log` files in the log directory (or files with the name prefix when `filepath` is a prefix rather than a directory).

File names that come from a request are checked more strictly; the rules are on the [Entry points and processors](/en/components/controlerrorlog/integration) page.

## Related MODX settings

| Key | Why it matters |
| --- | --- |
| `error_log_filepath` | Error log directory |
| `error_log_filename` | Log file name |
| `date_format` | Date format in the message table |
| `emailsender` | Sender of cron email |

## Removed setting

`controlerrorlog.date_format` is no longer used: the component takes the global `date_format`. Delete the record left over from an old version manually.
