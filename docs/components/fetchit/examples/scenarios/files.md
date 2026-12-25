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

С версии 4.1.0, пока отправляется форма с файлами, приходит событие [`fetchit:progress`](/components/fetchit/frontend/events#fetchitprogress). В `loaded` лежит число отправленных байт, в `total` общее число.

- Считается вся форма: файлы, остальные поля и служебные данные запроса.
- Для маленькой формы событие может прийти один раз, сразу со 100%.
- Форма, в которой не выбран ни один файл, этого события не даёт, и полоса в ней не появится.
- 100% значит, что форма отправлена. Сервер ещё готовит ответ.
- При [повторе отправки](/components/fetchit/snippets/fetchit#taymaut-i-povtory) отсчёт начинается заново.

Ниже пять готовых вариантов, выберите один. Если не сказано иначе, вставьте разметку в форму перед кнопкой отправки. Скрипт и стили подключаются один раз и работают для всех форм страницы.

Индикатор исчезает, когда приходит ответ или когда форму сбрасывают. Выводить текст ответа не нужно, его покажет сам FetchIt.

::: warning Если ваш код отменяет `fetchit:after`
После такой отмены не приходят ни `fetchit:success`, ни `fetchit:error`. Примеры ниже ждут этих событий, поэтому индикатор нужно убрать самому.
:::

### Полоса progress

Самый короткий вариант, на стандартном элементе браузера:

```html
<progress data-upload value="0" aria-label="Загрузка файлов" hidden></progress>
```

```js
document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const bar = form.querySelector('[data-upload]')
  if (bar) {
    bar.max = total
    bar.value = loaded
    bar.hidden = false
  }
})

const hideUpload = ({ detail: { form } }) => {
  const bar = form.querySelector('[data-upload]')
  if (bar) {
    bar.hidden = true
    bar.value = 0
  }
}

document.addEventListener('fetchit:error', hideUpload)
document.addEventListener('fetchit:success', hideUpload)
document.addEventListener('fetchit:reset', hideUpload)
```

```css
[data-upload] {
  width: 100%;
  accent-color: #1447e6;
}

[data-upload][hidden] {
  display: none;
}
```

Правило для `[hidden]` нужно, если CSS-фреймворк сам задаёт `display` для `progress`.

### Полоса с процентами

Процент виден рядом с полосой, а программа экранного доступа читает его только на 25, 50, 75 и 100%. Если объявлять каждое изменение, она будет говорить без остановки.

Полосу вставьте в форму, а строку с `aria-live` после неё. Обе лежат в общей обёртке:

```html
<div data-upload-wrap>
  <form action="…" method="post" enctype="multipart/form-data">
    <!-- поля формы -->
    <div class="upload" data-upload-percent hidden>
      <progress value="0" max="100" aria-label="Загрузка файлов"></progress>
      <span aria-hidden="true">0%</span>
    </div>
    <button type="submit">Отправить</button>
  </form>
  <p class="upload-live" data-upload-live aria-live="polite"></p>
</div>
```

```js
document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const box = form.querySelector('[data-upload-percent]')
  if (!box) {
    return
  }

  const percent = Math.floor(loaded / total * 100)
  box.querySelector('progress').value = percent
  box.querySelector('span').textContent = `${percent}%`
  box.hidden = false

  const live = form.closest('[data-upload-wrap]')?.querySelector('[data-upload-live]')
  const step = Math.floor(percent / 25) * 25
  const text = step === 100 ? 'Файлы отправлены, ждём ответ' : `Загружено ${step}%`
  if (live && step > 0 && live.textContent !== text) {
    live.textContent = text
  }
})

const hideUploadPercent = ({ detail: { form } }) => {
  const box = form.querySelector('[data-upload-percent]')
  if (box) {
    box.hidden = true
  }

  const live = form.closest('[data-upload-wrap]')?.querySelector('[data-upload-live]')
  if (live) {
    live.textContent = ''
  }
}

document.addEventListener('fetchit:error', hideUploadPercent)
document.addEventListener('fetchit:success', hideUploadPercent)
document.addEventListener('fetchit:reset', hideUploadPercent)
```

```css
.upload:not([hidden]) {
  display: flex;
  gap: 12px;
  align-items: center;
}

.upload progress {
  flex: 1;
}

.upload span {
  min-width: 4ch;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.upload-live {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

Строка с `aria-live` стоит вне формы не случайно. На время отправки у формы есть [`aria-busy="true"`](/components/fetchit/selectors#data-fetchit-state-i-aria-busy), и программа экранного доступа может отложить всё, что меняется внутри, до конца загрузки.

### Своя полоса на div

Такую полосу можно оформить как угодно. Её ширину задаёт CSS-переменная `--upload`, а процент для программ экранного доступа лежит в `aria-valuenow`:

```html
<div class="upload-bar" data-upload-bar role="progressbar"
  aria-label="Загрузка файлов" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden></div>
```

```js
const setUploadBar = (form, percent) => {
  const bar = form.querySelector('[data-upload-bar]')
  if (bar) {
    bar.hidden = percent === null
    bar.setAttribute('aria-valuenow', percent ?? 0)
    bar.style.setProperty('--upload', `${percent ?? 0}%`)
  }
}

document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  setUploadBar(form, Math.floor(loaded / total * 100))
})

const hideUploadBar = ({ detail: { form } }) => setUploadBar(form, null)

document.addEventListener('fetchit:error', hideUploadBar)
document.addEventListener('fetchit:success', hideUploadBar)
document.addEventListener('fetchit:reset', hideUploadBar)
```

```css
.upload-bar {
  height: 8px;
  overflow: hidden;
  border-radius: 4px;
  background: #d5dbe2;
}

.upload-bar[hidden] {
  display: none;
}

.upload-bar::before {
  content: '';
  display: block;
  width: var(--upload, 0%);
  height: 100%;
  border-radius: inherit;
  background: #1447e6;
  transition: width 0.2s;
}

@media (prefers-reduced-motion: reduce) {
  .upload-bar::before {
    transition: none;
  }
}

@media (forced-colors: active) {
  .upload-bar {
    border: 1px solid;
  }

  .upload-bar::before {
    background: Highlight;
  }
}
```

### Процент на кнопке

Кнопка сама служит полосой: заполняется цветом и показывает процент. Блокировать её не нужно, на время отправки FetchIt отключает все поля и кнопки формы, а после ответа включает обратно.

Добавьте атрибут кнопке отправки:

```html
<button type="submit" class="upload-button" data-upload-button>Отправить</button>
```

```js
document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const button = form.querySelector('[data-upload-button]')
  if (!button) {
    return
  }

  const percent = Math.floor(loaded / total * 100)
  button.dataset.uploadLabel ??= button.textContent
  button.textContent = percent < 100 ? `Загружаем ${percent}%` : 'Ждём ответ…'
  button.style.setProperty('--upload', `${percent}%`)
})

const resetUploadButton = ({ detail: { form } }) => {
  const button = form.querySelector('[data-upload-button]')
  if (button?.dataset.uploadLabel !== undefined) {
    button.textContent = button.dataset.uploadLabel
    button.style.removeProperty('--upload')
    delete button.dataset.uploadLabel
  }
}

document.addEventListener('fetchit:error', resetUploadButton)
document.addEventListener('fetchit:success', resetUploadButton)
document.addEventListener('fetchit:reset', resetUploadButton)
```

```css
.upload-button {
  min-width: 16em;
  padding: 12px 20px;
  border: 0;
  border-radius: 8px;
  background: linear-gradient(90deg, #1447e6 var(--upload, 100%), #4a5f9e 0);
  color: #fff;
  font: inherit;
  font-variant-numeric: tabular-nums;
}

.upload-button:disabled {
  cursor: progress;
}
```

- Сами `disabled` кнопке не ставьте. То, что было отключено до отправки, FetchIt после ответа не включает.
- Скрипт меняет весь текст кнопки, поэтому значок внутри неё пропадёт.
- Не сочетайте этот вариант с [текстом на кнопке](/components/fetchit/examples/scenarios/loading#tekst-na-knopke): оба меняют одну надпись.

### Итог после загрузки

Здесь полоса не исчезает сразу, а показывает, чем всё кончилось:

| Что произошло | Что видно |
| --- | --- |
| форма принята | полная зелёная полоса и «Файлы загружены» |
| связь прервалась или вышло время | красная полоса на том месте, где остановилась |
| сервер отклонил форму | полосы нет, остались ошибки полей и сообщение FetchIt |
| форму сбросили или отправили снова | полосы нет, пока не начнётся новая загрузка |

```html
<div class="upload-result" data-upload-result hidden>
  <progress value="0" max="100" aria-label="Загрузка файлов"></progress>
  <span></span>
</div>
```

```js
const showUploadResult = (form, state, text, percent) => {
  const box = form.querySelector('[data-upload-result]')
  if (box) {
    box.dataset.uploadResult = state
    box.querySelector('span').textContent = text
    box.querySelector('progress').value = percent
    box.hidden = false
  }
}

const hideUploadResult = ({ detail: { form } }) => {
  const box = form.querySelector('[data-upload-result]')
  if (box) {
    box.hidden = true
  }
}

document.addEventListener('fetchit:before', hideUploadResult)
document.addEventListener('fetchit:reset', hideUploadResult)

document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const percent = Math.floor(loaded / total * 100)
  const text = percent < 100 ? `Загружаем ${percent}%` : 'Файлы отправлены, ждём ответ'
  showUploadResult(form, 'loading', text, percent)
})

document.addEventListener('fetchit:error', (e) => {
  const { form, response } = e.detail
  const box = form.querySelector('[data-upload-result]')
  if (response === null && box && !box.hidden) {
    const percent = box.querySelector('progress').value
    showUploadResult(form, 'error', `Отправка прервалась на ${percent}%`, percent)
  } else {
    hideUploadResult(e)
  }
})

document.addEventListener('fetchit:success', ({ detail: { form } }) => {
  const box = form.querySelector('[data-upload-result]')
  if (box && !box.hidden) {
    // После этого события FetchIt сбрасывает форму, итог показываем уже после сброса
    setTimeout(() => showUploadResult(form, 'success', 'Файлы загружены', 100))
  }
})
```

```css
.upload-result:not([hidden]) {
  display: grid;
  gap: 4px;
}

.upload-result progress {
  width: 100%;
  accent-color: #1447e6;
}

.upload-result[data-upload-result="success"] progress {
  accent-color: #16803c;
}

.upload-result[data-upload-result="error"] progress {
  accent-color: #c81e1e;
}
```

После ошибки выбранные файлы остаются в поле, и посетитель может отправить форму ещё раз. После успеха FetchIt очищает поля, если не выключен параметр `&clearFieldsOnSuccess`.

### Таймаут

Если у вызова задан параметр [`&timeout`](/components/fetchit/snippets/fetchit#skolko-zhdat-otveta), загрузка файлов тоже входит в это время. Ставьте его с запасом.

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

С версии 4.1.0 FetchIt проверяет первые два предела сам, до отправки. Каждый файл он сравнивает с `upload_max_filesize`, а все данные формы с `post_max_size`. Если что-то больше, форма не отправляется, и посетитель сразу видит сообщение `fetchit_err_too_large`. Число файлов FetchIt не проверяет.

Чтобы проверка работала верно:

- **Одинаковые пределы.** FetchIt берёт их со страницы с формой. Поэтому в PHP они должны быть одинаковыми для страницы и для `action.php`. После их смены очистите кеш страниц.
- **Предел веб-сервера.** У него бывает свой предел, например `client_max_body_size` в nginx. FetchIt о нём не знает, и посетитель увидит общую ошибку. Держите его не ниже `post_max_size`.
- **Вывод ошибок PHP.** На боевом сайте выключите `display_errors`. Иначе предупреждение PHP о слишком большой форме испортит ответ, и посетитель тоже увидит общую ошибку.

Если слишком большая форма всё же дошла до сервера, PHP отбросит её целиком. FetchIt ответит тем же сообщением с кодом 413, на языке контекста `web`.

Держите лимиты в `data-max-size` и `data-max-files` не выше серверных: тогда посетитель увидит точное сообщение у поля, а не общее.
