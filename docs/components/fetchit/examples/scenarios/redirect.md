---
title: Переход на другую страницу
description: Редирект на страницу «Спасибо» или заказа после успешной отправки формы FetchIt
---

# Переход на другую страницу

После отправки посетителя часто ведут на отдельную страницу: «Спасибо за заявку», страницу заказа, личный кабинет. С версии 4.1.0 для этого не нужен JavaScript.

## Страница известна заранее

С FormIt добавьте хук `redirect` последним и укажите страницу в `redirectTo`:

::: code-group

```modx
[[!FetchIt?
  &form=`callback.tpl`
  &hooks=`email,redirect`
  &emailTo=`sales@example.com`
  &redirectTo=`15`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'callback.tpl',
  'hooks' => 'email,redirect',
  'emailTo' => 'sales@example.com',
  'redirectTo' => 15,
]}
```

:::

`15` здесь ID страницы, на которую ведёт форма. Для [своего сниппета](/components/fetchit/snippets/custom) хук не нужен, достаточно `redirectTo`. Все параметры: [Переход после отправки](/components/fetchit/snippets/fetchit#perehod-posle-otpravki).

## Адрес зависит от данных

Если адрес становится известен только при обработке, например после создания заказа, свой сниппет делает обычный редирект MODX:

```php
<?php
/** @var modX $modx */
/** @var array $fields */
if (empty($fields)) {
    return '';
}

// ... проверить поля и создать заявку
$orderId = 42;

$modx->sendRedirect($modx->makeUrl(15, '', ['order' => $orderId], 'full'));
```

FetchIt передаст адрес скрипту вместе с успешным ответом, и страница сменится. Текст сообщения в этом случае стандартный, из лексикона `fetchit_success_submit`.

## Показать сообщение перед переходом

Уведомление об успехе на исходной странице посетитель, скорее всего, не заметит: страница сменится сразу. Чтобы он успел его прочитать, отмените переход в `fetchit:success` и выполните его позже:

```js
document.addEventListener('fetchit:success', (e) => {
  const { form, redirect, fetchit } = e.detail
  if (!redirect) {
    return
  }

  e.preventDefault()
  form.reset()
  setTimeout(() => fetchit.navigate(redirect), 1500)
})
```

Отмена события заодно отключает очистку полей, поэтому форму сбрасывает сам обработчик. Сброс убирает и сообщение `[data-success]`, так что этот вариант рассчитан на [уведомления](/components/fetchit/examples/notifications/).

## Адрес в разметке

Этот способ подходит и для FetchIt 4.0. Адрес лежит в атрибуте формы, и один скрипт обслуживает все формы сайта:

::: code-group

```modx
<form action="[[~[[*id]]]]" method="post" data-redirect="[[~15]]">
```

```fenom
<form action="{$_modx->resource.id | url}" method="post" data-redirect="{15 | url}">
```

:::

```js
document.addEventListener('fetchit:success', ({ detail: { form } }) => {
  if (form.dataset.redirect) {
    window.location.assign(form.dataset.redirect)
  }
})
```
