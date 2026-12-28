---
title: FormIt integration
description: FormIt validation in TicketForm and TicketComments
---

# FormIt integration

FormIt validation works in [`TicketForm`](/en/components/tickets3/snippets/ticketform) and [`TicketComments`](/en/components/tickets3/snippets/ticketcomments) via `&validate`. FormIt is not a package dependency. Tickets3 does not read the `&customValidators` key in code. It is passed into the config given to FormIt if FormIt expects it.

## Rules

- Errors are output in `<span class="error"></span>` next to the field or in `#field_name-error`
- FormIt rules: [FormIt documentation](https://docs.modx.com/current/en/extras/formit)
- For comments, the `text` field is validated

Field markup:

::: code-group

```fenom
<label for="content">
  <span class="error"></span>
</label>
<textarea name="content" id="content"></textarea>
```

```modx
<label for="content">
  <span class="error">[[+error.content]]</span>
</label>
<textarea name="content" id="content">[[+content]]</textarea>
```

:::

For MODX-style markup, wrap the form in a placeholder (for example `[[!+fi.error.content]]`) and call `TicketForm` with `&toPlaceholder`, so FormIt errors do not conflict with the snippet output. Example: the [old demo](https://github.com/bezumkin/tickets/blob/master/core/components/tickets/elements/chunks/chunk.form_create.tpl).

## TicketForm example

::: code-group

```fenom
{'!TicketForm' | snippet : [
  'validate' => 'pagetitle:required:minLength=^5^,content:required:minLength=^10^',
]}
```

```modx
[[!TicketForm?
  &validate=`pagetitle:required:minLength=^5^,content:required:minLength=^10^`
]]
```

:::

## TicketComments example

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'customValidators' => 'myvalidator',
  'validate' => 'text:required:minLength=^5^:myvalidator',
]}
```

```modx
[[!TicketComments?
  &customValidators=`myvalidator`
  &validate=`text:required:minLength=^5^:myvalidator`
]]
```

:::

## Custom validator

Create a snippet (for example `myvalidator`):

```php
<?php
$value = $validator->fields[$key] ?? '';
if (strpos($value, 'buy viagra') !== false) {
    $validator->addError($key, 'Spam detected');
    return false;
}
return true;
```

If needed, rewrite the check in a class-based FormIt hook (snippet in the old format is kept as an example).
