---
title: PHP API
description: Программный доступ к рассылкам Sendex из сниппетов и плагинов MODX
---
# PHP API

Публичного REST API у Sendex нет. Код работает с xPDO-моделями и классами `sx*` в контексте MODX (сниппет, плагин, cron).

## Инициализация

Cron и connector подключают bootstrap сами. В своём коде подключите его так:

```php
$corePath = $modx->getOption('sendex_core_path', null, $modx->getOption('core_path') . 'components/sendex/');
require_once $corePath . 'bootstrap.php';
sendexBootstrap($modx);
```

`bootstrap.php` также определяет `sendexCorePath($modx)`, `sendexRegisterAutoload($corePath)` и `sendexEnsureProcessorBase($corePath)`: они используются внутри `sendexBootstrap`.

Сборка пакета, миграции и cron загружают MODX через общий помощник `sxModxBoot` (`model/sendex/sxmodxboot.class.php`). Он разрешает путь к `config.core.php` и для MODX 2, и для MODX 3.

## sxNewsletter

```php
/** @var sxNewsletter $newsletter */
$newsletter = $modx->getObject('sxNewsletter', 1);
if (!$newsletter) {
    return;
}
```

| Метод | Описание |
| --- | --- |
| `subscribe($userId, $email, $source)` | Подписка; `$source`: `snippet`, `ajax`, `confirm`, `group`, `mgr`, `guest` |
| `subscribeGuest($email, $userId, $linkTTL, $requireConfirm)` | Подписка гостя: с подтверждением по email или без него (`requireConfirm=false`); возвращает массив `status`, опционально `hash` (при подтверждении) и `message` (при ошибке) |
| `subscribeGroup($groupId)` | Массовая подписка активных и незаблокированных участников группы MODX (как кнопка в менеджере); `true` или массив ошибок |
| `checkEmail($email, $userId, $linkTTL)` | Создаёт хеш подтверждения в registry и возвращает его (строка); `true` — уже подписан, `false` — невалидный email или сбой записи. Отправку письма выполняет сниппет |
| `unSubscribe($code, $source)` | Отписка по `sxSubscriber.code` |
| `confirmEmail($hash)` | Подтверждение guest после перехода по ссылке |
| `isSubscribed($userId, $email)` | ID подписчика или `0` |
| `addQueues()` | Сформировать очередь для всех подписчиков рассылки |
| `sendToSubscribers($options)` | `addQueues()` + `flush()` одним вызовом |

### Подписка пользователя из плагина

```php
$newsletter = $modx->getObject('sxNewsletter', 1);
$result = $newsletter->subscribe($modx->user->id, '', 'mgr');
// true | false | string (сообщение об ошибке / отмена Before-события)
```

### Отправка рассылки

```php
$newsletter = $modx->getObject('sxNewsletter', 1);
$result = $newsletter->sendToSubscribers([
    'stopOnError' => true,
]);
// ['success' => bool, 'message' => string, 'queued' => int, 'sent' => int, ...]
```

## sxQueueSender

Низкоуровневая отправка очереди (cron использует тот же класс):

```php
require_once MODX_CORE_PATH . 'components/sendex/model/sendex/sxqueuesender.class.php';

$stats = sxQueueSender::flush($modx, [
    'limit'      => (int) $modx->getOption('sendex_queue_limit', null, 100),
    'logErrors'  => true,
    'stopOnError' => true, // менеджер останавливается на первой ошибке
    'criteria'   => ['newsletter_id' => 1], // опционально
]);
// ['sent' => int, 'skipped' => int, 'failed' => int, 'firstError' => string|null, 'remaining' => int]
```

`remaining` равен `1`, когда после этого вызова остались строки для следующего пакета, и `0`, когда claimable-строк больше нет. Код менеджера повторяет вызовы, пока `remaining > 0`.

Опции `flush`:

- `criteria`: условие xPDO;
- `limit`: максимум записей за вызов. Значение `0` на уровне API означает «без лимита». Процессоры менеджера и cron лимит из настройки не передают напрямую: они читают его через `sxQueueSender::queueLimit()`, где пустое, нулевое или отрицательное значение `sendex_queue_limit` превращается в `100`;
- `stopOnError`: остановить батч на первой ошибке почты;
- `logErrors`: логирование ошибок.

Опция `sendFn` — тестовый хук, по умолчанию `sendOne`. Внутренний метод `sxQueueSender::deliverMail($queue)` отправляет сообщение и вызывается из `sendOne`.

Одна запись очереди:

```php
$queue = $modx->getObject('sxQueue', 42);
$result = $queue->send(); // то же, что sxQueueSender::sendOne($this)
// или напрямую: sxQueueSender::sendOne($queue)
// true | false (skip) | string (ошибка mail)
```

## Чего нет в API

- HTTP-эндпоинта для подписки — только сниппет `Sendex` на сайте
- Автоматического удаления таблиц при uninstall

## События

Любой вызов `subscribe`, `unSubscribe`, `addQueues`, `flush` проходит через события `sxOn*`. Подробнее: [События](events).

## Связанные разделы

- [Очередь писем](../interface/queue) — менеджер и cron
- [FAQ](../faq) — типичные ошибки при отправке
- [Сниппет Sendex](../snippets/sendex) — frontend-подписка
