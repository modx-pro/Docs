---
title: Интеграция с FormIt
description: Валидация FormIt в TicketForm и TicketComments
---

# Интеграция с FormIt

Валидация FormIt работает в [`TicketForm`](/components/tickets3/snippets/ticketform) и [`TicketComments`](/components/tickets3/snippets/ticketcomments) через `&validate`. FormIt не входит в зависимости пакета. Ключ `&customValidators` Tickets3 в коде не читает. Он попадёт в config, который отдаётся FormIt, если FormIt сам его ждёт.

## Правила

- Ошибки выводят в `<span class="error"></span>` рядом с полем или в `#имя_поля-error`
- Правила FormIt: [документация FormIt](https://docs.modx.com/current/ru/extras/formit)
- У комментариев валидируется поле `text`

Разметка поля:

::: code-group

```fenom
<label for="ticket-pagetitle">{$_modx->lexicon('ticket_pagetitle')}</label>
<input type="text" name="pagetitle" id="ticket-pagetitle" />
<span class="error"></span>
```

```modx
<label for="ticket-pagetitle">[[%ticket_pagetitle]]</label>
<input type="text" name="pagetitle" id="ticket-pagetitle" />
<span class="error"></span>
```

:::

## Пользовательский валидатор

Сниппет `mycensore`:

```php
<?php

$success = !preg_match_all('~(путин|трамп|розенбаум)~ui', $value, $match);
if (!$success) {
  $validator->addError($key, 'В тексте заявки обнаружены непотребные слова');
}
return (bool)$success;
```

### TicketForm

::: code-group

```fenom
{'!TicketForm' | snippet : [
  'customValidators' => 'mycensore',
  'validate' => 'pagetitle:required:minLength=^3^,content:minLength=^50^:mycensore',
  'content.vTextMinLength' => 'Содержимое заявки должно быть не короче 50 знаков',
  'tplFormCreate' => 'tpl.myTicket',
]}
```

```modx
[[!TicketForm?
  &customValidators=`mycensore`
  &validate=`pagetitle:required:minLength=^3^,content:minLength=^50^:mycensore`
  &content.vTextMinLength=`Содержимое заявки должно быть не короче 50 знаков`
  &tplFormCreate=`tpl.myTicket`
]]
```

:::

### TicketComments

::: code-group

```fenom
{'!TicketComments' | snippet : [
  'allowGuest' => 1,
  'autoPublishGuest' => 0,
  'customValidators' => 'mycensore',
  'validate' => 'text:minLength=^20^:mycensore',
  'text.vTextMinLength' => 'Комментарий должен быть не короче 20 знаков',
]}
```

```modx
[[!TicketComments?
  &allowGuest=`1`
  &autoPublishGuest=`0`
  &customValidators=`mycensore`
  &validate=`text:minLength=^20^:mycensore`
  &text.vTextMinLength=`Комментарий должен быть не короче 20 знаков`
]]
```

:::
