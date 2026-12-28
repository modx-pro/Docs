---
title: Системные настройки
description: Ключи namespace tickets3 в MODX
---

# Системные настройки

**Системные настройки** → фильтр namespace `tickets3`. У большинства ключей имя в БД совпадает с `[[++tickets3.<name>]]`. Два ключа иконок дерева хранятся без префикса `tickets3.`.

![Системные настройки пространства имён tickets3](/components/tickets3/screenshots/settings-namespace.png)

## Основные (`tickets3.main`)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `mgr_tree_icon_tickets3section` | text | `icon icon-comments-o` | Иконка секции с тикетами в дереве ресурсов. |
| `mgr_tree_icon_ticket` | text | `icon icon-comment-o` | Иконка тикета в дереве ресурсов. |
| `tickets3.date_format` | text | `%d.%m.%y <small>%H:%M</small>` | Формат даты в оформлении тикетов. |
| `tickets3.enable_editor` | boolean | `1` | Встроенный vanilla-редактор на фронтенде для тикетов и комментариев. |
| `tickets3.mentions` | boolean | `0` | Подсказки пользователей при вводе @ и линкификация @username в комментариях и тикетах. |
| `tickets3.frontend_css` | text | `[[+cssUrl]]web/default.css` | Путь к файлу стилей. Свои стили укажите здесь или очистите параметр и подключите вручную в шаблоне сайта. |
| `tickets3.frontend_js` | text | `[[+jsUrl]]web/default.js` | Путь к файлу скриптов. Свои скрипты укажите здесь или очистите параметр и подключите вручную в шаблоне сайта. |
| `tickets3.source_default` | источник медиа | `0` | Источник медиа для загрузки файлов тикетов по умолчанию. |

## Раздел тикетов (`tickets3.section`)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `tickets3.section_content_default` | textarea | `` | Контент новой секции тикетов. |
| `tickets3.section_id_as_alias` | boolean | `0` | Псевдоним нового раздела: его id, а не сгенерированное имя. |

## Тикет (`tickets3.ticket`)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `tickets3.editor_config.ticket` | textarea | `{onTab: {keepDefault:false, replaceWith:"    "},         mar...` | JSON-массив для встроенного редактора: `markupSet` (`openWith`/`closeWith`, `multiline`, `blockWith`, `replaceWith` с промптами `[![label:!:default]!]`, `key`, `dropMenu`), а также `onTab`. Значения частей кнопки могут быть функциями (только во встроенном редакторе). |
| `tickets3.default_template` | шаблон | `` | Шаблон по умолчанию для новых тикетов. Используется в админке и при создании тикета на фронтенде. |
| `tickets3.private_ticket_page` | number | `0` | ID ресурса MODX, на который отправлять пользователя без прав на просмотр приватного тикета. |
| `tickets3.gallery3x_sync` | boolean | `0` | Если включено и установлен Gallery3x, файлы тикетов и комментариев появляются в галерее тикета. Картинки пишутся в gallery3x_files, остальные файлы в gallery3x_attachments. Удаление файла в форме выключает запись Gallery3x. |
| `tickets3.unpublished_ticket_page` | number | `0` | ID ресурса MODX, который показывается при запросе неопубликованного тикета. |
| `tickets3.ticket_max_cut` | number | `1000` | Сколько символов без тегов можно сохранить без тега cut. |
| `tickets3.count_guests` | boolean | `0` | Учитывать просмотры страниц всеми посетителями сайта, а не только авторизованными. Счётчик просмотров при таком подходе легко накрутить. |
| `tickets3.auto_introtext` | boolean | `1` | Если включено, пустая аннотация заполняется из контента тикета: текст до `<cut/>` или весь контент. |
| `tickets3.autocut_text_length` | number | `0` | Работает вместе с `tickets3.auto_introtext`. Если в тексте нет тега `<cut/>`, пустая аннотация заполняется первыми N символами текста, а тикет с фронта длиннее `tickets3.ticket_max_cut` сохраняется без требования cut. `0` оставляет тег cut обязательным. |
| `tickets3.max_files_upload` | number | `0` | Сколько файлов пользователь может прикрепить к тикету. `0` значит без ограничений. |
| `tickets3.disable_jevix_default` | boolean | `0` | Включает или отключает параметр «Отключить Jevix» по умолчанию у новых тикетов. |
| `tickets3.process_tags_default` | boolean | `0` | Включает или отключает параметр «Выполнять теги MODX» по умолчанию у новых тикетов. |
| `tickets3.ticket_show_in_tree_default` | boolean | `0` | Все создаваемые тикеты видны в дереве ресурсов. |
| `tickets3.ticket_isfolder_force` | boolean | `0` | Обязательное указание параметра «isfolder» у тикетов. |
| `tickets3.ticket_hidemenu_force` | boolean | `0` | Обязательное указание параметра «hidemenu» у тикетов. |
| `tickets3.ticket_id_as_alias` | boolean | `0` | Создаётся вручную. Если ключ существует, новый тикет получает старый шаблон адреса: `%id` или `%alias`, затем `/` при включённом `tickets3.ticket_isfolder_force`, иначе `%ext`. |

### Формат `editor_config.*`

Обе настройки редактора принимают объект с `markupSet` (кнопки) и `onTab`. Это формат встроенного Tickets3Editor (не markItUp).

Пример с выпадающим меню и функцией:

```js
{
  onTab: {keepDefault: false, replaceWith: "    "},
  markupSet: [
    {name: "Bold", className: "btn-bold", key: "B", openWith: "<b>", closeWith: "</b>"},
    {name: "Link", className: "btn-link", openWith: "<a href=\"[![Link:!:http://]!]\">", closeWith: "</a>"},
    {name: "Colors", className: "btn-colors", dropMenu: [
      {name: "Red", openWith: "<span style=\"color:red\">", closeWith: "</span>"},
      {name: "Blue", openWith: "<span style=\"color:blue\">", closeWith: "</span>"}
    ]},
    {name: "Date", className: "btn-date", replaceWith: function(markItUp) {
      return new Date().toLocaleDateString();
    }}
  ]
}
```

Что поддерживается:

- `openWith` / `closeWith` / `replaceWith` — строки для обёртки или замены выделения.
- `multiline`, `openBlockWith`, `closeBlockWith` — блочное применение.
- `[![label:!:default]!]` — запрос значения у пользователя (встроенное окно, не `window.prompt()`).
- `key` — горячая клавиша.
- `dropMenu` — выпадающий список пунктов с теми же правилами `openWith/closeWith/replaceWith`.
- function-значение для части кнопки (например, `openWith` или `replaceWith`) — выполняется в браузере, результат приводится к строке.

`dropMenu` и function-значения работают только во встроенном редакторе Tickets3.

## Комментарий (`tickets3.comment`)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `tickets3.editor_config.comment` | textarea | `{onTab: {keepDefault:false, replaceWith:"    "},         mar...` | JSON-массив для встроенного редактора: `markupSet` (`openWith`/`closeWith`, `multiline`, `blockWith`, `replaceWith` с промптами `[![label:!:default]!]`, `key`, `dropMenu`), а также `onTab`. Значения частей кнопки могут быть функциями (только во встроенном редакторе). |
| `tickets3.snippet_prepare_comment` | text | `` | Сниппет, который обрабатывает комментарий. Перекрывает обработку по умолчанию и вызывается в классе `Tickets3`, поэтому ему доступны методы и переменные этого класса. |
| `tickets3.comment_edit_time` | number | `600` | Время в секундах, в течение которого можно редактировать свой комментарий. |
| `tickets3.comment_poll_interval` | number | `0` | Интервал в секундах, с которым страница запрашивает новые комментарии для авторизованного посетителя. `0` выключает опрос. Свойство `pollInterval` сниппета `TicketComments` перекрывает это значение. |
| `tickets3.antispam_guest_honeypot` | boolean | `0` | Добавляет скрытое поле в гостевую форму комментария. Заполненное поле отбрасывает комментарий без сохранения. |
| `tickets3.antispam_guest_limit` | number | `0` | Сколько гостевых комментариев может сохранить один IP или одна сессия за окно. `0` выключает лимит. |
| `tickets3.antispam_guest_window` | number | `600` | Окно лимита в секундах. |
| `tickets3.clear_cache_on_comment_save` | boolean | `0` | Очистка кэша тикета при создании, редактировании и удалении комментариев. Нужна, если `TicketComments` вызывается кэшированным. |

## Почтовые уведомления (`tickets3.mail`)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `tickets3.mail_from` | text | `` | Адрес отправителя уведомлений. Если не заполнен, берётся настройка `emailsender`. |
| `tickets3.mail_from_name` | text | `` | Имя отправителя уведомлений. Если не заполнено, берётся настройка `site_name`. |
| `tickets3.mail_queue` | boolean | `0` | Использовать очередь сообщений вместо отправки писем сразу. При включении добавьте в cron файл `core/components/tickets3/cron/mail_queue.php`. |
| `tickets3.mail_bcc` | text | `1` | Список id администраторов через запятую: получают сообщения о новых тикетах и комментариях. |
| `tickets3.mail_bcc_level` | number | `2` | Уровни уведомлений администраторов: `0` отключено, `1` только новые тикеты, `2` тикеты и комментарии. Рекомендуемый уровень: `2`. |

## Рейтинг автора (`tickets3.rating`) {#rating}

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `tickets3.rating_ticket_default` | number | `10` | Баллы автору за новый тикет. |
| `tickets3.rating_comment_default` | number | `1` | Баллы за новый комментарий. |
| `tickets3.rating_view_default` | number | `0.1` | Баллы за просмотр тикета. |
| `tickets3.rating_vote_ticket_default` | number | `1` | Баллы автору, когда тикету ставят голос. |
| `tickets3.rating_vote_comment_default` | number | `0.2` | Баллы автору, когда комментарию ставят голос. |
| `tickets3.rating_star_ticket_default` | number | `3` | Баллы автору, когда тикет добавляют в избранное. |
| `tickets3.rating_star_comment_default` | number | `0.6` | Баллы автору, когда комментарий добавляют в избранное. |
