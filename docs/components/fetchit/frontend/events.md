---
title: События
description: "События FetchIt: где их слушать, что лежит в event.detail, что даёт отмена и в каком порядке они приходят"
---

# События

С версии 4.1.0 форма отправляет события сама, и они всплывают вверх по странице. В FetchIt 4.0 события приходили только на `document`.

Слушать событие можно в трёх местах:

- на самой форме, если нужна только она;
- на элементе вокруг формы, например на модальном окне;
- на `document`, если нужны все формы страницы.

```js
// Одна форма, которая уже есть на странице
document.querySelector('#callback').addEventListener('fetchit:success', (e) => {
  console.log(e.detail.response.message)
})

// Все формы страницы, в том числе те, что появятся позже
document.addEventListener('fetchit:success', (e) => {
  console.log(e.detail.form.id, e.detail.response.message)
})
```

В Alpine и Vue обработчик можно написать прямо в разметке:

```html
<form @fetchit:success="open = false">
```

::: tip Берите форму из `event.detail.form`
Ответ может прийти, когда формы на странице уже нет. Например, посетитель закрыл модальное окно, и его разметка удалилась. События такой формы тоже доходят до `document`, но в `event.target` тогда лежит `document`, а не форма. В `event.detail.form` форма есть всегда.
:::

::: warning Обработчик на `document` не срабатывает
Проверьте, не вызывает ли другой код `stopPropagation()` на форме или на элементе вокруг неё. Этот вызов останавливает событие, и до `document` оно не доходит.
:::

## Что лежит в `event.detail`

| Поле | Что в нём | В каких событиях есть |
| --- | --- | --- |
| `form` | форма | во всех |
| `fetchit` | [экземпляр FetchIt](/components/fetchit/frontend/instance) этой формы | во всех |
| `formData` | данные, которые отправляются | во всех, кроме `fetchit:reset` |
| `response` | ответ сервера | `fetchit:after`, `fetchit:success`, `fetchit:error`. В `fetchit:error` здесь `null`, если ответа FetchIt нет |
| `error` | причина сбоя | `fetchit:retry` и `fetchit:error`, если ответа FetchIt нет |
| `redirect` | адрес, на который перейдёт страница | `fetchit:success`, если ответ ведёт на другую страницу |
| `attempt` | номер повтора, считая с 1 | `fetchit:retry` |
| `loaded` | сколько байт уже отправлено | `fetchit:progress` |
| `total` | сколько байт нужно отправить | `fetchit:progress` |

Типы `detail` для TypeScript: [`fetchit.d.ts`](/components/fetchit/frontend/typescript). Примеры в разделах [форм](/components/fetchit/examples/form/), [уведомлений](/components/fetchit/examples/notifications/), [модальных окон](/components/fetchit/examples/modals/), [валидации](/components/fetchit/examples/validation/).

## Все события

| Событие | Когда | Отмена (`event.preventDefault()`) |
| --- | --- | --- |
| `fetchit:before` | перед отправкой, в `formData` можно дописать поля | форма не отправляется |
| `fetchit:after` | пришёл ответ FetchIt | ответ не обрабатывается: ни ошибок полей, ни сообщения, ни `fetchit:success` и `fetchit:error`, ни очистки |
| `fetchit:success` | форма принята, сообщение формы и уведомление уже показаны | поля не очищаются, перехода нет |
| `fetchit:error` | форма отклонена или не отправилась | ошибки полей и сообщение формы не выводятся |
| `fetchit:retry` | с версии 4.1.0: перед [повтором отправки](/components/fetchit/snippets/fetchit#taymaut-i-povtory) | повтор не отправляется, посетитель видит ошибку |
| `fetchit:progress` | с версии 4.1.0: отправлена часть формы с файлами | нельзя |
| `fetchit:reset` | форму сбрасывают: кнопкой, `form.reset()` или после успеха; значения полей ещё прежние | нельзя |

## Порядок событий

После нажатия кнопки отправки происходит следующее:

1. Вызывается хук `Message.before`.
2. Приходит `fetchit:before`. Здесь отправку ещё можно отменить.
3. FetchIt сверяет размер данных с пределами сервера. Если данных слишком много, запроса не будет.
4. Форма отправляется на сервер. Пока загружаются файлы, приходит `fetchit:progress`. Перед каждым повтором приходит `fetchit:retry`.
5. Сервер ответил. Вызывается хук `Message.after`, затем приходит `fetchit:after`.
6. Дальше всё зависит от ответа.

   При ошибке:

   1. Вызывается хук `Message.error`.
   2. Приходит `fetchit:error`.
   3. FetchIt показывает ошибки полей и сообщение формы.

   При успехе:

   1. FetchIt показывает сообщение формы.
   2. Вызывается хук `Message.success`.
   3. Приходит `fetchit:success`.
   4. Сбрасывается виджет reCAPTCHA, если сайт добавил его сам.
   5. Поля очищаются, если включён параметр `clearFieldsOnSuccess`. При этом приходит `fetchit:reset`.
   6. Открывается другая страница, если на неё ведёт ответ.

Если данных слишком много или сервер так и не ответил, пятого шага нет. Вызывается `Message.error`, приходит `fetchit:error`, и форма показывает сообщение о сбое.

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

Если отменить событие, поля останутся заполненными, а посетитель останется на странице.

Успешный ответ может вести на другую страницу. FetchIt [открывает её после события](/components/fetchit/snippets/fetchit#perehod-posle-otpravki), а адрес лежит в `detail.redirect`. В `response` этого адреса нет.

## fetchit:error

Ошибка валидации, отказ [защиты](/components/fetchit/protection), ошибка логики сниппета — или запрос, который не дошёл. В `response.data` лежит карта «поле → сообщение».

```js
document.addEventListener('fetchit:error', (e) => {
  const { response, error } = e.detail

  if (response === null) {
    // Ответа FetchIt нет, причина лежит в error
    console.error(error)
    return
  }

  console.warn(response.data)
})
```

Ответа FetchIt нет в таких случаях:

- прервалась связь;
- вышло время из параметра `&timeout`;
- вместо FetchIt ответил кто-то другой, например PHP вернул страницу с ошибкой;
- капча в браузере не дала ответа;
- данные [больше пределов сервера](/components/fetchit/examples/scenarios/files#ogranicheniya-servera), и форма не отправлялась.

Две причины можно узнать по `error.name`:

| `error.name` | Что случилось |
| --- | --- |
| `TimeoutError` | вышло время ожидания |
| `TooLargeError` | данные слишком большие |

## fetchit:retry

С версии 4.1.0. Событие приходит, когда попытка не удалась и после паузы форма отправится ещё раз. Номер повтора лежит в `attempt`, причина неудачи в `error`.

```js
document.addEventListener('fetchit:retry', (e) => {
  const { form, attempt } = e.detail
  form.querySelector('[data-status]').textContent = `Нет связи, повтор ${attempt}…`
})
```

Если отменить событие, повторов больше не будет. Посетитель увидит ошибку последней попытки.

## fetchit:progress

С версии 4.1.0. Событие приходит, пока отправляется форма, в которой есть хотя бы один файл. Форма без файлов его не даёт.

По двум полям можно посчитать процент. В `loaded` лежит число отправленных байт, в `total` общее число. Считается вся форма вместе с остальными полями.

```js
document.addEventListener('fetchit:progress', (e) => {
  const { form, loaded, total } = e.detail
  form.querySelector('[data-status]').textContent = `Загружено ${Math.floor(loaded / total * 100)}%`
})
```

- Для небольшой формы событие может прийти один раз.
- Когда `loaded` сравнялся с `total`, форма отправлена, но ответа ещё нет.
- При повторе форма отправляется с начала, и `loaded` возвращается назад.
- То же происходит, когда сервер просит новый токен или более сложный proof-of-work. События `fetchit:retry` в этом случае нет.

Формы с файлами FetchIt отправляет через `XMLHttpRequest`, потому что `fetch()` не сообщает о ходе загрузки.

Готовые полосы загрузки и кнопка с процентом есть в сценарии [Загрузка файлов](/components/fetchit/examples/scenarios/files#hod-zagruzki).

## fetchit:reset

Сброс формы: кнопка reset, `form.reset()` или очистка после успеха. Значения полей в этот момент ещё прежние, так что их можно прочитать. Скрыть свой UI поверх стандартной очистки — тоже здесь.
