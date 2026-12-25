---
title: Селекторы
description: Атрибуты разметки, по которым FetchIt находит форму, показывает её состояние, выводит ошибки и сообщения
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

С версии 4.1.0 рядом стоит атрибут `data-fetchit-config`. В нём лежит конфиг формы в JSON. По нему скрипт запускает и те формы, которые появились [после загрузки страницы](/components/fetchit/snippets/fetchit#formy-zagruzhennye-pozzhe).

Ещё сниппет всегда ставит форме `method="post"`. Все три атрибута идут последними в теге формы.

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

Что ещё нужно знать о состоянии:

- Оно ставится раньше, чем приходят события об ответе. Если обработчик отменит событие, состояние останется.
- Когда данные [больше пределов сервера](/components/fetchit/examples/scenarios/files#ogranicheniya-servera), форма не отправляется, и состояние сразу становится `error`.
- Сброс формы убирает состояние. Очистка полей после успеха его не меняет.

Атрибуты можно выключить для отдельной формы. За это отвечают параметры сниппета `&formState=0` и `&ariaBusy=0`.

::: tip Спиннер поверх всей формы
Некоторые CSS-фреймворки рисуют спиннер на любом элементе с `aria-busy="true"`. Так делают Pico CSS 1 и 2.0. Если спиннер накрывает форму, выключите для неё `aria-busy`.
:::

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

С версии 4.1.0 скрипт помогает найти ошибку тем, кто пользуется программой экранного доступа.

### Фокус на первой ошибке

После ответа с ошибками фокус переходит на первое поле с ошибкой. Скрытые поля пропускаются. Фокус остаётся на месте, если:

- посетитель ушёл из формы, пока она отправлялась;
- обработчик отменил `fetchit:after` или `fetchit:error`.

Если сайт управляет фокусом сам, выключите это поведение параметром сниппета `&focusError=0`.

### Роли сообщений

Скрипт задаёт роль блокам с сообщением формы, если своей роли у них нет:

| Блок | Роль |
| --- | --- |
| `data-validation-error` | `alert` |
| `data-success` | `status` |

Некоторые программы не объявляют элемент с ролью `status`, если до этого он был скрыт. Поэтому в чанке пакета у обоих блоков стоит `role="alert"`.

### Связь поля с ошибкой

Скрипт связывает поле с текстом ошибки через `aria-describedby`. Если у элемента с ошибкой нет `id`, скрипт его создаст. Вместе с ошибкой исчезает и связь. Значения, которые вы прописали в `aria-describedby` сами, остаются.

Ставьте `data-error` после `<label>`. Внутри `<label>` текст ошибки становится частью названия поля, и программа читает его дважды.

```html
<label>E-mail
  <input type="email" name="email">
</label>
<span data-error="email"></span>
```
