---
title: События
description: Системные события плагина Tickets3 и события service Tickets3
---

# События

Страница описывает два разных механизма. **Системные события плагина** — это события MODX, на которые подписан плагин Tickets3. **События компонента** вызываются через сервис `Tickets3` и подключаются как системные события в MODX.

## Системные события плагина

| Событие | Поведение |
| --- | --- |
| `OnBeforeDocFormSave` | экранирует `[` `]` `{` `}` в контенте секции тикетов до `JevixFilter` |
| `OnSiteRefresh` | обновляет группу кэша `default/tickets3` |
| `OnDocFormSave` | для тикета сбрасывает кэш ленты (`tickets3/latest.tickets3`); для секции возвращает экранированные скобки в контенте и обновляет кэш ресурсов контекста |
| `OnPageNotFound` | редирект по URI секции на опубликованный тикет (FURL и шаблон URI раздела). Неопубликованный тикет подменяется страницей `tickets3.unpublished_ticket_page` с кодом 403, если id не `0` |
| `OnLoadWebDocument` | cookie гостя и `visitedon` профиля (учёт просмотров тут не идёт) |
| `OnWebPageComplete` | учёт просмотров тикета, включая гостей при `tickets3.count_guests` |
| `OnUserSave` | для нового пользователя создаёт пустой профиль автора, если его ещё нет |
| `OnEmptyTrash` | удаляет ветки, файлы, голоса, избранное, просмотры, действия авторов и итоги очищенных тикетов |
| `OnResourceDuplicate` | перегенерация URI копии тикета |
| `OnWebPagePrerender` | замена экранированных `[` `{` в HTML |

## События компонента

Подключайте обработчики к системным событиям service `Tickets3` (**Системные настройки** → системные события). Полный список:

- комментарии: `OnBeforeCommentSave` / `OnCommentSave`, `On*CommentPublish`, `On*CommentUnpublish`, `On*CommentDelete`, `On*CommentUndelete`, `On*CommentRemove`;
- ветки: `On*TicketThreadClose`, `On*TicketThreadOpen`, `On*TicketThreadDelete`, `On*TicketThreadUndelete`, `On*TicketThreadRemove`;
- голоса: `OnBeforeTicketVote` / `OnTicketVote`, `OnBeforeCommentVote` / `OnCommentVote`;
- звёзды: `On*TicketStar`, `On*TicketUnStar`, `On*CommentStar`, `On*CommentUnStar` (`*` это `OnBefore` и без него).
