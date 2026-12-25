---
title: Экземпляр класса FetchIt
description: "Методы экземпляра FetchIt: ошибки полей, сообщения формы, блокировка полей, переход на другую страницу и отключение от формы"
---

# Экземпляр класса FetchIt

Доступ: `FetchIt.instances.get(formElement)`. В событиях экземпляр лежит в `e.detail.fetchit`.

Типы методов для TypeScript: [`fetchit.d.ts`](/components/fetchit/frontend/typescript).

Свойства:

| Свойство | Описание |
| --- | --- |
| `form` | `HTMLFormElement` |
| `config` | Конфиг формы из атрибута `data-fetchit-config`: адрес отправки, ID страницы, классы ошибок, параметры отправки и защиты |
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

Помечает поле невалидным:

- ставит на него классы ошибки и `aria-invalid`;
- выводит текст в `[data-error]`;
- с версии 4.1.0 связывает поле с этим текстом через `aria-describedby`.

Сообщение проходит через `sanitizeHTML`. Пустая строка или строка из пробелов игнорируется. Фокус метод не переводит.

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

С версии 4.1.0. Метод открывает страницу, на которую ведёт успешный ответ. FetchIt вызывает его сам после `fetchit:success`.

Подходят адреса `http:` и `https:`. Относительный адрес считается от адреса страницы.

| Что вернул метод | Что это значит |
| --- | --- |
| `true` | страница сменится, до этого форма остаётся заблокированной |
| `false` | посетитель остаётся на странице, форма снова доступна |

Метод можно переопределить. Это нужно, если адрес отдаёт файл на скачивание: страница не сменится, а форма так и останется заблокированной. Верните для такого адреса `false`:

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

Таким же способом адрес можно передать своему роутеру.

## destroy()

С версии 4.1.0. Метод отключает FetchIt от формы:

- убирает форму из `FetchIt.instances` и `FetchIt.forms`;
- снимает обработчики;
- останавливает proof-of-work;
- удаляет виджет капчи.

Когда форму убирают со страницы, скрипт вызывает метод сам. Если вернуть форму на страницу, она получит новый экземпляр.
