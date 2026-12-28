---
title: Чанки
description: Стандартные чанки tpl.Tickets3.*
---

# Чанки

При установке пакет создаёт чанки `tpl.Tickets3.*` в namespace Tickets3. Копируйте их в свою тему и правьте копии, а не оригиналы в ядре.

## Формы тикета

| Чанк | Сниппет / параметр |
| --- | --- |
| `tpl.Tickets3.form.create` | `TicketForm`, `&tplFormCreate` |
| `tpl.Tickets3.form.update` | `TicketForm`, `&tplFormUpdate` |
| `tpl.Tickets3.form.preview` | `TicketForm`, `&tplPreview` |
| `tpl.Tickets3.form.files` | `TicketForm`, `&tplFiles` |
| `tpl.Tickets3.form.file` | строка файла, `&tplFile` |
| `tpl.Tickets3.form.image` | строка изображения, `&tplImage` |

## Комментарии

| Чанк | Назначение |
| --- | --- |
| `tpl.Tickets3.comment.wrapper` | обёртка ветки; `[[+total]]`, `[[+comments]]`, подписка на тему |
| `tpl.Tickets3.comment.form` | форма авторизованного |
| `tpl.Tickets3.comment.form.guest` | форма гостя |
| `tpl.Tickets3.comment.form.files` | блок загрузки в комментарии |
| `tpl.Tickets3.comment.one.auth` | один комментарий (вход выполнен) |
| `tpl.Tickets3.comment.one.guest` | комментарий гостя |
| `tpl.Tickets3.comment.one.deleted` | удалённый комментарий |
| `tpl.Tickets3.comment.login` | требование авторизации |
| `tpl.Tickets3.comment.list.row` | строка в `getComments` |
| `tpl.Tickets3.comment.latest` | строка в `TicketLatest` (`action=comments`) |

В чанках формы комментария плейсхолдер `{$fields}` выводит дополнительные поля, заданные параметром `&fields` сниппета `TicketComments`. Значения этих полей сохраняются в `properties` комментария и доступны в чанках комментария как `{$properties.name}`. Пример настройки: [TicketComments](snippets/ticketcomments).

В `comment.wrapper` счётчик `[[+total]]` берётся из `TicketThread`, не из pdoFetch.

## Списки и мета

| Чанк | Сниппет |
| --- | --- |
| `tpl.Tickets3.list.row` | `getTickets3`, `getStars` |
| `tpl.Tickets3.sections.row` | `getTickets3Sections` |
| `tpl.Tickets3.sections.wrapper` | обёртка секций (если задаёте вручную) |
| `tpl.Tickets3.ticket.latest` | `TicketLatest`, `action=tickets` |
| `tpl.Tickets3.meta` | `TicketMeta` |
| `tpl.Tickets3.meta.file` | файл в блоке мета |

Плейсхолдеры `list.row`: `pagetitle`, `introtext`, `date_ago`, `comments`, `comments_anchor` (`#first_unread` или `#comments`), `views`, рейтинг, звёзды.

## Почта

| Чанк | Когда |
| --- | --- |
| `tpl.Tickets3.ticket.email.bcc` | новый тикет, BCC админам |
| `tpl.Tickets3.ticket.email.subscription` | новый тикет, подписчик секции |
| `tpl.Tickets3.comment.email.owner` | комментарий, автор тикета |
| `tpl.Tickets3.comment.email.reply` | ответ на комментарий |
| `tpl.Tickets3.comment.email.subscription` | подписчик ветки |
| `tpl.Tickets3.comment.email.bcc` | BCC админам |
| `tpl.Tickets3.comment.email.unpublished` | неопубликованный комментарий |
| `tpl.Tickets3.author.email.subscription` | подписка на автора |

Параметры сниппетов `&tplCommentEmail*` и `&tplTicketEmail*` переопределяют чанки писем.

## Подписка на автора

Форму подписки выводит чанк `tpl.Tickets3.author.subscribe` (`subscribeAuthor`). Для `&tpl` допустимы `@INLINE` и `@FILE`.

## Вложенные чанки

В чанках списка и мета условные подчанки Fenom/pdoTools помечены префиксом: `<!--tickets_* ... -->` (`tickets_can_vote`, `tickets_subscribed`). Префикс задаётся в коде через `nestedChunkPrefix` (`tickets_`).
