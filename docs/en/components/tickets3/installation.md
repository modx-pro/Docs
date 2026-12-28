---
title: Installation and requirements
description: How to install Tickets3 on MODX 3 and which components are required
---

# Installation and requirements

## Requirements

| Component | Minimum |
| --- | --- |
| MODX Revolution | 3.2.0 |
| PHP | 8.2 |
| pdoTools | pdoTools3 |
| Jevix | MODX 3 build (`modx-pro/modx-jevix`, `fix/modx3-support` branch) |

Jevix is required for saving comments: without it, saving is blocked (fail-closed) and the original text stays in the `raw` field. FormIt is optional: with a MODX 3-compatible FormIt, `&validate` works; without it, saving logs a warning and skips validation.

The package sets `modx >= 3.2.0` and `php >= 8.2.0` requirements in the transport.

## Installation

![Tickets3 in MODX Package Manager](/components/tickets3/screenshots/installation-packages.png)

1. [Connect the ModStore repository](https://modstore.pro/info/connection).
2. Go to **Extras → Installer** and click **Download Extras**.
3. Find **Tickets3** in the package list, click **Download**, then **Install**.
4. Clear the MODX cache (**Manage → Clear Cache**).
5. Create a [ticket section](interface/create-ticket-section) in the resource tree and assign permissions ([Policies and permissions](interface/permissions), [User permission setup](interface/setup-permissions)).
6. Check system settings in the `tickets3` namespace ([System settings](settings)).

During installation, the **Tickets3 Files** media source is created and its ID is written to `tickets3.source_default`.

## Cron scripts {#cron}

Files are located in `core/components/tickets3/cron/`:

- `mail_queue.php` — sends queued emails if `tickets3.mail_queue` is enabled
- `rebuild_rating.php` — full author rating recalculation: clears `TicketAuthorAction` and `TicketTotal`, then rebuilds them
- `remove_votes.php` — removes votes outside the voting window and recalculates ratings of affected comments

```bash
# Mail queue (if tickets3.mail_queue = Yes)
*/5 * * * * /usr/bin/php /path/to/core/components/tickets3/cron/mail_queue.php

# Full author rating recalculation
0 3 * * * /usr/bin/php /path/to/core/components/tickets3/cron/rebuild_rating.php

# Remove votes outside the voting window
15 3 * * * /usr/bin/php /path/to/core/components/tickets3/cron/remove_votes.php
```

Replace `/usr/bin/php` and `/path/to/core/` with paths on your server. Add only the scripts you need to cron.

## Package removal

When the package is removed, system settings, tables, menu, chunks, snippets, the plugin, the “Tickets3 Files” media source, and the `assets/images/tickets3/` directory are cleaned up.

Next: [Quick start](quick-start).
