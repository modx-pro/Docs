---
title: TicketForm
description: Форма создания и редактирования тикета на фронтенде
---

# TicketForm

Форма создания и редактирования тикета на фронтенде. Только для авторизованных пользователей.

**Вызывайте некэшированным:** `[[!TicketForm]]`.

Редактирование: параметр `&tid=` или `?tid=` в URL. На странице создания `?parent=<id или alias>` предвыбирает секцию в списке. Удаление и восстановление обрабатывает `Tickets3::deleteTicket()`. Редирект задают `&redirectDeleted` и `&redirectUnDeleted`.

На одной странице можно вывести несколько форм: ID уникализируются через `&instance` или автоматически (`-2`, `-3`). Черновики файлов остаются у формы, которая их загрузила.

Если вызываете `TicketForm` на одной странице дважды, второй вызов должен отличаться хотя бы одним параметром (например, `&instance=\`2\``), иначе MODX может вернуть результат первого вызова.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **&allowedFields** | `parent,pagetitle,content` | Поля, которые пользователь может менять, в том числе TV |
| **&requiredFields** | `parent,pagetitle,content` | Обязательные поля |
| **&bypassFields** | | Поля без санитизации при сохранении |
| **&parents** | | ID родителей секций через запятую, `-id` исключает |
| **&depth** | `0` | Глубина обхода дерева секций при выборке списка |
| **&resources** | | ID секций через запятую, `-id` исключает |
| **&context** | | Контексты поиска секций |
| **&sortby** | `pagetitle` | Сортировка списка секций |
| **&sortdir** | `ASC` | Направление сортировки секций |
| **&tid** | | ID тикета для режима редактирования |
| **&redirectUnpublished** | `0` | ID ресурса после сохранения неопубликованного тикета |
| **&redirectTo** | `0` | ID ресурса после публикации нового тикета. `0` и режим правки открывают сам тикет |
| **&exclude** | | ID секций через запятую, которые скрыть из списка. При редактировании текущая секция в списке остаётся |
| **&redirectDeleted** | `0` | Редирект после удаления |
| **&redirectUnDeleted** | `0` | Редирект после восстановления |
| **&allowDelete** | | Разрешить кнопку удаления в форме редактирования |
| **&instance** | | Суффикс для ID нескольких форм на одной странице. Пустое значение назначает суффиксы `-2`, `-3` автоматически |
| **&allowFiles** | `1` | Загрузка файлов к тикету |
| **&source** | `0` | ID источника медиа, иначе `tickets3.source_default` |
| **&tplFormCreate** | `tpl.Tickets3.form.create` | Чанк создания |
| **&tplFormUpdate** | `tpl.Tickets3.form.update` | Чанк редактирования |
| **&tplPreview** | `tpl.Tickets3.form.preview` | Предпросмотр |
| **&tplSectionRow** | `@INLINE <option...>` | Строка `<option>` в списке секций |
| **&tplTicketEmailBcc** | `tpl.Tickets3.ticket.email.bcc` | BCC о новом тикете |
| **&tplTicketEmailSubscription** | `tpl.Tickets3.ticket.email.subscription` | Письмо подписчику секции |
| **&tplFiles** | `tpl.Tickets3.form.files` | Блок файлов |
| **&tplFile** | `tpl.Tickets3.form.file` | Строка файла |
| **&tplImage** | `tpl.Tickets3.form.image` | Строка изображения |
| **&validate** | | Правила FormIt. См. [TicketFormit](/components/tickets3/ticketformit) |
| **&customValidators** | | Имена сниппетов-валидаторов. Tickets3 этот ключ не читает и отдаёт весь config в FormIt |

Список секций в форме фильтруется политикой `section_add_children` на ресурсе. Параметра для смены этой проверки в сниппете нет.

## Примеры

### Создание тикета

::: code-group

```fenom
{'!TicketForm' | snippet}
```

```modx
[[!TicketForm]]
```

:::

### Редактирование по ID

::: code-group

```fenom
{'!TicketForm' | snippet : ['tid' => 15]}
```

```modx
[[!TicketForm? &tid=`15`]]
```

:::

### Только нужные разделы и редирект после публикации

::: code-group

```fenom
{'!TicketForm' | snippet : [
  'parents' => '5,12',
  'depth' => 2,
  'redirectTo' => 0,
  'redirectUnpublished' => 5,
]}
```

```modx
[[!TicketForm?
  &parents=`5,12`
  &depth=`2`
  &redirectTo=`0`
  &redirectUnpublished=`5`
]]
```

:::

`redirectTo=0` после публикации нового тикета открывает сам тикет. Для черновика используйте `redirectUnpublished`.

### Ссылка на редактирование из шаблона тикета

::: code-group

```fenom
<a href="{'ticket-edit-page' | url}?tid={$id}">Редактировать</a>
```

```modx
<a href="[[~123? &tid=`[[*id]]`]]">Редактировать</a>
```

:::

Замените `123` на ID страницы с вызовом `TicketForm`.
