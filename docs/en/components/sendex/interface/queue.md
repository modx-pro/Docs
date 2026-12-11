# Email queue

The **Email queue** tab in **Components → Sendex** builds and sends letters to subscribers.

## Building the queue

1. Open **Components → Sendex**
2. On **Email queue** select a newsletter in the dropdown and click **Add to queue**

![Building the queue - 1](https://file.modx.pro/files/3/f/0/3f0e673a7ed51e205d2e683d35914390.png)

![Building the queue - 2](https://file.modx.pro/files/5/0/9/5099cea4f7eb982ef5ca4ee59faca458.png)

![Building the queue - 3](https://file.modx.pro/files/4/1/a/41ae797ee96de03bf8c634e72e722bc9.png)

Each subscriber gets an `sxQueue` row. `email_to` and `email_subject` are fixed when the queue is built; `email_from`, `email_from_name`, and `email_reply` are resolved from the newsletter at send time. The body is rendered **at send time** from the newsletter template (compact mode: empty `email_body` in the queue). Legacy rows with a non-empty `email_body` are sent as stored, without rendering.

Subscribers are processed in batches rather than all at once, so building a long queue does not hold the whole list in memory. Rebuilding the same newsletter queue creates no duplicates: if a row for a "newsletter + subscriber" pair is already queued, it is skipped. When a subscriber unsubscribes, their pending rows are removed from the queue.

The manager asks for confirmation before building, because the action queues a letter for every subscriber of the newsletter.

Building the queue fires `sxOnBeforeAddQueues` (cancellable) and `sxOnAddQueues`.

## Manual send

| Action | Description |
| --- | --- |
| **Send** | Send selected rows |
| **Send all** | Send the entire queue |
| **Remove / Remove all** | Drop queue rows without sending |

**Send** and **Send all** work in batches of `sendex_queue_limit` rows. The grid shows progress, and **Cancel** stops sending after the current batch. Each batch returns `sent`, `skipped`, and `failed` counts plus a `remaining` flag ("more rows exist for the next batch"). The manager shows skipped rows (such as a plugin cancel in `sxOnBeforeQueueSend`) as an informational message, not a failure.

Manual send from the manager stops on the first error (`stopOnError: true`).

### Single message pipeline

1. Atomic claim: row gets `claimed_at`, `attempts++`, `expires_at` (+900 sec)
2. Render body from template with `newsletter`, `subscriber`, `user`, `profile`, and `unsubscribe_url` placeholders
3. Event `sxOnBeforeQueueSend`: plugin can cancel the send (row removed, no requeue)
4. Send via PHPMailer
5. Success — row deleted, event `sxOnQueueSend`
6. Failure — claim released, event `sxOnQueueSendFailed`. The row waits out a backoff of `attempts × 60` seconds (at most 3600). After the pause it becomes claimable again. After `sendex_queue_max_attempts` attempts (default 5) the row is dropped from the queue with a MODX log entry. Value `0` disables the attempt limit

After a batch — event `sxOnQueueFlushComplete`.

### Claim and retry

```mermaid
stateDiagram-v2
    [*] --> Pending: row in sxQueue
    Pending --> Claimed: tryClaim lease 900s
    Claimed --> Sent: PHPMailer ok
    Claimed --> Skipped: sxOnBeforeQueueSend cancel
    Claimed --> Retry: SMTP error
    Retry --> Exhausted: attempts >= sendex_queue_max_attempts
    Exhausted --> [*]: row dropped, error in MODX log
    Sent --> [*]: row deleted
    Skipped --> [*]: row deleted
    Retry --> Pending: claim released, attempts++, backoff pause
```

| Result | Queue row | Event |
| --- | --- | --- |
| Success | deleted | `sxOnQueueSend` |
| BeforeQueueSend cancel | deleted | — |
| SMTP error | claim released, backoff pause, then retry | `sxOnQueueSendFailed` |
| Attempts exhausted (`sendex_queue_max_attempts`) | deleted, error in MODX log | `sxOnQueueSendFailed` |
| Plugin skip (`false`) | deleted | — |

Parallel cron workers cannot send the same row twice: atomic DB claim.

## Cron {#cron}

Add a cron job from the MODX site root:

```bash
php core/components/sendex/cron/send.php
```

Frequency depends on subscriber count and hosting limits. By default one run sends up to **100** emails.

The system setting `sendex_queue_limit` sets the batch size. An empty, zero, or negative value is treated as `100`, so a run cannot become unbounded. See [System settings](../settings#settings-from-the-package).

If the MODX core sits outside the web root, pass the path to `config.core.php` as the first argument or in the `MODX_CONFIG_CORE` environment variable:

```bash
php core/components/sendex/cron/send.php /path/to/config.core.php
MODX_CONFIG_CORE=/path/to/config.core.php php core/components/sendex/cron/send.php
```

Example cron entry (every minute):

```bash
* * * * * php /path/to/modx/core/components/sendex/cron/send.php
```

Cron uses the same pipeline as **Send all**, but **does not stop** on the first error and logs failures to the MODX log.

## Manager send vs cron

| | Manager “Send to subscribers” | Queue + cron |
| --- | --- | --- |
| Build queue | yes | manual or **Add to queue** |
| Send | immediately | on schedule |
| Stop on error | yes | no |
| Batch limit | batches of `sendex_queue_limit` (100) until the queue is empty | `sendex_queue_limit` (100) per run |

## Permissions

The same permissions as subscriptions: `sendex_view` for viewing, `sendex_manage` for building and removing rows, `sendex_send` for sending, with MODX fallbacks for policies without Sendex permissions. Full table: [Subscriptions](subscriptions#permissions).

## Related

- [Subscriptions](subscriptions) — create newsletter and **Send to subscribers**
- [Events](../integration/events) — queue hooks
- [System settings](../settings) — `sendex_queue_limit`
