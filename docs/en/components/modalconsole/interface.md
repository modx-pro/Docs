---
title: Console interface
description: The modalConsole window — editor, request profile, output, request history, files and hotkeys
---

# Console interface

The window opens from the console icon on any manager page. Close it with the cross or `Esc`. Run the code with the **Execute** button or `Ctrl+Enter`.

![modalConsole window with code, result and execution profile](/components/modalconsole/screenshots/modalconsole-window.png)

## Editor and output

You write code in the editor at the top of the window. The leading `<?php` tag is optional: the console removes it. The console converts the short form `<?= expression ?>` into `echo`.

The result panel:

- keeps line breaks and escapes HTML;
- shows an empty state (`modalconsole_result_empty`) until there is a result;
- shows the return value: scalars as is, `false` as `false`, arrays and objects via `print_r`;
- appends warnings after the main text;
- on a fatal error returns JSON with the message instead of a blank screen;
- replaces server paths with `{base_path}`, `{core_path}`, `{assets_path}`.

![Execution error message in the modalConsole window](/components/modalconsole/screenshots/modalconsole-error.png)

While the request runs, the console disables the **Execute** button and shows a loading mask over the window.

Toggles:

| Element | Action |
| --- | --- |
| **Format** | Wraps the result in `<pre>`. The state is stored in the `modalconsoleFormatResult` cookie, enabled by default. |
| **Wrap lines** | Toggles wrapping of long lines. The state is stored in the `modalconsoleWrapLines` cookie, enabled by default. |
| **Remember** | Save the executed code in the history. The state is stored in the `modalconsoleSaveCode` cookie, enabled by default when the history limit is not zero. |
| **Collapse/expand** | Collapses the result panel. |

## Request profile

Three metrics are shown below the result:

| Metric | Value |
| --- | --- |
| **Queries** | Number of SQL queries during execution. |
| **Time** | SQL time / PHP time / total time. |
| **Memory** | Current memory / peak memory. |

The console formats values into readable units: `B`, `KB`, `MB` and `ms`, `s`.

## Request history

The history is stored in the MODX cache per user and limited by `modalconsole_history_limit` (20 by default). Clearing the MODX cache also clears the history.

- The arrow buttons switch to the previous and next request.
- **Clear history** deletes all records of the user.
- Running the same code again does not create a duplicate: the record is updated.

With `modalconsole_history_limit = 0` the history is not saved and the **Remember** toggle is disabled.

## Files

The save button writes the current code to a `.php` file:

1. Enter a file name without the extension.
2. If a file with that name exists, the console asks to confirm the overwrite.
3. The saved file appears in the load list.

The open button lists the `.php` files from the `modalconsole_files_path` directory. The selected file is loaded into the editor with the leading `<?php` tag.

The files directory is created automatically. The path supports `{core_path}`, `{base_path}` and `{assets_path}` and can be overridden for a user or a user group. Do not use a web-accessible directory: saved files contain executable PHP.

When loading, the console rejects names with `/`, `\`, a null byte and the paths `.`/`..`. When saving, only the `basename` of the name is used, and writing through a symlink is rejected.

## Hotkeys

| Keys | Action |
| --- | --- |
| `Ctrl+Enter` | Run the code |
| `Esc` | Close the console window |

## Execution flow

```mermaid
flowchart LR
  Browser[Browser] -->|POST_action_exec| Connector[connector.php]
  Connector --> Processor[Processor]
  Processor --> Response[JSON_response]
```

## Connector actions

The `assets/components/modalconsole/connector.php` connector passes the request to processors. The interface sends POST requests. All actions require the `console` permission.

| Action | Parameters | Response |
| --- | --- | --- |
| `exec` | `code`, `save` (`0`/`1`), `limit` | `{success, message, output, keys, profile}`; `profile` has `queries`, `time`, `memory` |
| `gethistory` | `key` (optional, empty: the last code) | `{success:true, message, code, keys}`; `code` starts with `<?php` |
| `clearhistory` | — | `{success: bool, message}` |
| `getfiles` | — | `{success:true, total, results:[{filename}]}` |
| `loadfile` | `file` | `{success:true, message:<code>}` or `{success:false, message}` |
| `savefile` | `filename`, `code`, `overwrite` (`0`/`1`) | `{success, message, filename}`; if the file exists and overwriting is not allowed: `{success:true, exists:true, filename}` |
