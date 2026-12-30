---
title: FAQ
description: "Частые сбои msp3Robokassa: пароли, webhook, возврат"
---

# FAQ

## Платёж не настроен

Пустые `login` или `pass1` (`Settings::isConfigured()` возвращает false). Проверьте properties способа, затем системные настройки, затем кэш.

При оплате `send()` возвращает эту ошибку. Кнопка **Sync** на вкладке при тех же пустых полях возвращает success: отдаёт список попыток и `note` `msp3robokassa.err_not_configured`, без запроса к Robokassa.

## Webhook: invalid signature (401)

MD5-контрольная сумма не совпала. Проверьте:

- ResultURL: `MD5(OutSum:InvId:Pass2[:Shp_*])`.
- Success/Fail: `MD5(OutSum:InvId:Pass1[:Shp_*])`.

Секреты `pass1` и `pass2` могут отличаться. В test mode проверьте, какие пароли реально используются (см. [Системные настройки](settings#особенность-test-паролей)).

URL в кабинете:

```text
https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=result
```

Требования: HTTPS, без Basic Auth и редиректов.

## Webhook: Attempt not found (404)

`InvId` в ResultURL не найден в открытых попытках заказа. Сверьте стратегию `InvId` (`orderId * 1000000 + random`). Если ResultURL пришёл повторно, попытка могла быть уже закрыта.

## Неверная подпись при тестовом режиме

В test mode `pass1`/`pass2` берутся из properties, если заполнены; иначе из системных настроек. Test-пароли из системных настроек (`msp3robokassa_pass1_test`) код не читает. Проверьте, какой пароль реально используется.

## Возврат недоступен

Возврат работает только в боевом режиме (`OpStateExt` и `RefundService` не работают в test mode). Выключите `test_mode`, получите `OpKey` через Sync, затем повторите возврат.

## Синхронизация в тестовом режиме

`OpStateExt` возвращает операции только боевого контура. В test mode Sync возвращает ошибку `msp3robokassa.err_sync_test_only`.

## Отмена не удалась

Счёт уже оплачен или обработан. Используйте возврат вместо отмены.

## Настройки заполнены, но счёт не создаётся

Проверьте лог MODX (`msp3robokassa_debug`). Частые причины: неверный `pass1` (JWT не проходит), неверный логин, проблемы с HTTPS.
