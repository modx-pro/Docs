---
title: События
description: "fetchit:before, after, success, error, retry, progress, reset: detail, отмена и порядок"
---

# События

С версии 4.1.0 события отправляются на самой форме и всплывают. Слушать их можно на форме, на элементе вокруг неё или на `document`, если нужны все формы страницы. В FetchIt 4.0 события приходили только на `document`.

```js
// Одна форма, которая уже есть на странице
document.querySelector('#callback').addEventListener('fetchit:success', (e) => {
  console.log(e.detail.response.message)
})
```

В Alpine и Vue обработчик можно повесить прямо в разметке: `<form @fetchit:success="open = false">`.

Форму берите из `event.detail.form`, а не из `event.target`: там может быть другой узел. Если форма загружается позже, слушайте `document`. До него доходят и события формы, которую убрали со страницы раньше, чем пришёл ответ. `stopPropagation()` на форме или элементе вокруг неё событие до `document` не пустит.

В `event.detail` лежат форма (`form`), её данные (`formData`) и экземпляр FetchIt (`fetchit`), а начиная с `fetchit:after` — ещё и ответ сервера (`response`). У `fetchit:reset` только `form` и `fetchit`.

Типы `detail` для TypeScript: [`fetchit.d.ts`](/components/fetchit/frontend/typescript). Примеры в разделах [форм](/components/fetchit/examples/form/), [уведомлений](/components/fetchit/examples/notifications/), [модальных окон](/components/fetchit/examples/modals/), [валидации](/components/fetchit/examples/validation/).

| Событие | Когда | Отмена (`event.preventDefault()`) |
| --- | --- | --- |
| `fetchit:before` | перед отправкой, в `formData` можно дописать поля | форма не отправляется |
| `fetchit:after` | пришёл ответ FetchIt | ответ не обрабатывается: ни ошибок полей, ни сообщения, ни `fetchit:success` и `fetchit:error`, ни очистки |
| `fetchit:success` | форма принята; сообщение формы и уведомление уже показаны. Адрес перехода, если он есть, в `detail.redirect` | поля не очищаются, перехода нет |
| `fetchit:error` | форма отклонена или не отправилась | ошибки полей и сообщение формы не выводятся |
| `fetchit:retry` | перед [повтором отправки](/components/fetchit/snippets/fetchit#taymaut-i-povtory) (с версии 4.1.0) | повтор не отправляется, посетитель видит ошибку |
| `fetchit:progress` | отправлена часть формы с файлами (с версии 4.1.0) | нельзя |
| `fetchit:reset` | форму сбрасывают: кнопкой, `form.reset()` или после успеха; значения полей ещё прежние | нельзя |

Порядок на submit: `Message.before` → `fetchit:before` → проверка размера данных → запрос → `Message.after` → `fetchit:after` → при ошибке `Message.error` + `fetchit:error` + `setError` / `setFormMessage('validation')` → при успехе `setFormMessage('success')` + `Message.success` + `fetchit:success` → `grecaptcha.reset()`, если виджет на странице есть → при `clearFieldsOnSuccess` сброс формы → переход, если ответ ведёт на другую страницу.

Хуки `FetchIt.Message` вызываются перед событием того же момента, поэтому отмена события их не отменяет.

## fetchit:before

Добавить поля или остановить отправку:

```js
document.addEventListener('fetchit:before', (e) => {
  const { formData, fetchit } = e.detail

  formData.set('utm_source', 'landing')

  if ((formData.get('name') || '').length < 3) {
    fetchit.setError('name', 'Слишком короткое имя')
    e.preventDefault()
  }
})
```

## fetchit:after

Любой ответ FetchIt:

```js
document.addEventListener('fetchit:after', (e) => {
  const { response } = e.detail
  console.log(response.success, response.message, response.data)
})
```

`message` и `data` есть всегда, даже если обрабатывающий сниппет их не прислал: пустая строка и пустой объект.

## fetchit:success

Успешная отправка. Удобно закрыть модальное окно или отправить метрику:

```js
document.addEventListener('fetchit:success', (e) => {
  const { form, response } = e.detail
  if (form.id === 'callback') {
    ym(12345678, 'reachGoal', 'form_' + form.id)
  }
})
```

Отмена события оставляет поля заполненными, а посетителя на странице.

В `detail.redirect` лежит адрес, на который FetchIt [перейдёт после события](/components/fetchit/snippets/fetchit#perehod-posle-otpravki). В `response` его нет.

## fetchit:error

Ошибка валидации, отказ [защиты](/components/fetchit/protection), ошибка логики сниппета — или запрос, который не дошёл. В `response.data` лежит карта «поле → сообщение».

```js
document.addEventListener('fetchit:error', (e) => {
  const { response, error } = e.detail

  if (response === null) {
    // Ответа FetchIt нет: сеть, таймаут, чужой ответ, капча без ответа, слишком большие данные
    console.error(error)
    return
  }

  console.warn(response.data)
})
```

Если ответа нет, причину можно узнать по `error.name`:

- `TimeoutError`: вышло время из параметра `&timeout`;
- `TooLargeError`: данные [больше пределов сервера](/components/fetchit/examples/scenarios/files#ogranicheniya-servera), форма не отправлялась.

## fetchit:retry

С версии 4.1.0. Попытка не удалась, после паузы будет следующая. В `detail` ещё лежат `attempt` (номер повтора, с 1) и `error` (почему не удалась попытка).

```js
document.addEventListener('fetchit:retry', (e) => {
  const { form, attempt } = e.detail
  form.querySelector('[data-status]').textContent = `Нет связи, повтор ${attempt}…`
})
```

Отмена события прекращает повторы, и посетитель видит ошибку последней попытки.

## fetchit:progress

С версии 4.1.0. Приходит, пока отправляется форма, в которой есть хотя бы один файл. Форма без файлов этого события не даёт. В `detail` ещё лежат `loaded` и `total`: сколько байт отправлено и сколько всего, вместе с остальными полями.

```js
document.addEventListener('fetchit:progress', (e) => {
  const { form, loaded, total } = e.detail
  form.querySelector('[data-status]').textContent = `Загружено ${Math.floor(loaded / total * 100)}%`
})
```

- Для небольшой формы событие может прийти один раз.
- Когда `loaded` дошёл до `total`, форма отправлена, но ответа ещё нет.
- `loaded` вернётся назад, если форма уходит заново: при повторе или когда сервер попросил новый токен либо больше proof-of-work. Во втором случае `fetchit:retry` не приходит.

`fetch()` не сообщает о ходе загрузки, поэтому формы с файлами FetchIt отправляет через `XMLHttpRequest`. Готовые полосы загрузки, процент на кнопке и сброс после ответа: [Загрузка файлов](/components/fetchit/examples/scenarios/files#hod-zagruzki).

## fetchit:reset

Сброс формы: кнопка reset, `form.reset()` или очистка после успеха. Значения полей в этот момент ещё прежние, так что их можно прочитать. Скрыть свой UI поверх стандартной очистки — тоже здесь.
