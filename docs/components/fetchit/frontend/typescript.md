---
title: TypeScript
description: "Типы FetchIt для сайтов на TypeScript: fetchit.d.ts, detail событий и экземпляры форм"
---

# TypeScript

Типы лежат в `assets/components/fetchit/js/fetchit.d.ts`. Скопируйте файл в проект или сошлитесь на него:

```ts
/// <reference path="../assets/components/fetchit/js/fetchit.d.ts" />

document.addEventListener('fetchit:error', event => {
  // response равен null, если ответа FetchIt нет, причина тогда лежит в error
  if (event.detail.response === null) {
    console.error(event.detail.error)
  }
})

const form = document.querySelector('form')
if (form) {
  FetchIt.instances.get(form)?.setError('email', 'Проверьте адрес')
}
```

В файле описаны класс `FetchIt`, конфиг и экземпляр формы, уведомления и `detail` каждого события. Скрипт компонента проверяется по этому же файлу, поэтому типы не расходятся с кодом.

::: warning
Уберите своё объявление `FetchIt`, если оно было (`declare var FetchIt: any`): два объявления будут конфликтовать.
:::

## Что описано

| Тип | Что это |
| --- | --- |
| `FetchItStatic` | глобальный `FetchIt` со всеми статическими свойствами и методами |
| `FetchItConfig` | конфиг формы, который сниппет пишет в `data-fetchit-config` |
| `FetchItObserveOptions` | параметры `FetchIt.observe()` |
| `FetchItInstance` | экземпляр формы со всеми методами |
| `FetchItResponse` | ответ сервера: `success`, `message`, `data` |
| `FetchItMessage` | хуки уведомлений `before`, `after`, `success`, `error`, `reset` |
| `FetchItNotifierOptions` | параметры `FetchIt.createNotifier()` |
| `FetchItBeforeDetail` и остальные `*Detail` | `detail` каждого события |

Карта событий добавлена в `DocumentEventMap`, а с версии 4.1.0 и в `ElementEventMap`. Поэтому тип `event.detail` известен в обработчике и на `document`, и на самой форме, без приведения типов:

```ts
form.addEventListener('fetchit:success', event => {
  console.log(event.detail.response.message)
})
```
