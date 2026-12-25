---
title: Миграция с AjaxForm
description: "Переход с AjaxForm на FetchIt: селекторы, JSON success, события без jQuery"
---

# Миграция с AjaxForm

Поддержка AjaxForm [прекращена 13 июня 2023 года](https://github.com/modx-pro/AjaxForm#readme). Пакет по-прежнему можно скачать, но его разработчики, команда MODX RSC, рекомендуют FetchIt. Ниже по шагам: что изменить в стилях, уведомлениях, вызове сниппета, разметке, своём обработчике и JavaScript.

jQuery для FetchIt не нужен. [Защита от спама](/components/fetchit/protection), которой в AjaxForm не было, включается сама.

## Стили

Стилей для полей с ошибками в FetchIt нет, держите их в теме сайта. Классы таких полей задают две настройки:

- [`fetchit.frontend.input.invalid.class`](/components/fetchit/settings#fetchitfrontendinputinvalidclass) для самого поля;
- [`fetchit.frontend.custom.invalid.class`](/components/fetchit/settings#fetchitfrontendcustominvalidclass) для обёрток с атрибутом `data-custom`.

## Всплывающие сообщения

AjaxForm показывал всплывающие сообщения сразу, через плагин jGrowl. В FetchIt они по умолчанию выключены. Включите [встроенные уведомления](/components/fetchit/examples/notifications/#vstroennye-uvedomleniya) настройкой `fetchit.frontend.default.notifier` или подключите свою библиотеку.

[Примеры](/components/fetchit/examples/notifications/).

## Вызов сниппета

Основные параметры (`form`, `snippet`, `actionUrl`, `clearFieldsOnSuccess`) те же. Путь к JS и имя класса ушли в [системные настройки](/components/fetchit/settings). Параметры `frontend_css` и `formSelector` убраны.

::: code-group

```modx
[[!FetchIt?
  &form=`название чанка`
  &snippet=`FormIt`
  &actionUrl=`[[+assetsUrl]]action.php`
  &clearFieldsOnSuccess=`1`
  &frontend_js=`` // [!code warning] Системная настройка: fetchit.frontend.js
  &objectName=`` // [!code warning] Системная настройка: fetchit.frontend.js.classname
  &frontend_css=`` // [!code --]
  &formSelector=`` // [!code --]
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'название чанка',
  'snippet' => 'FormIt',
  'actionUrl' => '[[+assetsUrl]]action.php',
  'clearFieldsOnSuccess' => true,
  'frontend_js' => '', // [!code warning] Системная настройка: fetchit.frontend.js
  'objectName' => '', // [!code warning] Системная настройка: fetchit.frontend.js.classname
  'frontend_css' => '', // [!code --]
  'formSelector' => '', // [!code --]
]}
```

:::

## Разметка формы

Селекторы ошибок: вместо `.error_name` используйте `[data-error="name"]`. Класс `ajax_form` не нужен: сниппет ставит `data-fetchit`.

Добавьте в форму [блоки](/components/fetchit/selectors) `[data-success]` и `[data-validation-error]`. В них FetchIt выводит сообщение всей формы. AjaxForm показывал его только во всплывающем окне.

Чанк AjaxForm → FetchIt:

::: code-group

```modx
<form action="[[~[[*id]]]]" method="post" class="ajax_form"> // [!code --]
<form action="[[~[[*id]]]]" method="post"> // [!code ++]

  <div class="form-group">
    <label class="control-label">Имя</label>
    <div class="controls">
      <input type="text" name="name" value="[[+fi.name]]" class="form-control"/>
      <span class="error_name">[[+fi.error.name]]</span> // [!code --]
      <span data-error="name">[[+fi.error.name]]</span> // [!code ++]
    </div>
  </div>

  <div class="form-group">
    <label class="control-label">Email</label>
    <div class="controls">
      <input type="email" name="email" value="[[+fi.email]]" class="form-control"/>
      <span class="error_email">[[+fi.error.email]]</span> // [!code --]
      <span data-error="email">[[+fi.error.email]]</span> // [!code ++]
    </div>
  </div>

  <div class="form-group">
    <label class="control-label">Сообщение</label>
    <div class="controls">
      <textarea name="message" class="form-control" rows="5">[[+fi.message]]</textarea>
      <span class="error_message">[[+fi.error.message]]</span> // [!code --]
      <span data-error="message">[[+fi.error.message]]</span> // [!code ++]
    </div>
  </div>

  <div role="alert" data-success style="display: none;"></div> // [!code ++]
  <div role="alert" data-validation-error style="display: none;"></div> // [!code ++]

  <div class="form-group">
    <div class="controls">
      <button type="reset" class="btn btn-default">Сбросить</button>
      <button type="submit" class="btn btn-primary">Отправить</button>
    </div>
  </div>
</form>
```

```fenom
<form action="{$_modx->resource.id | url}" method="post" class="ajax_form"> // [!code --]
<form action="{$_modx->resource.id | url}" method="post"> // [!code ++]

  <div class="form-group">
    <label class="control-label">Имя</label>
    <div class="controls">
      <input type="text" name="name" value="{$_modx->getPlaceholder('fi.name')}" class="form-control"/>
      <span class="error_name">{$_modx->getPlaceholder('fi.error.name')}</span> // [!code --]
      <span data-error="name">{$_modx->getPlaceholder('fi.error.name')}</span> // [!code ++]
    </div>
  </div>

  <div class="form-group">
    <label class="control-label">Email</label>
    <div class="controls">
      <input type="email" name="email" value="{$_modx->getPlaceholder('fi.email')}" class="form-control"/>
      <span class="error_email">{$_modx->getPlaceholder('fi.error.email')}</span> // [!code --]
      <span data-error="email">{$_modx->getPlaceholder('fi.error.email')}</span> // [!code ++]
    </div>
  </div>

  <div class="form-group">
    <label class="control-label">Сообщение</label>
    <div class="controls">
      <textarea name="message" class="form-control" rows="5">{$_modx->getPlaceholder('fi.message')}</textarea>
      <span class="error_message">{$_modx->getPlaceholder('fi.error.message')}</span> // [!code --]
      <span data-error="message">{$_modx->getPlaceholder('fi.error.message')}</span> // [!code ++]
    </div>
  </div>

  <div role="alert" data-success style="display: none;"></div> // [!code ++]
  <div role="alert" data-validation-error style="display: none;"></div> // [!code ++]

  <div class="form-group">
    <div class="controls">
      <button type="reset" class="btn btn-default">Сбросить</button>
      <button type="submit" class="btn btn-primary">Отправить</button>
    </div>
  </div>
</form>
```

:::

## Свой сниппет вместо FormIt

Формат ответа прежний: `success`, `message` и `data`. В документации AjaxForm первый ключ назван `status`, но на деле его скрипт читал `success`.

Переменной `$AjaxForm` в сниппете больше нет. Вместо неё возьмите объект FetchIt. Методы `success()` и `error()` у него те же:

```php
return $AjaxForm->success('Заявка принята'); // [!code --]
$FetchIt = FetchIt::service($modx); // [!code ++]
return $FetchIt->success('Заявка принята'); // [!code ++]
```

Подробнее: [свой сниппет](/components/fetchit/snippets/custom).

## Валидация на стороне клиента

Было (jQuery + AjaxForm):

```js
$(document).on('submit', '.ajax_form', function() {
  // Код валидации
  afValidated = false;
});
```

Стало:

```js
document.addEventListener('fetchit:before', (e) => {
  const { form, fetchit } = e.detail

  // Код валидации

  // Если не прошла валидация
  fetchit.setError('название_поля', 'Выводимое сообщение') // необязательно
  e.preventDefault()
})
```

<!--@include: ./parts/validation.warning.md-->

## Событие `af_complete`

У AjaxForm было одно событие после ответа сервера. Его аналог в FetchIt: [`fetchit:after`](/components/fetchit/frontend/events#fetchitafter). Оно тоже срабатывает и при успехе, и при ошибке.

Если нужен только один исход, слушайте [`fetchit:success`](/components/fetchit/frontend/events#fetchitsuccess) или [`fetchit:error`](/components/fetchit/frontend/events#fetchiterror).

Было:

```js
$(document).on('af_complete', function(event, response) {
  var form = response.form
  if (form.attr('id') == 'my_form_3') {
    form.hide()
  } else {
    console.log(response)
  }
})
```

Стало:

```js
document.addEventListener('fetchit:after', (e) => {
  const { form, response } = e.detail
  if (form.getAttribute('id') === 'my_form_3') {
    form.style.display = 'none'
  } else {
    console.log(response)
  }
})
```

::: warning
В `detail.form` лежит нативный `HTMLFormElement`, не jQuery-объект. Методов `attr()` и `hide()` у него нет.
:::
