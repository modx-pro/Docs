---
title: TicketComments
description: Ветка комментариев и форма добавления
---

# TicketComments

Выводит ветку комментариев и форму добавления. Работает с тикетами и с любым ресурсом MODX.

**Вызывайте некэшированным:** `[[!TicketComments]]`.

На странице можно разместить несколько веток: задайте разные `&thread=`. Сниппет оборачивает каждую в `<div class="comments-thread" id="...">`. Панель `.comments-tpanel` опирается на классы, а не на id.

Если вызываете `TicketComments` на одной странице дважды, второй вызов должен отличаться хотя бы одним параметром (например, другим `&thread=` или `&instance=`), иначе MODX может вернуть результат первого вызова.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **&thread** | `resource-[[*id]]` | Имя ветки комментариев |
| **&threadUrl** | | Абсолютный URL для перехода к комментарию из админки. Используется при комментировании объектов, не являющихся ресурсами |
| **&fields** | | Дополнительные поля формы: JSON-массив объектов. Поддерживаемые типы: `text`, `textarea`, `number`, `rating`, `checkbox`. Для поля можно задать `name`, `label`, `type`, `required`, `min`, `max`. Значения сохраняются в `properties` комментария |
| **&tree** | `1` | `1` дерево ответов, `0` плоский список с пагинацией `limit`/`offset` |
| **&depth** | `0` | Максимальная глубина вложенности (`0` без ограничения при `tree=1`) |
| **&maxComments** | `0` | Верхняя граница для древовидного режима: показать последние N комментариев (недостающие предки подгружаются для сохранения вложенности). `0` без ограничения |
| **&sortby** | `TicketComment.id` | Поле сортировки |
| **&sortdir** | `ASC` | `ASC` или `DESC` |
| **&limit** | `0` | Лимит комментариев. `0` все |
| **&offset** | `0` | Смещение выборки |
| **&where** | | Дополнительные условия в JSON |
| **&fastMode** | `1` (принудительно) | Только значения из БД, без необработанных тегов MODX |
| **&outputSeparator** | перенос строки | Разделитель между комментариями |
| **&instance** | | Суффикс для ID нескольких веток на одной странице. Пустое значение назначает суффиксы `-2`, `-3` автоматически |
| **&toPlaceholder** | | Имя плейсхолдера вместо вывода |
| **&separatePlaceholder** | `0` | `1`: форма в `{toPlaceholder}_form`, список в `{toPlaceholder}_thread` |
| **&formBefore** | `0` | Форма перед списком комментариев |
| **&pollInterval** | из `tickets3.comment_poll_interval` | Интервал опроса новых комментариев в секундах для авторизованного пользователя. `0` выключает опрос |
| **&showLog** | `0` | Лог pdoFetch для сессии `mgr` |
| **&showUnpublished** | `0` | Показывать неопубликованные комментарии |
| **&allowGuest** | `0` | Комментарии без авторизации |
| **&allowGuestEdit** | `1` | Гостям редактировать свои комментарии |
| **&allowGuestEmails** | `0` | Письма гостям об ответах |
| **&requiredFields** | `name,email` | Обязательные поля формы гостя |
| **&autoPublish** | `1` | Публиковать комментарии авторизованных без премодерации |
| **&autoPublishGuest** | `1` | Публиковать комментарии гостей без премодерации |
| **&enableCaptcha** | `1` | Капча для гостей |
| **&minCaptcha** | `1` | Минимум в арифметической капче |
| **&maxCaptcha** | `10` | Максимум в арифметической капче |
| **&allowFiles** | `0` | Загрузка файлов в комментарий |
| **&source** | `0` | ID источника медиа, иначе `tickets3.source_default` |
| **&gravatarIcon** | `mm` | Заглушка Gravatar |
| **&gravatarSize** | `24` | Размер аватара |
| **&gravatarUrl** | `https://www.gravatar.com/avatar/` | URL Gravatar |
| **&tplComments** | `tpl.Tickets3.comment.wrapper` | Обёртка ветки. Плейсхолдер `[[+total]]` берёт счётчик из `TicketThread` |
| **&tplCommentForm** | `tpl.Tickets3.comment.form` | Форма для авторизованных |
| **&tplCommentFormGuest** | `tpl.Tickets3.comment.form.guest` | Форма для гостей |
| **&tplCommentAuth** | `tpl.Tickets3.comment.one.auth` | Один комментарий (авторизованный) |
| **&tplCommentGuest** | `tpl.Tickets3.comment.one.guest` | Один комментарий (гость) |
| **&tplCommentDeleted** | `tpl.Tickets3.comment.one.deleted` | Удалённый комментарий |
| **&tplLoginToComment** | `tpl.Tickets3.comment.login` | Требование войти |
| **&tplCommentEmailOwner** | `tpl.Tickets3.comment.email.owner` | Письмо автору тикета |
| **&tplCommentEmailReply** | `tpl.Tickets3.comment.email.reply` | Письмо автору ответа |
| **&tplCommentEmailSubscription** | `tpl.Tickets3.comment.email.subscription` | Письмо подписчику темы |
| **&tplCommentEmailBcc** | `tpl.Tickets3.comment.email.bcc` | BCC администраторам |
| **&tplCommentEmailUnpublished** | `tpl.Tickets3.comment.email.unpublished` | Письмо о неопубликованном комментарии |
| **&tplFiles** | `tpl.Tickets3.comment.form.files` | Блок загрузчика файлов |
| **&tplFile** | `tpl.Tickets3.form.file` | Строка файла |
| **&tplImage** | `tpl.Tickets3.form.image` | Строка изображения |
| **&validate** | | Правила FormIt для поля `text`. См. [TicketFormit](/components/tickets3/ticketformit) |
| **&customValidators** | | Сниппеты-валидаторы. Tickets3 этот ключ не читает и отдаёт весь config в FormIt |

## Примеры

### Стандартный вызов

::: code-group

```fenom
{'!TicketComments' | snippet}
```

```modx
[[!TicketComments]]
```

:::

### Гости и премодерация

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'allowGuest' => 1,
  'autoPublishGuest' => 0,
]}
```

```modx
[[!TicketComments? &allowGuest=`1` &autoPublishGuest=`0`]]
```

:::

### Плоский список

`` &tree=`0` `` отключает дерево ответов, вложенность в DOM не строится. Пагинация — `&limit` и `&offset`.

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'tree' => 0,
  'limit' => 20,
  'offset' => 0,
]}
```

```modx
[[!TicketComments? &tree=`0` &limit=`20` &offset=`0`]]
```

:::

### С загрузкой файлов и без гостей

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'allowFiles' => 1,
  'allowGuest' => 0,
  'autoPublish' => 1,
]}
```

```modx
[[!TicketComments?
  &allowFiles=`1`
  &allowGuest=`0`
  &autoPublish=`1`
]]
```

:::

### Вторая ветка на странице

Каждую ветку оборачивают в `<div class="comments-thread" id="...">` и задают свой `&thread=`.

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'thread' => 'sidebar-' ~ $_modx->resource.id,
]}
```

```modx
[[!TicketComments? &thread=`sidebar-[[*id]]`]]
```

:::

### Комментарии к обычному ресурсу

`TicketComments` работает с любым `modDocument`. Задайте имя ветки и URL:

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'thread' => 'news-' ~ $_modx->resource.id,
  'threadUrl' => $_modx->makeUrl($_modx->resource.id, '', '', 'full'),
]}
```

```modx
[[!TicketComments?
  &thread=`news-[[*id]]`
  &threadUrl=`[[++site_url]][[*uri]]`
]]
```

:::

### Дополнительные поля формы

Параметр `&fields` добавляет в форму комментария произвольные поля (например, оценку и плюсы/минусы отзыва). Поля описываются JSON-массивом. Значения проверяются на сервере и сохраняются в `properties` комментария.

Поддерживаемые ключи объекта поля:

| Ключ | Обязательно | Описание |
| --- | --- | --- |
| `name` | да | Имя поля. В HTML и сохранении используется безопасный вариант имени (латиница, цифры, `_`, `-`) |
| `label` | нет | Подпись над полем |
| `type` | нет | `text` (по умолчанию), `textarea`, `number`, `rating`, `checkbox` |
| `required` | нет | Обязательное поле |
| `min` | нет | Минимум для `number`/`rating` |
| `max` | нет | Максимум для `number`/`rating` |

Пример: отзыв с оценкой, плюсом, минусом и текстом:

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'fields' => '[
    {"name":"rating","label":"Оценка","type":"rating","required":true,"min":1,"max":5},
    {"name":"advantage","label":"Плюсы","type":"text"},
    {"name":"disadvantage","label":"Минусы","type":"text"},
    {"name":"comment","label":"Комментарий","type":"textarea"}
  ]'
]}
```

```modx
[[!TicketComments?
  &fields=`[
    {"name":"rating","label":"Оценка","type":"rating","required":true,"min":1,"max":5},
    {"name":"advantage","label":"Плюсы","type":"text"},
    {"name":"disadvantage","label":"Минусы","type":"text"},
    {"name":"comment","label":"Комментарий","type":"textarea"}
  ]`
]]
```

:::

#### Где выводятся поля формы

В чанках формы (`tpl.Tickets3.comment.form`, `tpl.Tickets3.comment.form.guest`) за вывод отвечает плейсхолдер `{$fields}`. В стандартных чанках он уже есть. Если используете свой чанк формы, добавьте его:

```fenom
<div class="comment-form__extra-fields">
    {$fields}
</div>
```

#### Как вывести значения в комментарии

Значения доступны в чанках комментария (`tpl.Tickets3.comment.one.auth`, `tpl.Tickets3.comment.one.guest`) как свойства `properties`.

```fenom
{if $properties.rating?}
    <div class="comment__rating">Оценка: {$properties.rating} / 5</div>
{/if}
{if $properties.advantage?}
    <div class="comment__advantage"><strong>Плюсы:</strong> {$properties.advantage}</div>
{/if}
{if $properties.disadvantage?}
    <div class="comment__disadvantage"><strong>Минусы:</strong> {$properties.disadvantage}</div>
{/if}
{if $properties.comment?}
    <div class="comment__extra-text">{$properties.comment}</div>
{/if}
```

Для необязательных полей проверяйте наличие значения через `{if $properties.name?}`. Старые комментарии без этих полей продолжат отображаться как раньше.
