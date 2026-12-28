---
title: Фронтенд и AJAX
description: action.php, Tickets3Config, события JS
---

# Фронтенд и AJAX

Сниппеты подключают CSS и JS из `[[++tickets3.frontend_css]]` и `[[++tickets3.frontend_js]]` через `Tickets3::initialize()`. Это делают `TicketForm`, `TicketComments`, `TicketMeta`, `getTickets3`, `getComments`, `getTickets3Sections`, `TicketLatest` и `subscribeAuthor` с `` &Tickets3Init=`1` ``. `getStars` сам не инициализирует компонент, а вызывает `getTickets3`.

## AJAX-эндпоинт action.php

Запросы уходят в `assets/components/tickets3/action.php`. В JS это `Tickets3Config.actionUrl`. Вызовы процессоров админки идут в отдельный `assets/components/tickets3/connector.php`.

Изменяющие действия требуют `POST` и токен сессии `csrf_token` из `Tickets3Config.csrfToken`. Без токена или при другом методе запрос возвращает `access_denied`. Исключение — только чтение и предпросмотр: `comment/preview`, `ticket/preview`, `comment/get`, `Tickets3\Processors\Web\User\Search`.

Основные `action`:

| action | Назначение |
| --- | --- |
| `ticket/save` | сохранение тикета с фронтенда |
| `ticket/draft` | сохранение тикета черновиком (режим сохранения формы) |
| `ticket/publish` | сохранение и публикация тикета (режим сохранения формы) |
| `ticket/update` | обновление тикета (режим сохранения формы) |
| `ticket/preview` | предпросмотр |
| `ticket/delete` / `ticket/undelete` | удаление и восстановление |
| `ticket/vote` | голос за тикет |
| `ticket/star` | избранное тикета |
| `comment/save` | новый комментарий |
| `comment/preview` | предпросмотр комментария |
| `comment/get` | один комментарий по id |
| `comment/getlist` | подгрузка списка |
| `comment/subscribe` | подписка на ветку комментариев |
| `comment/vote` | голос за комментарий |
| `comment/star` | избранное комментария |
| `section/subscribe` | подписка на секцию |
| `author/subscribe` | подписка на автора |

Файлы тикета и комментария:

| action | Назначение |
| --- | --- |
| `ticket/file/upload` | загрузка файла к тикету |
| `ticket/file/delete` | удаление файла |
| `ticket/file/sort` | порядок файлов |
| `ticket/file/desc` | описание изображения (задаётся на странице тикета) |
| `comment/file/upload` | загрузка файла к комментарию |

Настройки ветки комментариев сохраняются в `TicketThread.properties`. Конфигурация формы тикета хранится в сессии `TicketForm` ограниченное время и не накапливается между вызовами.

### Пример запроса из JS

Для изменяющих действий отправляйте `POST` и `csrf_token`:

```javascript
const form = new FormData();
form.append('action', 'ticket/star');
form.append('id', '15');
form.append('csrf_token', Tickets3Config.csrfToken);

const response = await fetch(Tickets3Config.actionUrl, {
  method: 'POST',
  body: form,
});
const result = await response.json();
```

## Tickets3Config

Сниппеты заполняют его при инициализации:

| Поле | Источник |
| --- | --- |
| `actionUrl` | путь к `action.php` |
| `csrfToken` | токен сессии для запросов в `action.php` |
| `ctx` | контекст, по умолчанию `web` |
| `jsUrl` | базовый URL `assets/components/tickets3/js/web/` |
| `cssUrl` | базовый URL `assets/components/tickets3/css/web/` |
| `close_all_message` | лексикон `tickets3_message_close_all` |
| `tpanel` | `1` для авторизованного пользователя, иначе `0` |
| `enable_editor` | `tickets3.enable_editor` |
| `editorLabels` | подписи встроенного редактора из лексикона |
| `editor.ticket` / `editor.comment` | `tickets3.editor_config.*`, задаётся при включённом редакторе |
| `mentions` | `tickets3.mentions`, задают `TicketComments` и `TicketForm` |
| `formBefore` | `TicketComments` `&formBefore` |
| `thread_depth` | `TicketComments` `&depth` |
| `thread_tree` | `TicketComments` `&tree` |
| `commentPoll` | интервал опроса ветки из `TicketComments` `&pollInterval` или `tickets3.comment_poll_interval` |
| `source` | лимиты источника при `&allowFiles` у `TicketComments` и `TicketForm` |

## События фронтенда

JS компонента написан на vanilla JS, jQuery не требуется. События отправляются как `CustomEvent` на `document` и всплывают. Если на странице подключён jQuery, то же событие дополнительно отправляется через `jQuery(document).trigger`.

Обработчик вызывается до предпросмотра или отправки. Результат обработчика отправку не отменяет. В `event.detail` приходят форма и нажатая кнопка (может быть `null`); у обработчика jQuery это второй и третий аргументы.

| Событие | Когда |
| --- | --- |
| `tickets3_before_ticket_preview` | предпросмотр тикета |
| `tickets3_before_ticket_save` | сохранение тикета |
| `tickets3_before_comment_preview` | предпросмотр комментария |
| `tickets3_before_comment_save` | отправка комментария |

```javascript
document.addEventListener('tickets3_before_comment_save', function (event) {
  const [form, button] = event.detail;
  form.elements.content.value = form.elements.content.value.trim();
});
```

```javascript
// если на странице подключён jQuery
$(document).on('tickets3_before_comment_save', function (e, form, button) {
  form.elements.content.value = form.elements.content.value.trim();
});
```

После ответа сервера, когда запрос уже ушёл (`event.detail` содержит `[response]`):

| Событие | Когда |
| --- | --- |
| `tickets3_ticket_preview` | ответ предпросмотра тикета |
| `tickets3_ticket_save` | ответ сохранения тикета |
| `tickets3_ticket_delete` | ответ удаления тикета |
| `tickets3_ticket_undelete` | ответ восстановления тикета |
| `tickets3_comment_preview` | ответ предпросмотра комментария |
| `tickets3_comment_save` | ответ сохранения комментария |

```javascript
document.addEventListener('tickets3_comment_save', function (event) {
  const [response] = event.detail;
  if (response && response.success) {
    console.log('Комментарий сохранён');
  }
});
```

## Якоря и непрочитанные

Счётчик в `tpl.Tickets3.list.row` может вести на `#first_unread`. При загрузке страницы JS прокручивает к этому якорю или к `#comments`, если hash в URL совпадает.

Системные события плагина и события компонента: [События](events).
