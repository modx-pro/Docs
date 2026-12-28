---
title: subscribeAuthor
description: Форма подписки на автора
---

# subscribeAuthor

Выводит форму подписки на автора. Подписка доступна только для авторизованных пользователей.

## Подписки на секцию и автора

- На **секцию**: чекбокс в `tpl.Tickets3.comment.wrapper`, AJAX `section/subscribe`
- На **автора**: сниппет `subscribeAuthor`, AJAX `author/subscribe`

Оба действия требуют авторизации на фронтенде.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **&createdby** | `0` | Обязательный ID автора (пользователя) для подписки |
| **&tpl** | `tpl.Tickets3.author.subscribe` | Чанк формы, допустимы `@INLINE` и `@FILE` |
| **&Tickets3Init** | `0` | `1` — подключить скрипты Tickets3 на произвольной странице |
| **&toPlaceholder** | | Сохранить вывод в плейсхолдер вместо печати |

## Примеры

### В чанке списка тикетов

В `tpl.Tickets3.list.row` у строки уже есть плейсхолдер `createdby`:

::: code-group

```fenom
{'!subscribeAuthor' | snippet : ['createdby' => $createdby]}
```

```modx
[[!subscribeAuthor? &createdby=`[[+createdby]]`]]
```

:::

### Карточка автора

На странице, где передан `author.id`, подключите скрипты Tickets3:

::: code-group

```fenom
{'!subscribeAuthor' | snippet : [
  'createdby' => $author.id,
  'Tickets3Init' => 1,
]}
```

```modx
[[!subscribeAuthor? &createdby=`[[+author.id]]` &Tickets3Init=`1`]]
```

:::
