---
title: getStars
description: Избранные тикеты и комментарии текущего пользователя
---

# getStars

Список тикетов или комментариев, добавленных текущим пользователем в избранное (`TicketStar`).

Обёртка над `getTickets3` или `getComments`: формирует `where` с ID избранного.

Если избранного нет, сниппет возвращает `false` (ничего не выводит).

**Вызывайте некэшированным.**

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **&class** | `Ticket` | `Ticket` — избранные тикеты, `TicketComment` — избранные комментарии |
| **&user** | ID текущего | ID пользователя, чьи звёзды выводят |
| **&tpl** | | Чанк строки, для тикетов по умолчанию `tpl.Tickets3.list.row` |
| **&parents** | `0` | При `class=Ticket` передаётся в `getTickets3` |

Остальные параметры `getTickets3` и `getComments` (`limit`, `sortby`, `includeTVs`) действуют как в целевом сниппете.

## Примеры

### Избранные тикеты

::: code-group

```fenom
{'!getStars' | snippet : [
  'class' => 'Ticket',
  'tpl' => 'tpl.Tickets3.list.row',
  'limit' => 10,
]}
```

```modx
[[!getStars?
  &class=`Ticket`
  &tpl=`tpl.Tickets3.list.row`
  &limit=`10`
]]
```

:::

### Избранные комментарии

::: code-group

```fenom
{'!getStars' | snippet : [
  'class' => 'TicketComment',
  'tpl' => 'tpl.Tickets3.comment.list.row',
]}
```

```modx
[[!getStars? &class=`TicketComment` &tpl=`tpl.Tickets3.comment.list.row`]]
```

:::
