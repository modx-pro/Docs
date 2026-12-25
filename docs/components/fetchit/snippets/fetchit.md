---
title: Сниппет FetchIt
description: Параметры сниппета FetchIt, FormIt, переход после отправки, таймаут и повторы, формы через AJAX, файлы и property set
---

# Сниппет FetchIt

Сниппет выводит чанк формы, сохраняет параметры вызова под ключом action и регистрирует фронтенд-скрипт. При отправке `action.php` поднимает эти параметры, проверяет [защиту](/components/fetchit/protection) и запускает сниппет из `snippet` (по умолчанию FormIt).

## Параметры

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `form` | `tpl.FetchIt.example` | Чанк с разметкой формы. С pdoTools можно `@FILE`, `@INLINE` и Fenom |
| `snippet` | `FormIt` | Обработчик. Можно `FormIt@PropertySet` |
| `actionUrl` | `[[+assetsUrl]]action.php` | URL коннектора |
| `clearFieldsOnSuccess` | `1` | Очистить поля после успешного AJAX-ответа |
| `formState` | `1` | С версии 4.1.0. Выводить [состояние отправки](/components/fetchit/selectors#data-fetchit-state-i-aria-busy) в `data-fetchit-state` формы |
| `ariaBusy` | `1` | С версии 4.1.0. Ставить форме `aria-busy="true"`, пока она отправляется |
| `focusError` | `1` | С версии 4.1.0. Переводить фокус на первое поле с ошибкой, см. [Доступность ошибок](/components/fetchit/selectors#dostupnost-oshibok) |
| `redirectTo` | | С версии 4.1.0. Куда [перейти после успешной отправки](#perehod-posle-otpravki): ID ресурса или адрес. Для FormIt это параметр его хука `redirect` |
| `redirectParams` | | С версии 4.1.0. Параметры адреса `redirectTo`, JSON-объект |
| `timeout` | `0` | С версии 4.1.0. Сколько секунд ждать ответа на одну попытку, `0` означает «без ограничения», см. [Таймаут и повторы](#taymaut-i-povtory) |
| `retries` | `0` | С версии 4.1.0. Сколько раз повторить отправку, если ответа нет, от `0` до `5` |

Остальные параметры уходят в указанный сниппет. Для FormIt это привычные `hooks`, `validate`, `emailTo`, `validationErrorMessage`, `successMessage`, `placeholderPrefix` и т.д.

`successMessage` при AJAX попадает в `message` ответа и в `[data-success]`.

## Пример

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &hooks=`email`
  &emailSubject=`Тема письма`
  &emailTo=`info@domain.com`
  &validate=`name:required,email:required`
  &validationErrorMessage=`В форме содержатся ошибки!`
  &successMessage=`Сообщение успешно отправлено!`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'hooks' => 'email',
  'emailSubject' => 'Тема письма',
  'emailTo' => 'info@domain.com',
  'validate' => 'name:required,email:required',
  'validationErrorMessage' => 'В форме содержатся ошибки!',
  'successMessage' => 'Сообщение успешно отправлено!',
]}
```

:::

## Переход после отправки

С версии 4.1.0 FetchIt сам переводит посетителя на другую страницу после успешной отправки.

С FormIt работает его хук `redirect`, как и при обычной отправке:

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &hooks=`email,redirect`
  &emailTo=`info@domain.com`
  &redirectTo=`15`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'hooks' => 'email,redirect',
  'emailTo' => 'info@domain.com',
  'redirectTo' => 15,
]}
```

:::

Для [своего сниппета](/components/fetchit/snippets/custom) хук не нужен, хватит параметров `redirectTo` и `redirectParams`:

::: code-group

```modx
[[!FetchIt?
  &snippet=`MySnippet`
  &form=`myForm.tpl`
  &redirectTo=`15`
  &redirectParams=`{"from":"callback"}`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'snippet' => 'MySnippet',
  'form' => 'myForm.tpl',
  'redirectTo' => 15,
  'redirectParams' => '{"from":"callback"}',
]}
```

:::

Вместо ID ресурса можно указать адрес. Путь без домена считается от адреса сайта (`site_url`).

Свой сниппет может и сам вызвать `$modx->sendRedirect()`: до браузера это дойдёт успешным ответом с адресом перехода.

Скрипт переходит после события [`fetchit:success`](/components/fetchit/frontend/events#fetchitsuccess), адрес лежит в `event.detail.redirect`. Как показать сообщение перед переходом или отменить его: [Переход на другую страницу](/components/fetchit/examples/scenarios/redirect).

Без JavaScript `redirectTo` своего сниппета не действует: посетитель останется на странице с формой.

## Таймаут и повторы

С версии 4.1.0 отправку можно сделать устойчивой к плохой связи. По умолчанию оба параметра выключены.

::: code-group

```modx
[[!FetchIt?
  &form=`myForm.tpl`
  &timeout=`15`
  &retries=`2`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'form' => 'myForm.tpl',
  'timeout' => 15,
  'retries' => 2,
]}
```

:::

- `timeout` ограничивает ожидание одной попытки в секундах, вместе с загрузкой файлов и чтением ответа. Для больших файлов задавайте его с запасом.
- `retries` повторяет отправку после сетевой ошибки, таймаута или ответа 502, 503 и 504 от прокси. Паузы между попытками 1, 2 и 4 секунды, дальше по 8. Ответ FetchIt, в том числе с ошибками полей, не повторяется.

Повтор не обрабатывает форму второй раз. У каждой отправки есть ключ (заголовок `X-FetchIt-Submission`), и сервер час хранит ответ на неё в [хранилище защиты](/components/fetchit/protection#hranilishche). Если форма дошла, а ответ потерялся, повтор получит тот же ответ. Если первая попытка ещё обрабатывается, сервер отвечает кодом 409 с сообщением `fetchit_err_pending`, и скрипт ждёт следующей попытки.

::: warning
Если в хранилище нельзя записать, форма обрабатывается без ключа, и повтор может обработать её ещё раз. Причина пишется в журнал MODX.
:::

Когда время последней попытки вышло, посетитель видит `fetchit_err_timeout`: возможно, форма уже отправлена. Если он отправит её ещё раз с теми же данными, она уйдёт с прежним ключом и дважды не обработается. Это работает только с `retries` больше нуля. Изменённая или сброшенная форма считается новой отправкой.

Перед каждым повтором приходит событие [`fetchit:retry`](/components/fetchit/frontend/events#fetchitretry), повтор можно отменить.

## Формы, загруженные позже

С версии 4.1.0 FetchIt подхватывает формы, которые появились на странице после загрузки: модалку через AJAX, список pdoPage, результаты mFilter2. У каждой формы свой конфиг в атрибуте `data-fetchit-config`, поэтому дополнительный код не нужен. Форму, убранную со страницы, скрипт забывает.

HTML формы должен приходить из некэшированного вызова `[[!FetchIt]]`, чтобы у неё был свой токен.

Если на самой странице формы FetchIt нет и она появится позже, скрипт нужно подключить отдельно, сниппетом `FetchItScript`. Параметров у него нет:

::: code-group

```modx
[[!FetchItScript]]
```

```fenom
{'!FetchItScript' | snippet}
```

:::

Поставьте вызов в разметку шаблона, а не внутрь атрибута. Кэшированный `[[FetchItScript]]` тоже работает: он оставляет в странице метку `<!--FetchItScript-->`, плагин при каждом просмотре подключает по ней скрипт, а саму метку убирает. Если другой плагин вырезает HTML-комментарии, он должен срабатывать после плагина FetchIt, у которого на `OnWebPagePrerender` приоритет `-10`.

Форму, вставленную вашим кодом, скрипт подхватит через мгновение. Если экземпляр нужен сразу, вызовите [`FetchIt.init()`](/components/fetchit/frontend/class#fetchitinitroot):

```js
const response = await fetch('/callback-form')
modal.innerHTML = await response.text()
FetchIt.init(modal)

const fetchit = FetchIt.instances.get(modal.querySelector('form'))
```

## FormIt и reCAPTCHA

Ошибки `recaptcha`, `recaptchav2_error`, `recaptchav3_error` из FormIt в AJAX-ответе схлопываются в один ключ `data.recaptcha`. В разметке используйте `data-error="recaptcha"`. После успеха клиент вызывает `grecaptcha.reset()`, если виджет на странице есть.

::: warning
reCAPTCHA из FormIt 5.2 получает ответ через `formit.js`, который в формах FetchIt отключается вместе с AJAX-режимом FormIt. Для таких форм включайте капчу настройкой [`fetchit.captcha`](/components/fetchit/protection#kapcha).
:::

## FormIt и property set

::: code-group

```modx
[[!FetchIt?
  &snippet=`FormIt@ContactForm`
  &form=`tpl.contact`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'snippet' => 'FormIt@ContactForm',
  'form' => 'tpl.contact',
]}
```

:::

Параметры property set сливаются с вызовом. Явные параметры FetchIt имеют приоритет при подготовке `$scriptProperties` для сниппета.

## Файлы и контекст

Клиент шлёт `FormData` (включая файлы) на `actionUrl` с заголовком `X-FetchIt-Action`. В тело добавляется `pageId`: ID ресурса, с которого вызван сниппет. Для фрагмента, загруженного в другую страницу, это ресурс фрагмента. Форма обрабатывается в контексте этого ресурса.

С версии 4.1.0 коннектор берёт только страницу, которую посетитель может открыть. Если она не опубликована, удалена или закрыта политиками доступа, форма обрабатывается в контексте `web` без ресурса.

Пустой POST на `action.php` без action ведёт на стартовую страницу сайта.

## Служебные поля

Сразу после тега формы сниппет добавляет скрытые поля [защиты от спама](/components/fetchit/protection): токен и поле-ловушку. Решение proof-of-work и ответ капчи скрипт дописывает при отправке. Из `$_POST` они убираются до FormIt или вашего сниппета, так что в письма и в `fields` они не попадают.

Сниппет также сам ставит форме `method="post"` и атрибуты `data-fetchit` и `data-fetchit-config`, заменяя свои значения этих атрибутов.

## Где хранятся параметры action

Ключ action: md5 от параметров вызова. Свойства пишутся в `$_SESSION['FetchIt'][$action]` или, если сессии нет, в cache `fetchit/props_*` на час. Сессия хранит 50 последних показанных форм. Если сессии на фронте отключены или кэш чистят агрессивно, ответ может быть `fetchit_err_action_nf`. Проверьте сессии и TTL кэша, а для страниц из полностраничного кеша включите [`fetchit.page_cache`](/components/fetchit/protection#kesh-vsey-stranicy).

## Чанк без pdoTools

Если pdoTools установлен, чанк рендерится через него. Иначе используется `modX::getChunk`.
