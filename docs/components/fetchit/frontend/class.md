---
title: Класс FetchIt
description: "Статические свойства и методы FetchIt: forms, instances, Message, observe, init, create, createNotifier, sanitizeHTML и строгий Content-Security-Policy"
---

# Класс FetchIt

Глобальный класс объявлен в скрипте компонента. Плагин подключает файл в `<head>` с `defer`, чтобы не блокировать разбор страницы. Имя класса задаёт настройка `fetchit.frontend.js.classname`.

Типы для TypeScript: [`fetchit.d.ts`](/components/fetchit/frontend/typescript).

## FetchIt.forms

- Тип: `HTMLFormElement[]`

Все формы, для которых создан экземпляр. Форма, убранная со страницы, из списка уходит.

## FetchIt.instances

- Тип: `Map`

Ключ: элемент формы, значение: экземпляр.

```js
const form = document.querySelector('#form')
const fetchit = FetchIt.instances.get(form)
```

## FetchIt.Message

- Тип: `object` (не объявлен по умолчанию)

Экземпляры вызывают методы, если они есть: `before`, `after`, `success`, `error`, `reset`. Так подключают уведомления без правки ядра.

```js
FetchIt.Message = {
  before() {
    // Перед отправкой формы
  },
  after(message) {
    // Пришёл ответ FetchIt
  },
  success(message) {
    // Форма принята
  },
  error(message) {
    // Форма отклонена или не отправилась
  },
  reset() {
    // Форму сбросили
  },
}
```

`after`, `success` и `error` получают строку `message` из ответа сервера — пустую, если обрабатывающий сниппет сообщения не прислал. Хуки вызываются перед событием того же момента (кроме `reset`: он после `fetchit:reset`), так что отмена события их не отменяет. Исключение в хуке пишется в консоль с его именем и не мешает обработать ответ формы.

::: warning
`before` вызывается до `fetchit:before`, то есть до клиентской валидации. Если она отменит отправку, `after` не придёт, — поэтому спиннер или блокировку кнопки в `before` не включайте. Как сделать индикатор отправки: [пример](/components/fetchit/examples/scenarios/loading).
:::

`FetchIt` появляется, когда отработал отложенный `fetchit.js`, поэтому `FetchIt.Message` задавайте из отложенного скрипта, подключённого после него, или по `DOMContentLoaded`.

Если включена настройка `fetchit.frontend.default.notifier`, а `Message` не задан, при запуске форм подставятся [встроенные уведомления](/components/fetchit/examples/notifications/#vstroennye-uvedomleniya). Если в вашем `Message` нет ни `success`, ни `error`, они добавятся к нему — при условии, что `Message` задан до `DOMContentLoaded`: в отложенном скрипте, а не в своём обработчике `DOMContentLoaded`.

Готовые примеры: [уведомления](/components/fetchit/examples/notifications/).

## FetchIt.createNotifier(options)

Встроенные уведомления как объект для `FetchIt.Message` — например, чтобы включить их без системной настройки или с другими параметрами:

```js
FetchIt.Message = FetchIt.createNotifier({ closeLabel: 'Закрыть', duration: 4000 })
```

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `closeLabel` | `Close` | Подпись кнопки закрытия |
| `duration` | `6000` | Сколько миллисекунд держится уведомление; `0` — пока не закроют |

## FetchIt.observe(options)

С версии 4.1.0. Запускает формы страницы и следит за ней: вставленные позже формы получают экземпляр, у убранных вызывается [`destroy()`](/components/fetchit/frontend/instance#destroy). Скрипт вызывает метод сам по `DOMContentLoaded`, повторный вызов только применяет параметры:

| Параметр | Описание |
| --- | --- |
| `defaultNotifier` | Показывать ответы встроенными уведомлениями |
| `notifierCloseLabel` | Подпись кнопки закрытия уведомления |

Форма с испорченным конфигом или та, что не смогла запуститься, отправляется обычным способом, а причина пишется в консоль. На остальные формы это не влияет.

## FetchIt.init(root)

С версии 4.1.0. Сразу запускает формы внутри `root` (по умолчанию `document`), включая сам `root`. Нужен, если экземпляр понадобился сразу после вставки формы: [Формы, загруженные позже](/components/fetchit/snippets/fetchit#formy-zagruzhennye-pozzhe).

```js
container.append(form)
FetchIt.init(form)
FetchIt.instances.get(form).setError('email', 'Проверьте адрес')
```

## FetchIt.create(config)

Создаёт экземпляры для форм с ключом `config.action`, а затем вызывает `observe()`. Если ни одна форма не подошла, в консоли будет предупреждение.

В FetchIt 4.0 этим методом запускались все формы. С версии 4.1.0 его вызывают страницы, которые попали в кеш ещё с FetchIt 4.0. Ещё он нужен своему классу из `fetchit.frontend.js.classname`:

- класс со своим `create()` получает по одному вызову `create(config)` на каждый ключ формы, как в 4.0, а затем `observe()`;
- свой скрипт без `observe()` получает только вызовы `create()`, для форм, которые есть на странице при загрузке.

## FetchIt.events

Имена событий (`before`, `success`, `retry`, `progress` и остальные). Удобно при наследовании.

## FetchIt.notify(hook, message)

Вызывает хук `FetchIt.Message`, если он есть. Исключение в хуке пишется в консоль.

## FetchIt.isResponse(value)

`true`, если значение похоже на ответ FetchIt: объект с булевым `success`. Так скрипт отличает ответ компонента от страницы с ошибкой PHP или ответа файрвола.

## FetchIt.sanitizeHTML(str)

Убирает HTML-теги из строки. Им пользуются `setError` и `setFormMessage`.

## FetchIt.hasErrorMessage(message)

`true`, если после очистки и trim сообщение непустое. Пустые и пробельные ошибки с сервера не рисуются на полях.

## FetchIt.tokenField / FetchIt.powField

Имена служебных полей [защиты от спама](/components/fetchit/protection): `fetchit_token` и `fetchit_pow`.

## FetchIt.defaultRequestErrorMessage

Запасной текст на случай, когда форма не отправилась (сеть недоступна, ответ пришёл не от FetchIt), а в конфиге формы сообщения нет — например, страница попала в кеш ещё до обновления компонента. Обычно посетитель видит `fetchit_err_request` из лексикона.

## Content-Security-Policy

С версии 4.1.0 формы работают и при политике без `'unsafe-inline'` в `script-src`. FetchIt не добавляет на страницу встроенный код: параметры лежат в `<meta name="fetchit">`, а `fetchit.js` запускает формы сам. Политика должна разрешать:

- файл скрипта: по адресу (`'self'`) или по `nonce`, который на тег ставит сайт. Свой `nonce` FetchIt не добавляет;
- с [капчей](/components/fetchit/protection#kapcha) ещё и то, что нужно её сервису.

Если в настройках `fetchit.frontend.js.classname` или `fetchit.frontend.js` указаны свой класс или свой файл, на странице остаётся встроенный скрипт, который запускает формы. Когда политика его блокирует:

- свой класс запустит штатный `fetchit.js`, но класс должен быть свойством `window`:

  ```js
  class Forms extends FetchIt {
    // …
  }

  window.Forms = Forms
  ```

- свой файл, который заменяет `fetchit.js`, должен запустить формы сам.

Поле-ловушка [защиты](/components/fetchit/protection) остаётся скрытым и при политике без `'unsafe-inline'` в `style-src`. Стиль, который прячет поле, браузер в этом случае блокирует. Поэтому сначала его скрывает атрибут `hidden`, а затем `fetchit.js` при запуске формы применяет заблокированный стиль сам.

::: warning
Атрибут `hidden` не сработает, если стили сайта задают `display` всем `div` в форме, например `form div { display: flex }`. Тогда при такой политике посетитель видит поле, пока `fetchit.js` не запустит форму. Без JavaScript или со своим скриптом вместо `fetchit.js` поле видно всё время, а форма того, кто его заполнит, не обрабатывается, хотя в ответ приходит сообщение об успехе. Добавьте в стили сайта правило:

```css
[hidden] {
  display: none !important;
}
```

:::

О стилях уведомлений при строгой политике: [Встроенные уведомления](/components/fetchit/examples/notifications/#vstroennye-uvedomleniya).

## Когда класс уже есть

Файловый скрипт с `defer` выполняется после разбора документа. К моменту вашего `defer`-файла `FetchIt` уже доступен, если тег идёт после скрипта компонента.

Инлайн без `defer`:

```js
document.addEventListener('DOMContentLoaded', () => {
  console.log(typeof FetchIt)
})
```
