---
title: Quick start
description: The log icon in the manager, the view window, copies, clearing and download
---

# Quick start

## The manager icon

After installation the log icon appears in the top bar next to the user name. A yellow warning triangle means the log has entries; a check mark in a circle means it is empty.

The icon is visible to users with the `error_log_view` permission and to administrators with `sudo`. If the icon is missing, check the permission and the `controlerrorlog.enable` setting on the [Settings](/en/components/controlerrorlog/settings) page.

![Log icon in the user menu](/components/controlerrorlog/screenshots/user-menu-icon.jpg)

## The log window

Clicking the icon opens the window. The top bar has the file list (main log and copies) and the file size. The record count is shown with `format_output` on and outside the large-log mode.

![Log window with the message table](/components/controlerrorlog/screenshots/mgr-window-2.jpg)

| Element | Action |
| --- | --- |
| File list | Switches between the main log and copies |
| Arrow button | Downloads the selected file |
| "Make a copy" | Copies the main log; the description is appended to the name |
| "Refresh" | Re-reads the log |
| "Clear" / "Delete" | Wipes the log content or deletes a copy |
| "Close" | Hides the window |
| Icon in the table header | Expands or collapses all messages |

Messages are shown as a table with columns: date, time, type, file, line. Clicking a row expands the message text. With `format_output` off, the raw text of the file is shown.

## Large log

A file of 1 MB or more counts as large. The window shows a message that the log is too large to view and only the last lines (`last_lines`, 15 by default). The full file is downloaded with the button.

![Large log mode](/components/controlerrorlog/screenshots/too-large.jpg)

## Copies

A copy sits next to the main log and is named `<log name>_<date>_<time>[_description].log`. If the name is taken, a number is appended: `_1`, `_2` and so on up to `_1000`.

Clearing the main log keeps the file and wipes its content. A copy is deleted when `allow_copy_deletion` is on (default), otherwise it is cleared. With deletion on, a copy that actually points to the main log (a symlink or hard link) is removed as a separate entry. The main log content is not lost.

## Icon auto-refresh

With `auto_refresh` on, the state icon is refreshed every `refresh_freq` seconds (60 by default). The log itself is not opened.
