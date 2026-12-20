---
title: Quick start
description: Installing modalConsole, running code for the first time and granting the console permission
---

# Quick start

## Installation

1. Open **Extras → Installer** in the MODX manager.
2. Find `modalConsole` in the package provider list or upload the transport zip in **Download Extras**.
3. Click **Install** and clear the MODX cache.

The package creates no database tables. The request history is stored in the MODX cache.

## First run

1. Open any manager page and click the console icon in the panel.

   ![modalConsole icon in the manager panel](/components/modalconsole/screenshots/modalconsole-icon.png)

2. Write some code, for example:

   ```php
   return $modx->getCount('modResource');
   ```

3. Click **Execute** or press `Ctrl+Enter`.
4. The result panel shows the resource count, and below it the profile: queries, time and memory.

`$modx` is available in the code: the console runs it inside a function with a `$modx` parameter. `$this` is not available.

You can start the code with `<?php` or omit it. The console supports short output `<?= ... ?>`.

## Access permissions

The package adds the `console` permission to the `AdministratorTemplate` template and enables it in the `Administrator` policy.

- A user with the **sudo** flag always has access.
- Other users need the `console` permission in a policy assigned to their user group for the `mgr` context. The simplest option is to enable it in the policy they already use to enter the manager.
- After policy changes, the user may need to log in to the manager again.

Without the `console` permission the console icon is not rendered, and the console processors deny access.

## Disabling the console

`modalconsole_enable = No` hides the icon and disables its CSS/JS. `modalconsole_history_limit = 0` disables the history. Details: [System settings](settings).

Next: [Console interface](interface).
