---
title: Селекторы
description: data-fetchit, data-fetchit-state, data-error, data-custom, data-success, data-validation-error и доступность ошибок
---

# Селекторы

Атрибуты, по которым клиентский скрипт находит форму, поля и блоки сообщений.

## `data-fetchit`

Сниппет ищет в чанке `<form>` и при отсутствии атрибута ставит `data-fetchit` сам. Обрабатываются только формы с этим маркером.

```html
<form action="[[~[[*id]]]]" method="post" data-fetchit="…">
  …
</form>
```

Значение атрибута служебное (идентификатор action). Менять руками не нужно.

С версии 4.1.0 рядом стоит `data-fetchit-config` с конфигом формы в JSON. По нему скрипт запускает и те формы, которые появились [после загрузки страницы](/components/fetchit/snippets/fetchit#formy-zagruzhennye-pozzhe).

Сниппет также принудительно ставит `method="post"`. Все три атрибута ставятся последними в теге формы.

Сразу после тега формы сниппет добавляет скрытые поля [защиты от спама](/components/fetchit/protection). Их не нужно ни выводить, ни учитывать в вёрстке.

## `data-fetchit-state` и `aria-busy`

С версии 4.1.0 форма сама показывает, что с ней происходит:

| Когда | `data-fetchit-state` | `aria-busy` |
| --- | --- | --- |
| форма отправляется | `sending` | `true` |
| форма принята | `success` | нет |
| форма отклонена или не отправилась | `error` | нет |

Для индикатора отправки хватает CSS:

```css
form[data-fetchit-state="sending"] button[type="submit"] {
  cursor: progress;
  opacity: 0.6;
}
```

Состояние ставится до событий `fetchit:after`, `fetchit:success` и `fetchit:error` и остаётся, даже если их отменить. Если данные [больше пределов сервера](/components/fetchit/examples/scenarios/files#ogranicheniya-servera), сразу ставится `error`, без `sending`. Сброс формы убирает состояние, а очистка полей после успеха оставляет `success`.

Параметры сниппета `&formState=0` и `&ariaBusy=0` выключают атрибуты для формы. `aria-busy` стоит выключить, если CSS-фреймворк рисует спиннер на любом элементе с `[aria-busy="true"]` и он появляется поверх всей формы. Так делают Pico CSS 1 и 2.0.

## `data-error`

Контейнер текста ошибки поля. Значение совпадает с `name` поля.

```html
<input type="text" name="username">
<span data-error="username"></span>
```

Для имён вида `name[]` подойдут и `data-error="name"`, и `data-error="name[]"`. Скрипт ищет оба варианта.

Текст ошибки пишется в `textContent` после очистки HTML. Пустые и пробельные сообщения игнорируются.

## `data-custom`

Класс из `fetchit.frontend.custom.invalid.class` вешается не на input, а на элемент с `data-custom="имя_поля"` (часто обёртка).

```html
<div class="input-parent" data-custom="password">
  <input type="password" name="password">
</div>
```

## `data-success` и `data-validation-error`

Сообщения уровня формы (не поля). AJAX заполняет их через `setFormMessage()`:

| Атрибут | Когда показывается |
| --- | --- |
| `data-success` | ответ с `success: true`, текст из `message` |
| `data-validation-error` | ответ с `success: false`, текст из `message` |

Плейсхолдеры FormIt вроде `[[+fi.successMessage]]` работают при обычном POST с перезагрузкой. Для AJAX нужны именно эти атрибуты. Иначе сообщение успеха или ошибки формы на клиенте не появится.

Пример из чанка пакета:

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

Перед новым submit оба блока очищаются. При `clearFieldsOnSuccess` и `reset` формы сообщения успеха можно сохранить (скрипт ставит флаг на время reset).

## Доступность ошибок

С версии 4.1.0 скрипт сообщает об ошибках пользователям программ экранного доступа:

- После ответа с ошибками фокус переходит на первое поле с ошибкой. Скрытые поля пропускаются. Если посетитель за время отправки ушёл из формы или обработчик отменил `fetchit:after` или `fetchit:error`, фокус остаётся на месте.
- Поле с ошибкой ссылается на свой `data-error` через `aria-describedby`. Если у элемента нет `id`, скрипт его создаёт. Связь убирается вместе с ошибкой, а те `id`, которые вы прописали в `aria-describedby` сами, остаются.
- `data-validation-error` получает `role="alert"`, а `data-success` получает `role="status"`, если своей роли у элемента нет. Некоторые программы не объявляют `status`, который до этого был скрыт, поэтому в чанке пакета у обоих блоков стоит `role="alert"`.

Если сайт управляет фокусом сам, выключите первое параметром сниппета `&focusError=0`.

Ставьте `data-error` после `<label>`, а не внутри него. Внутри текст ошибки становится ещё и частью названия поля, и его читают дважды:

```html
<label>E-mail
  <input type="email" name="email">
</label>
<span data-error="email"></span>
```
