---
title: Selectors
description: The markup attributes FetchIt uses to find a form, show its state and output errors and messages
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

Since 4.1.0 the `data-fetchit-config` attribute stands next to it. It holds the config of the form as JSON. The script uses it to start forms that appear [after the page has loaded](/en/components/fetchit/snippets/fetchit#forms-loaded-later) too.

The snippet also always sets `method="post"` on the form. All three attributes come last in the form tag.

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

More about the state:

- It is set before the events about the answer come. When a listener cancels an event, the state stays.
- When the data is [over the limits of the server](/en/components/fetchit/examples/scenarios/files#server-limits), the form is not sent, and the state becomes `error` at once.
- A reset of the form removes the state. The clearing of the fields after a success does not change it.

You can turn the attributes off for a single form. The snippet properties `&formState=0` and `&ariaBusy=0` do that.

::: tip A spinner over the whole form
Some CSS frameworks draw a spinner on any element with `aria-busy="true"`. Pico CSS 1 and 2.0 do that. If the spinner covers the form, turn `aria-busy` off for it.
:::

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

Since 4.1.0 the script helps people who use a screen reader to find an error.

### Focus on the first error

After an answer with errors the focus goes to the first invalid field. Hidden fields are skipped. The focus stays where it is when:

- the visitor left the form while it was being sent;
- a listener cancelled `fetchit:after` or `fetchit:error`.

If the site manages the focus itself, turn this off with the `&focusError=0` property of the snippet.

### Roles of the messages

The script gives a role to the blocks with the message of the form, unless they have a role of their own:

| Block | Role |
| --- | --- |
| `data-validation-error` | `alert` |
| `data-success` | `status` |

Some screen readers do not announce an element with the `status` role when it was hidden before. That is why both blocks in the chunk of the package have `role="alert"`.

### The link between a field and its error

The script links the field to the error text through `aria-describedby`. When the element with the error has no `id`, the script creates one. The link goes away together with the error. The values you wrote into `aria-describedby` yourself stay.

Put `data-error` after `<label>`. Inside `<label>` the error text becomes a part of the name of the field, and a screen reader reads it twice.

```html
<label>E-mail
  <input type="email" name="email">
</label>
<span data-error="email"></span>
```
