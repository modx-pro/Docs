---
title: Cron notifications
description: Email when the error log changes. Setting admin_email and running the script
---

# Cron notifications

The cron script `core/components/controlerrorlog/cron/checkerrorlog.php` sends the email. Opening the manager or the log panel does not send mail.

## Setup

| Setting | Purpose |
| --- | --- |
| `controlerrorlog.admin_email` | Recipient address; while it is empty the script exits at once without reading anything |
| `emailsender` | Email sender (a MODX setting) |

Add a crontab job, for example every minute:

```bash
* * * * * /usr/bin/php /path/to/site/core/components/controlerrorlog/cron/checkerrorlog.php
```

Use the full path to the command-line PHP binary: cron usually has a short `PATH`.

## When the email is sent

- The email is sent when the hash has changed since the previous run and the log is not empty.
- The first run only remembers the MD5 hash of the log.
- If the log was cleared to zero bytes, no email is sent; the stored hash is updated if it changed.
- If sending failed, the hash is not stored and the next run retries.
- If the log file does not exist, the script reads nothing, sends no email and leaves the cache alone.

```mermaid
flowchart TD
  A[Script start] --> B{Recipient set and log file exists?}
  B -- No --> Z[Exit]
  B -- Yes --> C[Read hash and size]
  C --> D{Read succeeded?}
  D -- No --> Z
  D -- Yes --> E{Hash changed, old hash exists and log not empty?}
  E -- Yes --> F[Send email]
  F --> G{Send succeeded?}
  G -- Yes --> H[Store the new hash]
  G -- No --> Z
  E -- No --> I{Hash changed?}
  I -- Yes --> H
  I -- No --> Z
  H --> Z
```

The hash is stored in the MODX cache under the `error_log` key with no expiry (TTL 0). If the file disappears during reading, it is treated as a missing log.

## What the email contains

The subject and body come from the `controlerrorlog:default` lexicon: "Detected some errors on the site" and a text with the site name (`site_name`). The sender and `Reply-To` are the `emailsender` address; the recipient is `admin_email`.

```text
Subject: Detected some errors on the site
Body: Check the system error log on the site "Example Site".
```

## Exit codes and output

- `0` — all good, including when no email was needed or the log is missing.
- `1` — sending the email failed or MODX could not be loaded.

If `config.core.php` is not found, the script writes a message to `stderr` and exits with code `1`. On read or send errors messages go to `stdout`; a read error does not change the exit code.

## What does not affect it

`control_frontend` and `enable` do not affect cron.
