---
title: Загрузка файлов
description: "Форма FetchIt с файлами: проверка размера и типа до отправки, полоса загрузки, вложения в письме FormIt"
---

# Загрузка файлов

FetchIt отправляет форму через `FormData`, поэтому файлы уходят вместе с остальными полями без дополнительного кода. С версии 4.1.0 скрипт сам не даёт отправить файлы [больше пределов PHP](#ogranicheniya-servera). Остаётся проверить то, о чём он не знает: тип файлов, их число и ваш собственный предел размера.

## Разметка

::: code-group

```modx
<form action="[[~[[*id]]]]" method="post" enctype="multipart/form-data">
  <label> Имя
    <input type="text" name="name" value="[[+fi.name]]">
  </label>
  <span data-error="name">[[+fi.error.name]]</span>
  <label> Резюме или портфолио
    <input type="file" name="files[]" multiple
      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      data-max-files="3" data-max-size="5">
    <small>До трёх файлов, каждый до 5 МБ: PDF, Word, JPG или PNG</small>
  </label>
  <span data-error="files">[[+fi.error.files]]</span>
  <div role="alert" data-success style="display: none;"></div>
  <div role="alert" data-validation-error style="display: none;"></div>
  <button type="submit">Отправить</button>
</form>
```

```fenom
<form action="{$_modx->resource.id | url}" method="post" enctype="multipart/form-data">
  <label> Имя
    <input type="text" name="name" value="{$_modx->getPlaceholder('fi.name')}">
  </label>
  <span data-error="name">{$_modx->getPlaceholder('fi.error.name')}</span>
  <label> Резюме или портфолио
    <input type="file" name="files[]" multiple
      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      data-max-files="3" data-max-size="5">
    <small>До трёх файлов, каждый до 5 МБ: PDF, Word, JPG или PNG</small>
  </label>
  <span data-error="files">{$_modx->getPlaceholder('fi.error.files')}</span>
  <div role="alert" data-success style="display: none;"></div>
  <div role="alert" data-validation-error style="display: none;"></div>
  <button type="submit">Отправить</button>
</form>
```

:::

- `enctype="multipart/form-data"` нужен для отправки без JavaScript. FetchIt он не нужен, но и не мешает.
- `name="files[]"` с `multiple` — несколько файлов в одном поле. Ошибку для него FetchIt ищет и в `[data-error="files"]`, и в `[data-error="files[]"]`.
- `accept` только фильтрует окно выбора файлов: посетитель может переключить фильтр на «Все файлы».

## Проверка до отправки

Ограничения берутся из атрибутов поля, так что скрипт подходит для любой формы:

```js
const extension = (name) => {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot).toLowerCase()
}

document.addEventListener('fetchit:before', (e) => {
  const { form, fetchit } = e.detail

  for (const input of form.querySelectorAll('input[type="file"]')) {
    const files = [...input.files]
    const maxFiles = Number(input.dataset.maxFiles) || Infinity
    const maxSize = (Number(input.dataset.maxSize) || Infinity) * 1024 * 1024
    const allowed = input.accept ? input.accept.split(',').map((type) => type.trim()) : []

    const tooBig = files.find((file) => file.size > maxSize)
    const wrongType = allowed.length && files.find((file) => !allowed.includes(extension(file.name)))

    let error = ''
    if (files.length > maxFiles) {
      error = `Можно приложить не больше ${maxFiles} файлов`
    } else if (tooBig) {
      error = `Файл больше ${input.dataset.maxSize} МБ: ${tooBig.name}`
    } else if (wrongType) {
      error = `Этот тип файла не подходит: ${wrongType.name}`
    }

    if (error) {
      fetchit.setError(input.name.replace(/\[\]$/, ''), error)
      e.preventDefault()
    }
  }
})
```

Проверка типа сравнивает расширения из `accept`. Если в `accept` указаны MIME-типы вроде `image/*`, сравнивайте `file.type`.

## Ход загрузки

С версии 4.1.0, пока отправляется форма с файлами, приходит событие [`fetchit:progress`](/components/fetchit/frontend/events#fetchitprogress). Добавьте в форму полосу:

```html
<progress data-upload value="0" aria-label="Загрузка" hidden></progress>
```

```js
document.addEventListener('fetchit:before', ({ detail: { form } }) => {
  form.querySelector('[data-upload]')?.setAttribute('hidden', '')
})

document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const bar = form.querySelector('[data-upload]')
  if (bar) {
    bar.hidden = false
    bar.max = total
    bar.value = loaded
  }
})
```

```css
form:not([data-fetchit-state="sending"]) [data-upload] {
  display: none;
}
```

Полосу прячет стиль по [`data-fetchit-state`](/components/fetchit/selectors#data-fetchit-state-i-aria-busy), поэтому с параметром `&formState=0` она не появится. Когда полоса заполнилась, форма отправлена, но сервер ещё готовит ответ.

Если у вызова задан [`&timeout`](/components/fetchit/snippets/fetchit#taymaut-i-povtory), загрузка в него тоже входит: ставьте его с запасом.

## Письмо с вложениями

Хук `email` FormIt сам прикладывает загруженные файлы к письму — за это отвечает параметр `&attachFilesToEmail`, по умолчанию он включён:

::: code-group

```modx
[[!FetchIt?
  &form=`resume.tpl`
  &hooks=`email`
  &emailTpl=`resumeEmail.tpl`
  &emailTo=`hr@example.com`
  &emailSubject=`Резюме с сайта`
  &validate=`name:required`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'resume.tpl',
  'hooks' => 'email',
  'emailTpl' => 'resumeEmail.tpl',
  'emailTo' => 'hr@example.com',
  'emailSubject' => 'Резюме с сайта',
  'validate' => 'name:required',
]}
```

:::

В [своём сниппете](/components/fetchit/snippets/custom) файлы лежат в `$_FILES`.

## Ограничения сервера

Размер ограничивают настройки PHP:

- `upload_max_filesize`: наибольший размер одного файла;
- `post_max_size`: наибольший размер всей формы вместе с файлами, должен быть больше суммы файлов;
- `max_file_uploads`: сколько файлов можно загрузить за раз.

С версии 4.1.0 первые два предела FetchIt проверяет до отправки, сразу после `fetchit:before`: каждый файл сравнивает с `upload_max_filesize`, а все данные формы с `post_max_size`. Если что-то больше, форма не отправляется, и посетитель сразу видит сообщение `fetchit_err_too_large` из лексикона. Число файлов FetchIt не проверяет.

- Пределы берутся со страницы с формой, поэтому в PHP они должны быть одинаковыми для страницы и для `action.php`. После их смены очистите кеш страниц.
- Если форма больше `post_max_size` всё же дошла до сервера, PHP отбросит её целиком. FetchIt ответит тем же сообщением с кодом 413, на языке контекста `web`.
- У веб-сервера бывает свой предел, например `client_max_body_size` в nginx. FetchIt о нём не знает, и посетитель увидит общую ошибку. Держите его не ниже `post_max_size`.
- На боевом сайте выключите `display_errors`: предупреждение PHP о слишком большой форме испортит ответ, и посетитель тоже увидит общую ошибку.

Держите лимиты в `data-max-size` и `data-max-files` не выше серверных: тогда посетитель увидит точное сообщение у поля, а не общее.
