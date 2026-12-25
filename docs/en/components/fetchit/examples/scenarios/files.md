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

Since 4.1.0 the [`fetchit:progress`](/en/components/fetchit/frontend/events#fetchitprogress) event comes while a form with files is being sent. Add a bar to the form:

```html
<progress data-upload value="0" aria-label="Upload" hidden></progress>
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

The style hides the bar by [`data-fetchit-state`](/en/components/fetchit/selectors#data-fetchit-state-and-aria-busy), so with the `&formState=0` property it never shows. When the bar is full, the form is sent but the server is still preparing the answer.

When the call has a [`&timeout`](/en/components/fetchit/snippets/fetchit#timeout-and-retries), the upload counts too: give it enough time.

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

Since 4.1.0 FetchIt checks the first two before sending, right after `fetchit:before`: each file against `upload_max_filesize` and all the data of the form against `post_max_size`. Over either, the form is not sent, and the visitor sees the `fetchit_err_too_large` message from the lexicon at once. FetchIt does not check the number of files.

- The limits come from the page with the form, so PHP needs the same ones for the page and for `action.php`. After changing them, clear the page cache.
- When a form over `post_max_size` still reaches the server, PHP drops it entirely. FetchIt answers with the same message and status 413, in the language of the `web` context.
- The web server may have a limit of its own, such as `client_max_body_size` in nginx. FetchIt does not know it, and the visitor sees a general error. Keep it no lower than `post_max_size`.
- Turn `display_errors` off on a live site: the PHP warning about a form that is too large breaks the answer, and the visitor sees a general error too.

Keep the limits in `data-max-size` and `data-max-files` no higher than the server ones: the visitor then gets an exact message at the field instead of a general one.
