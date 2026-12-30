---
title: FAQ
description: "Частые сбои msp3Robokassa: пароли, webhook, возврат"
---

# FAQ

## Платёж не настроен

Пустые `login`, `pass1` или `pass2` выбранного контура (`Settings::isConfigured()` возвращает false). В тестовом режиме это пароли с суффиксом `_test`. Проверьте properties способа, затем системные настройки, затем кэш.

При оплате `send()` возвращает эту ошибку. Кнопка **Sync** на вкладке при тех же пустых полях возвращает success: отдаёт список попыток и `note` `msp3robokassa.err_not_configured`, без запроса к Robokassa.

## Webhook: invalid signature (401)

MD5-контрольная сумма не совпала. Проверьте:

- ResultURL: `MD5(OutSum:InvId:Pass2[:Shp_*])`.
- Success/Fail: `MD5(OutSum:InvId:Pass1[:Shp_*])`.

Секреты `pass1` и `pass2` могут отличаться. В тестовом режиме проверьте, какие пароли реально используются (см. [Системные настройки](settings#test-passwords)).

URL в кабинете:

```text
https://ваш-домен.ru/assets/components/msp3robokassa/webhook.php?action=result
```

Требования: HTTPS, без Basic Auth и редиректов.

## Webhook: Attempt not found (404)

`InvId` в ResultURL не найден в открытых попытках заказа. Сверьте стратегию `InvId` (`orderId * 1000000 + random`). Если ResultURL пришёл повторно, попытка могла быть уже закрыта.

## Неверная подпись при тестовом режиме

В тестовом режиме пакет использует только пароли с суффиксом `_test`: сначала из properties (`pass1_test`, `pass2_test`), затем из системных настроек `msp3robokassa_pass1_test`, `msp3robokassa_pass2_test`. Боевые `pass1` / `pass2` в тестовом режиме не читаются. ResultURL тестового магазина Robokassa подписывает тестовым Password#2.

## Webhook: 403 Forbidden

Включена `msp3robokassa_check_ip`, а запрос пришёл не с IP Robokassa. Белый список: `185.59.216.65`, `185.59.217.65`. Для ручной проверки webhook выключите `check_ip` или отправляйте запрос с разрешённого адреса.

## Возврат недоступен

Возврат работает только в боевом режиме (`OpStateExt` и `RefundService` не работают в test mode). Выключите `test_mode`, получите `OpKey` через Sync, затем повторите возврат.

## Синхронизация в тестовом режиме

`OpStateExt` возвращает операции только боевого контура. В test mode Sync возвращает ошибку `msp3robokassa.err_sync_test_only`.

## Отмена не удалась

Счёт уже оплачен или обработан. Используйте возврат вместо отмены.

## Настройки заполнены, но счёт не создаётся

Проверьте лог MODX (`msp3robokassa_debug`). Частые причины: неверный `pass1` (JWT не проходит), неверный логин, проблемы с HTTPS.
