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
| `focusError` | `1` | С версии 4.1.0. Переводить фокус [на первое поле с ошибкой](/components/fetchit/selectors#dostupnost-oshibok) |
| `redirectTo` | | С версии 4.1.0. ID ресурса или адрес, [который откроется после успешной отправки](#perehod-posle-otpravki). Для FormIt это параметр его хука `redirect` |
| `redirectParams` | | С версии 4.1.0. JSON-объект с параметрами для адреса из `redirectTo` |
| `timeout` | `0` | С версии 4.1.0. Сколько секунд [ждать ответа](#taymaut-i-povtory) на одну попытку. `0` означает «без ограничения» |
| `retries` | `0` | С версии 4.1.0. Сколько раз [повторить отправку](#taymaut-i-povtory), если ответа нет: от `0` до `5` |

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

Вместо ID ресурса можно указать адрес. Путь без домена считается от адреса сайта из настройки `site_url`.

Свой сниппет может открыть другую страницу и сам, вызовом `$modx->sendRedirect()`. Браузер получит успешный ответ с адресом перехода.

Страница меняется после события [`fetchit:success`](/components/fetchit/frontend/events#fetchitsuccess). В обработчике можно сначала показать сообщение или отменить переход. Примеры есть в сценарии [Переход на другую страницу](/components/fetchit/examples/scenarios/redirect).

::: warning
Без JavaScript параметр `redirectTo` своего сниппета не действует. Посетитель останется на странице с формой.
:::

## Таймаут и повторы

С версии 4.1.0 можно ограничить время ожидания ответа и повторять отправку при плохой связи. По умолчанию оба параметра выключены.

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

### Сколько ждать ответа

Параметр `timeout` задаёт, сколько секунд ждать ответа на одну попытку. В это время входят загрузка файлов и чтение ответа. Для больших файлов задавайте его с запасом.

Если вышло время последней попытки, посетитель видит сообщение `fetchit_err_timeout`. Оно предупреждает, что форма, возможно, уже отправлена.

### Когда отправка повторяется

Параметр `retries` задаёт число повторов. Форма отправляется ещё раз, если:

- произошла сетевая ошибка;
- вышло время ожидания;
- прокси ответил кодом 502, 503 или 504.

Ответ с ошибками полей не повторяется: форма дошла, и FetchIt её обработал.

Паузы между попытками растут: 1, 2 и 4 секунды, дальше по 8. Перед каждым повтором приходит событие [`fetchit:retry`](/components/fetchit/frontend/events#fetchitretry), в нём повтор можно отменить.

### Почему форма не обработается дважды

У каждой отправки есть ключ. Скрипт передаёт его в заголовке `X-FetchIt-Submission`, а сервер час хранит ответ в [хранилище защиты](/components/fetchit/protection#hranilishche). Поэтому повтор безопасен:

- Если форма дошла, а ответ потерялся, повтор получит тот же ответ.
- Если первая попытка ещё обрабатывается, сервер ответит кодом 409 с сообщением `fetchit_err_pending`. Скрипт подождёт следующей попытки.

Ключ работает и тогда, когда попытки закончились и посетитель сам отправил форму ещё раз. С теми же данными она уйдёт с прежним ключом. Если посетитель изменил или сбросил форму, это новая отправка.

Ключ есть, только когда `retries` больше нуля.

::: warning
Если в хранилище нельзя записать, форма обрабатывается без ключа. Повтор тогда может обработать её ещё раз. Причина пишется в журнал MODX.
:::

## Формы, загруженные позже

С версии 4.1.0 форма может появиться на странице уже после загрузки. Например:

- в модальном окне, которое загружается через AJAX;
- в списке pdoPage;
- в результатах mFilter2.

Дополнительный код для этого не нужен: у каждой формы есть свой конфиг в атрибуте `data-fetchit-config`. Когда форму убирают со страницы, скрипт о ней забывает.

::: warning
Выводите такую форму некэшированным вызовом `[[!FetchIt]]`. Тогда у неё будет свой токен.
:::

### Если на странице пока нет форм

Скрипт FetchIt подключается к странице вместе с формой. Если форма появится только позже, подключите его сниппетом `FetchItScript`. Параметров у него нет:

::: code-group

```modx
[[!FetchItScript]]
```

```fenom
{'!FetchItScript' | snippet}
```

:::

Поставьте вызов в разметку шаблона, а не внутрь атрибута.

Кэшированный вызов `[[FetchItScript]]` тоже работает. Он оставляет в странице метку `<!--FetchItScript-->`. При каждом просмотре плагин FetchIt находит метку, подключает скрипт и удаляет метку.

::: warning
Метка пропадёт, если другой плагин вырезает HTML-комментарии раньше FetchIt. У плагина FetchIt на событии `OnWebPagePrerender` приоритет `-10`. Другой плагин должен срабатывать после него.
:::

### Если экземпляр нужен сразу

Форму, которую вставил ваш код, скрипт подхватит через мгновение. Если ждать нельзя, вызовите [`FetchIt.init()`](/components/fetchit/frontend/class#fetchitinitroot):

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

Скрипт отправляет данные формы вместе с файлами на адрес из `actionUrl`. Ключ формы он передаёт в заголовке `X-FetchIt-Action`.

Вместе с данными уходит поле `pageId`. В нём ID ресурса, с которого вызван сниппет, и форма обрабатывается в контексте этого ресурса. Если форму загрузили в другую страницу как фрагмент, это ID ресурса фрагмента.

С версии 4.1.0 сервер берёт только страницу, которую посетитель может открыть. Форма обрабатывается в контексте `web` без ресурса, если страница:

- не опубликована;
- удалена;
- закрыта политиками доступа.

Пустой POST на `action.php` без action ведёт на стартовую страницу сайта.

## Служебные поля

Для [защиты от спама](/components/fetchit/protection) к форме добавляются служебные поля:

- токен и поле-ловушку сниппет ставит сразу после тега формы;
- решение proof-of-work и ответ капчи скрипт дописывает при отправке.

Перед обработкой они убираются из `$_POST`. В письма и в `fields` эти поля не попадают.

Сниппет сам ставит форме `method="post"` и атрибуты `data-fetchit` и `data-fetchit-config`. Если они уже есть в теге, их значения заменяются.

## Где хранятся параметры action

Когда приходит форма, сервер находит параметры её вызова по ключу action. Ключ считается как md5 от этих параметров. Лежат они в одном из двух мест:

| Где | Когда | Сколько хранятся |
| --- | --- | --- |
| `$_SESSION['FetchIt'][$action]` | сессия есть | пока форма среди 50 последних показанных |
| кеш MODX, `fetchit/props_*` | сессии нет | час |

Если параметры не нашлись, посетитель видит сообщение `fetchit_err_action_nf`. Проверьте, что:

- сессии на фронте включены;
- кеш не очищается слишком часто;
- для страниц из полностраничного кеша включена настройка [`fetchit.page_cache`](/components/fetchit/protection#kesh-vsey-stranicy).

## Чанк без pdoTools

Если pdoTools установлен, чанк рендерится через него. Иначе используется `modX::getChunk`.
