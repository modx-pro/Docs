---
title: Экземпляр класса FetchIt
description: "Методы экземпляра: ошибки полей, сообщения формы, disable/enable, navigate, destroy"
---

# Экземпляр класса FetchIt

Доступ: `FetchIt.instances.get(formElement)`. В событиях экземпляр лежит в `e.detail.fetchit`.

Типы методов для TypeScript: [`fetchit.d.ts`](/components/fetchit/frontend/typescript).

Свойства:

| Свойство | Описание |
| --- | --- |
| `form` | `HTMLFormElement` |
| `config` | Конфиг формы из её атрибута `data-fetchit-config`: `actionUrl`, `pageId`, классы, `clearFieldsOnSuccess`, `timeout`, `retries`, защита |
| `formData` | Данные текущей или последней отправки; `undefined` до первой |
| `fields` | Элементы `input`, `select` и `textarea` формы |
| `elements` | Все элементы формы |

## clearErrors()

Снимает ошибки со всех полей.

```js
document.addEventListener('fetchit:after', (e) => {
  e.detail.fetchit.clearErrors()
})
```

## clearError(name)

Очищает ошибки одного поля. Возвращает `{ fields, errors, customErrors }`.

```js
const { fields, errors, customErrors } = fetchit.clearError('password')
```

## setError(name, message)

Помечает поле невалидным: классы, `aria-invalid`, текст в `[data-error]`, а с версии 4.1.0 и ссылка на него в `aria-describedby`. Фокус метод не переводит. Сообщение проходит через `sanitizeHTML`. Пустая/пробельная строка игнорируется.

```js
document.addEventListener('fetchit:before', (e) => {
  const { formData, fetchit } = e.detail
  if (!formData.get('email')) {
    fetchit.setError('email', 'Укажите email')
    e.preventDefault()
  }
})
```

<!--@include: ../parts/validation.warning.md-->

## setFormMessage(type, message)

Показывает сообщение уровня формы.

- `type`: `'success'` → `[data-success]`, иначе → `[data-validation-error]`
- парный блок скрывается

```js
fetchit.setFormMessage('success', 'Готово')
fetchit.setFormMessage('validation', 'Проверьте поля')
```

## clearFormMessages()

Скрывает и очищает `[data-success]` и `[data-validation-error]`.

## disableFields() / enableFields()

На время запроса скрипт сам вызывает `disable` / `enable`. Можно вызвать вручную. Поля, отключённые в разметке, после отправки остаются отключёнными.

## getFields(name)

Массив полей с `name` или `name[]`.

## getErrors(name)

Элементы `[data-error="name"]` и `[data-error="name[]"]`.

## getCustomErrors(name)

Элементы `[data-custom="name"]` и `[data-custom="name[]"]`.

## navigate(url)

С версии 4.1.0. Переходит на страницу успешного ответа, FetchIt вызывает метод после `fetchit:success`. Принимает только адреса `http:` и `https:`, относительные считает от адреса страницы. Возвращает `true`, если страница сменится, и `false`, если посетитель остаётся на ней.

Пока страница меняется, форма остаётся заблокированной. Если адрес отдаёт файл на скачивание, страница не сменится, и метод нужно переопределить так, чтобы он вернул `false`:

```js
const fetchit = FetchIt.instances.get(form)
const navigate = fetchit.navigate.bind(fetchit)

fetchit.navigate = (url) => {
  if (!url.includes('/download/')) {
    return navigate(url)
  }

  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.src = url
  document.body.append(frame)
  return false
}
```

Так же подключают свой роутер.

## destroy()

С версии 4.1.0. Отключает FetchIt от формы: убирает её из `FetchIt.instances` и `FetchIt.forms`, снимает обработчики, останавливает proof-of-work и удаляет виджет капчи. Для формы, убранной со страницы, скрипт вызывает метод сам. Если вернуть форму на страницу, она получит новый экземпляр.
