---
title: File uploads
description: "A FetchIt form with files: checking the size and type before sending, a progress bar, attachments in the FormIt e-mail"
---

# File uploads

FetchIt sends the form through `FormData`, so files go along with the other fields without extra code. Since 4.1.0 the script itself does not send files [over the limits of PHP](#server-limits). What is left is to check what it does not know about: the type of the files, their number and a size limit of your own.

## Markup

::: code-group

```modx
<form action="[[~[[*id]]]]" method="post" enctype="multipart/form-data">
  <label> Name
    <input type="text" name="name" value="[[+fi.name]]">
  </label>
  <span data-error="name">[[+fi.error.name]]</span>
  <label> CV or portfolio
    <input type="file" name="files[]" multiple
      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      data-max-files="3" data-max-size="5">
    <small>Up to three files, each up to 5 MB: PDF, Word, JPG or PNG</small>
  </label>
  <span data-error="files">[[+fi.error.files]]</span>
  <div role="alert" data-success style="display: none;"></div>
  <div role="alert" data-validation-error style="display: none;"></div>
  <button type="submit">Send</button>
</form>
```

```fenom
<form action="{$_modx->resource.id | url}" method="post" enctype="multipart/form-data">
  <label> Name
    <input type="text" name="name" value="{$_modx->getPlaceholder('fi.name')}">
  </label>
  <span data-error="name">{$_modx->getPlaceholder('fi.error.name')}</span>
  <label> CV or portfolio
    <input type="file" name="files[]" multiple
      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      data-max-files="3" data-max-size="5">
    <small>Up to three files, each up to 5 MB: PDF, Word, JPG or PNG</small>
  </label>
  <span data-error="files">{$_modx->getPlaceholder('fi.error.files')}</span>
  <div role="alert" data-success style="display: none;"></div>
  <div role="alert" data-validation-error style="display: none;"></div>
  <button type="submit">Send</button>
</form>
```

:::

- `enctype="multipart/form-data"` is needed for a submission without JavaScript. FetchIt does not need it, but it does no harm either.
- `name="files[]"` with `multiple` means several files in one field. FetchIt looks for its error both in `[data-error="files"]` and in `[data-error="files[]"]`.
- `accept` only filters the file picker: the visitor can switch the filter to "All files".

## Check before sending

The limits are taken from the attributes of the field, so the script suits any form:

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
      error = `You can attach no more than ${maxFiles} files`
    } else if (tooBig) {
      error = `The file is larger than ${input.dataset.maxSize} MB: ${tooBig.name}`
    } else if (wrongType) {
      error = `This file type is not allowed: ${wrongType.name}`
    }

    if (error) {
      fetchit.setError(input.name.replace(/\[\]$/, ''), error)
      e.preventDefault()
    }
  }
})
```

The type check compares the extensions from `accept`. If `accept` lists MIME types such as `image/*`, compare `file.type` instead.

## Upload progress

Since 4.1.0 the [`fetchit:progress`](/en/components/fetchit/frontend/events#fetchitprogress) event comes while a form with files is being sent. `loaded` holds the number of bytes sent, and `total` holds the number to send.

- The whole form counts: the files, the other fields and the service data of the request.
- For a small form the event may come only once, at 100% right away.
- A form with no file chosen does not get this event, so its bar never shows.
- 100% means that the form is sent. The server is still preparing the answer.
- On a [retry](/en/components/fetchit/snippets/fetchit#timeout-and-retries) the count starts over.

Below are five ready variants, pick one. Unless it says otherwise, put the markup into the form before the submit button. The script and the styles are added once and work for all the forms of the page.

The indicator goes away when the answer comes or when the form is reset. There is no need to show the text of the answer, FetchIt does that itself.

::: warning If your code cancels `fetchit:after`
After that neither `fetchit:success` nor `fetchit:error` comes. The examples below wait for these events, so you have to remove the indicator yourself.
:::

### A progress element

The shortest variant, with the standard element of the browser:

```html
<progress data-upload value="0" aria-label="File upload" hidden></progress>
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

The rule for `[hidden]` is needed when a CSS framework sets `display` on `progress` itself.

### A bar with percentages

The percentage is shown next to the bar, and a screen reader reads it only at 25, 50, 75 and 100%. Were every change announced, it would talk without a pause.

Put the bar into the form and the line with `aria-live` after it. A common wrapper holds both:

```html
<div data-upload-wrap>
  <form action="…" method="post" enctype="multipart/form-data">
    <!-- fields of the form -->
    <div class="upload" data-upload-percent hidden>
      <progress value="0" max="100" aria-label="File upload"></progress>
      <span aria-hidden="true">0%</span>
    </div>
    <button type="submit">Send</button>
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
  const text = step === 100 ? 'Files sent, waiting for the answer' : `Uploaded ${step}%`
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

The line with `aria-live` is outside the form for a reason. While the form is being sent it has [`aria-busy="true"`](/en/components/fetchit/selectors#data-fetchit-state-and-aria-busy), and a screen reader may hold back everything that changes inside until the upload ends.

### Your own bar on a div

You can style this bar any way you like. The CSS variable `--upload` sets its width, and `aria-valuenow` holds the percentage for screen readers:

```html
<div class="upload-bar" data-upload-bar role="progressbar"
  aria-label="File upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden></div>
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

### The percentage on the button

The button itself is the bar: it fills with colour and shows the percentage. There is no need to disable it: FetchIt turns off all the fields and buttons of the form while it is being sent and turns them back on after the answer.

Add the attribute to the submit button:

```html
<button type="submit" class="upload-button" data-upload-button>Send</button>
```

```js
document.addEventListener('fetchit:progress', ({ detail: { form, loaded, total } }) => {
  const button = form.querySelector('[data-upload-button]')
  if (!button) {
    return
  }

  const percent = Math.floor(loaded / total * 100)
  button.dataset.uploadLabel ??= button.textContent
  button.textContent = percent < 100 ? `Uploading ${percent}%` : 'Waiting for the answer…'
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

- Do not set `disabled` on the button yourself. What was disabled before the submission, FetchIt does not turn back on after the answer.
- The script replaces all the text of the button, so an icon inside it is lost.
- Do not combine this variant with the [button text](/en/components/fetchit/examples/scenarios/loading#text-on-the-button): both change the same label.

### The outcome of the upload

Here the bar does not go away at once but shows how it ended:

| What happened | What is shown |
| --- | --- |
| the form was accepted | a full green bar and "Files uploaded" |
| the connection dropped or the time ran out | a red bar where it stopped |
| the server refused the form | no bar, only the field errors and the message of FetchIt |
| the form was reset or sent again | no bar until a new upload starts |

```html
<div class="upload-result" data-upload-result hidden>
  <progress value="0" max="100" aria-label="File upload"></progress>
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
  const text = percent < 100 ? `Uploading ${percent}%` : 'Files sent, waiting for the answer'
  showUploadResult(form, 'loading', text, percent)
})

document.addEventListener('fetchit:error', (e) => {
  const { form, response } = e.detail
  const box = form.querySelector('[data-upload-result]')
  if (response === null && box && !box.hidden) {
    const percent = box.querySelector('progress').value
    showUploadResult(form, 'error', `Stopped at ${percent}%`, percent)
  } else {
    hideUploadResult(e)
  }
})

document.addEventListener('fetchit:success', ({ detail: { form } }) => {
  const box = form.querySelector('[data-upload-result]')
  if (box && !box.hidden) {
    // After this event FetchIt resets the form, so show the outcome once that is done
    setTimeout(() => showUploadResult(form, 'success', 'Files uploaded', 100))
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

After an error the chosen files stay in the field, and the visitor can send the form again. After a success FetchIt clears the fields unless the `&clearFieldsOnSuccess` property is off.

### Timeout

If the call has a [`&timeout`](/en/components/fetchit/snippets/fetchit#how-long-to-wait-for-the-answer) property, the upload counts towards that time too. Set it with room to spare.

## E-mail with attachments

The FormIt `email` hook attaches the uploaded files to the e-mail itself — the `&attachFilesToEmail` property is responsible for that, and it is on by default:

::: code-group

```modx
[[!FetchIt?
  &form=`resume.tpl`
  &hooks=`email`
  &emailTpl=`resumeEmail.tpl`
  &emailTo=`hr@example.com`
  &emailSubject=`CV from the site`
  &validate=`name:required`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'resume.tpl',
  'hooks' => 'email',
  'emailTpl' => 'resumeEmail.tpl',
  'emailTo' => 'hr@example.com',
  'emailSubject' => 'CV from the site',
  'validate' => 'name:required',
]}
```

:::

In [your own snippet](/en/components/fetchit/snippets/custom) the files are in `$_FILES`.

## Server limits

PHP settings limit the size:

- `upload_max_filesize`: the largest size of a single file;
- `post_max_size`: the largest size of the whole form with its files; it must be larger than the sum of the files;
- `max_file_uploads`: how many files can be uploaded at once.

Since 4.1.0 FetchIt checks the first two limits itself, before sending. It compares each file with `upload_max_filesize` and all the data of the form with `post_max_size`. When something is larger, the form is not sent, and the visitor sees the `fetchit_err_too_large` message at once. FetchIt does not check the number of files.

For the check to work correctly:

- **The same limits.** FetchIt takes them from the page with the form. PHP therefore needs the same ones for the page and for `action.php`. After changing them, clear the page cache.
- **The limit of the web server.** It may have one of its own, such as `client_max_body_size` in nginx. FetchIt does not know it, and the visitor sees a general error. Keep it no lower than `post_max_size`.
- **PHP error output.** Turn `display_errors` off on a live site. Otherwise the PHP warning about a form that is too large breaks the answer, and the visitor sees a general error too.

When a form that is too large still reaches the server, PHP drops it entirely. FetchIt answers with the same message and status 413, in the language of the `web` context.

Keep the limits in `data-max-size` and `data-max-files` no higher than the server ones: the visitor then gets an exact message at the field instead of a general one.
