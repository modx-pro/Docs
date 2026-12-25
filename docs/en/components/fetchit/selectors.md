---
title: Selectors
description: data-fetchit, data-fetchit-state, data-error, data-custom, data-success, data-validation-error and the accessibility of errors
---

# Selectors

Attributes the client script uses to find the form, fields, and message blocks.

## `data-fetchit`

The snippet looks for a `<form>` in the chunk and, if the attribute is missing, adds `data-fetchit` itself. Only forms with this marker are handled.

```html
<form action="[[~[[*id]]]]" method="post" data-fetchit="…">
  …
</form>
```

The attribute value is internal (action id). Do not change it by hand.

Since 4.1.0 `data-fetchit-config` stands next to it, with the config of the form as JSON. The script uses it to start forms that appear [after the page has loaded](/en/components/fetchit/snippets/fetchit#forms-loaded-later) too.

The snippet also forces `method="post"`. All three attributes come last in the form tag.

Right after the form tag the snippet adds the hidden fields of the [spam protection](/en/components/fetchit/protection). There is nothing to output and nothing to account for in the markup.

## `data-fetchit-state` and `aria-busy`

Since 4.1.0 the form itself shows what is happening to it:

| When | `data-fetchit-state` | `aria-busy` |
| --- | --- | --- |
| the form is being sent | `sending` | `true` |
| the form was accepted | `success` | none |
| the form was refused or could not be sent | `error` | none |

A submit indicator needs only CSS:

```css
form[data-fetchit-state="sending"] button[type="submit"] {
  cursor: progress;
  opacity: 0.6;
}
```

The state is set before the `fetchit:after`, `fetchit:success` and `fetchit:error` events and stays when they are cancelled. When the data is [over the limits of the server](/en/components/fetchit/examples/scenarios/files#server-limits), `error` is set at once, without `sending`. A reset of the form removes the state; the clearing of the fields after a success keeps `success`.

The snippet properties `&formState=0` and `&ariaBusy=0` turn the attributes off for a form. Turn `aria-busy` off when a CSS framework draws a spinner on any element with `[aria-busy="true"]` and it covers the whole form. Pico CSS 1 and 2.0 do that.

## `data-error`

Container for field error text. The value matches the field `name`.

```html
<input type="text" name="username">
<span data-error="username"></span>
```

For names like `name[]`, both `data-error="name"` and `data-error="name[]"` work. The script looks for both.

Error text goes into `textContent` after HTML is stripped. Empty and whitespace-only messages are ignored.

## `data-custom`

The class from `fetchit.frontend.custom.invalid.class` is applied not to the input, but to an element with `data-custom="field_name"` (often a wrapper).

```html
<div class="input-parent" data-custom="password">
  <input type="password" name="password">
</div>
```

## `data-success` and `data-validation-error`

Form-level messages (not field errors). AJAX fills them via `setFormMessage()`:

| Attribute | When it shows |
| --- | --- |
| `data-success` | response with `success: true`, text from `message` |
| `data-validation-error` | response with `success: false`, text from `message` |

FormIt placeholders like `[[+fi.successMessage]]` work on a normal POST with reload. For AJAX you need these attributes, or form-level success/error text will not appear on the client.

Example from the package chunk:

::: code-group

```modx
<div role="alert" data-success
      style="display: [[+fi.success:is=`1`:then=``:else=`none`]];">
  [[+fi.successMessage]]
</div>
<div role="alert" data-validation-error
      style="display: [[+fi.validation_error:is=`1`:then=``:else=`none`]];">
  [[+fi.validation_error_message]]
</div>
```

```fenom
<div role="alert" data-success
      style="display: {if $_modx->getPlaceholder('fi.success') == 1}{else}none{/if};">
  {$_modx->getPlaceholder('fi.successMessage')}
</div>
<div role="alert" data-validation-error
      style="display: {if $_modx->getPlaceholder('fi.validation_error') == 1}{else}none{/if};">
  {$_modx->getPlaceholder('fi.validation_error_message')}
</div>
```

:::

Both blocks clear before a new submit. With `clearFieldsOnSuccess` and form `reset`, success messages can be kept (the script sets a flag for the duration of reset).

## Accessibility of errors

Since 4.1.0 the script tells people who use screen readers about errors:

- After an answer with errors the focus goes to the first invalid field. Hidden fields are skipped. The focus stays where it is when the visitor has left the form meanwhile, or when a listener cancelled `fetchit:after` or `fetchit:error`.
- An invalid field points to its `data-error` through `aria-describedby`. When the element has no `id`, the script creates one. The link is removed together with the error; any `id` you wrote into `aria-describedby` yourself stays.
- `data-validation-error` gets `role="alert"` and `data-success` gets `role="status"`, unless the element has a role of its own. Some screen readers do not announce a `status` that was hidden until then, so both blocks in the chunk of the package have `role="alert"`.

If the site manages the focus itself, turn the first one off with the `&focusError=0` property of the snippet.

Put `data-error` after `<label>`, not inside it. Inside, the error text also becomes a part of the name of the field and is read twice:

```html
<label>E-mail
  <input type="email" name="email">
</label>
<span data-error="email"></span>
```
