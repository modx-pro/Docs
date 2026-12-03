---
title: PHP API
description: Programmatic access to Sendex newsletters from MODX snippets and plugins
---
# PHP API

Sendex has no public REST API. Use xPDO models and `sx*` classes from MODX context (snippet, plugin, cron).

## Bootstrap

Cron and the connector load bootstrap automatically. In custom code:

```php
$corePath = $modx->getOption('sendex_core_path', null, $modx->getOption('core_path') . 'components/sendex/');
require_once $corePath . 'bootstrap.php';
sendexBootstrap($modx);
```

`bootstrap.php` also defines `sendexCorePath($modx)`, `sendexRegisterAutoload($corePath)`, and `sendexEnsureProcessorBase($corePath)` used internally by `sendexBootstrap`.

## sxNewsletter

```php
/** @var sxNewsletter $newsletter */
$newsletter = $modx->getObject('sxNewsletter', 1);
if (!$newsletter) {
    return;
}
```

| Method | Description |
| --- | --- |
| `subscribe($userId, $email, $source)` | Subscribe; `$source`: `snippet`, `ajax`, `confirm`, `group`, `mgr`, `guest` |
| `subscribeGuest($email, $userId, $linkTTL, $requireConfirm)` | Guest subscription with email confirmation or without it (`requireConfirm=false`); returns `status`, optional `hash` (on confirm), and `message` (on error) |
| `subscribeGroup($groupId)` | Bulk-subscribe active, unblocked members of a MODX user group (same as the manager button); `true` or an array of errors |
| `checkEmail($email, $userId, $linkTTL)` | Stores a confirmation hash in the registry and returns it (string); `true` if already subscribed, `false` for an invalid email or failed write. The email itself is sent by the snippet |
| `unSubscribe($code, $source)` | Unsubscribe by `sxSubscriber.code` |
| `confirmEmail($hash)` | Confirm guest after link click |
| `isSubscribed($userId, $email)` | Subscriber ID or `0` |
| `addQueues()` | Build queue for all newsletter subscribers |
| `sendToSubscribers($options)` | `addQueues()` + `flush()` in one call |

### Subscribe a user from a plugin

```php
$newsletter = $modx->getObject('sxNewsletter', 1);
$result = $newsletter->subscribe($modx->user->id, '', 'mgr');
// true | false | string (error / Before event cancel message)
```

### Send a newsletter

```php
$newsletter = $modx->getObject('sxNewsletter', 1);
$result = $newsletter->sendToSubscribers([
    'stopOnError' => true,
]);
// ['success' => bool, 'message' => string, 'queued' => int, 'sent' => int, ...]
```

## sxQueueSender

Low-level queue delivery (cron uses the same class):

```php
require_once MODX_CORE_PATH . 'components/sendex/model/sendex/sxqueuesender.class.php';

$stats = sxQueueSender::flush($modx, [
    'limit'       => (int) $modx->getOption('sendex_queue_limit', null, 100),
    'logErrors'   => true,
    'stopOnError' => true, // manager stops on the first error
    'criteria'    => ['newsletter_id' => 1], // optional
]);
// ['sent' => int, 'skipped' => int, 'failed' => int, 'firstError' => string|null]
```

`flush` options:

- `criteria`: xPDO condition;
- `limit`: maximum rows per call;
- `stopOnError`: stop the batch on the first mail error;
- `logErrors`: error logging.

The `sendFn` option is a test hook defaulting to `sendOne`. The internal `sxQueueSender::deliverMail($queue)` sends the message and is called from `sendOne`.

Single queue row:

```php
$queue = $modx->getObject('sxQueue', 42);
$result = $queue->send(); // alias of sxQueueSender::sendOne($this)
// or directly: sxQueueSender::sendOne($queue)
// true | false (skip) | string (mail error)
```

## What is not in the API

- HTTP endpoint for subscription — only the `Sendex` snippet on the site
- Automatic table removal on uninstall

## Events

Every `subscribe`, `unSubscribe`, `addQueues`, `flush` call fires `sxOn*` events. See [Events](events).

## Related

- [Email queue](../interface/queue) — manager and cron
- [FAQ](../faq) — common send failures
- [Sendex snippet](../snippets/sendex) — front-end subscription
