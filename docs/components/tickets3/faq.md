---
title: FAQ
description: Типовые вопросы по Tickets3
---

# FAQ

## Кэш и TicketComments

По умолчанию сниппет **некэшированный**. Если вызываете кэшированным, включите `tickets3.clear_cache_on_comment_save`, иначе список комментариев устареет.

## Письма не приходят

1. Проверьте `tickets3.mail_from` или системный `emailsender`
2. Уровень BCC: `tickets3.mail_bcc_level` (`0` выкл., `2` тикеты и комментарии)
3. Очередь: при `tickets3.mail_queue` = `1` добавьте в cron `core/components/tickets3/cron/mail_queue.php` ([Cron-скрипты](installation#cron))

## FormIt не срабатывает

Нужен установленный FormIt. Параметр `&validate` при установленном FormIt читается. Имени `customValidators` в PHP Tickets3 нет: в сервис FormIt уходит весь config. Разметка ошибок: [TicketFormit](ticketformit).

## Почему счётчик комментариев в списке неверный

Счётчик тикета считается по `TicketThread.resource`, не только по имени `resource-{id}`. В чанке используйте `[[+comments_anchor]]` (см. [Чанки](chunks) и [getTickets3](snippets/gettickets3)).

## Как разрешить гостям комментировать

Передайте `&allowGuest=\`1\``. При необходимости включите капчу (`&enableCaptcha`) и премодерацию (`&autoPublishGuest=\`0\``).

```modx
[[!TicketComments?
  &allowGuest=`1`
  &enableCaptcha=`1`
  &autoPublishGuest=`0`
]]
```

## Комментарий не сохраняется

Проверьте по порядку:

1. У пользователя есть право `comment_save` (для гостей — `&allowGuest=\`1\``).
2. Установлен Jevix: без него сохранение комментария блокируется.
3. Если включён `tickets3.antispam_guest_honeypot`, скрытое поле не должно заполняться обычным пользователем.
4. В браузере нет ошибок JS и запрос к `action.php` возвращает успешный ответ.
