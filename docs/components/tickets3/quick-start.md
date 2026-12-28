---
title: Быстрый старт
description: Минимальная выкладка Tickets3 на сайте
---

# Быстрый старт

Пакет не ставит готовый шаблон сайта. Минимальная выкладка после [установки](installation) и [прав](interface/setup-permissions):

## 1. Раздел и права

1. Создайте [раздел с тикетами](interface/create-ticket-section) в дереве ресурсов.
2. На секции включите политику **TicketSectionPolicy** (или дайте группе `section_add_children` на ресурс).
3. Пользователям фронтенда назначьте **TicketUserPolicy** в контексте `web`.

## 2. Шаблоны

| Шаблон | Назначение | Сниппеты |
| --- | --- | --- |
| Секция | список тикетов раздела | [`getTickets3`](snippets/gettickets3) + `pdoPage` |
| Тикет | страница записи | [`TicketMeta`](snippets/ticketmeta), контент, [`TicketComments`](snippets/ticketcomments) |
| Создание | форма с фронтенда | [`TicketForm`](snippets/ticketform) |

Стили и скрипты подключают сниппеты при отрисовке: `[[++tickets3.frontend_css]]` и `[[++tickets3.frontend_js]]`, см. [Фронтенд](frontend).

## 3. Шаблон секции

::: code-group

```fenom
<h1>{$_modx->resource.pagetitle}</h1>

{'!pdoPage' | snippet : [
  'element' => 'getTickets3',
  'parents' => $_modx->resource.id,
  'limit' => 10,
]}
{$_modx->getPlaceholder('page.nav')}
```

```modx
<h1>[[*pagetitle]]</h1>

[[!pdoPage?
  &element=`getTickets3`
  &parents=`[[*id]]`
  &limit=`10`
]]

[[!+page.nav]]
```

:::

![Список тикетов на сайте](/components/tickets3/screenshots/frontend-ticket-list.png)

Чанк строки по умолчанию: `tpl.Tickets3.list.row`. Список чанков: [Чанки](chunks).

## 4. Шаблон тикета

::: code-group

```fenom
{'!TicketMeta' | snippet}

{$_modx->resource.content}

{'!TicketComments' | snippet}
```

```modx
[[!TicketMeta]]

[[*content]]

[[!TicketComments]]
```

:::

`TicketMeta` выводит автора, просмотры, рейтинг и кнопки голоса и избранного. На выводе контент тикета фильтрует Jevix.

## 5. Страница создания тикета

Отдельный ресурс с формой:

::: code-group

```fenom
{'!TicketForm' | snippet}
```

```modx
[[!TicketForm]]
```

:::

Проверьте `tickets3.default_template` и шаблон дочерних тикетов в настройках секции.

## 6. Проверка

![Блок комментариев на демо-странице Tickets3](/components/tickets3/screenshots/frontend-comments.png)

- [Системные настройки](settings): почта, редактор, `tickets3.source_default`
- Тестовый тикет из mgr и с фронтенда
- Комментарий и письмо (или очередь `tickets3.mail_queue`)
- Типовые проблемы: [FAQ](faq)
