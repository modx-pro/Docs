---
title: Переход на FetchIt 4
description: Один пакет вместо линий 1.x и 3.x, прежний API на MODX 2 и 3 и что может задеть ваш код
---

# Переход на FetchIt 4

FetchIt 1.x был пакетом для MODX 2, FetchIt 3.x — пакетом для MODX 3. FetchIt 4 заменяет оба: один пакет ставится и на MODX 2.8, и на MODX 3, поверх уже установленной версии через Менеджер пакетов. Системные настройки и чанки при обновлении остаются как есть.

::: warning
Сниппет и плагин FetchIt при обновлении заменяются вместе с параметрами сниппета по умолчанию, так что правки в их коде и параметрах пропадут. Вызовы сниппета на страницах менять не нужно.
:::

## Прежний API работает

- В своих сниппетах берите FetchIt так: `$FetchIt = FetchIt::service($modx);`. Вызовы из 1.x (`$modx->getService('fetchit', 'FetchIt', MODX_CORE_PATH . 'components/fetchit/model/')`) и из 3.x (`$modx->services->get('FetchIt')`, только на MODX 3) возвращают тот же объект.
- Класс `FetchIt\FetchIt` из 3.x — тот же класс, `instanceof \FetchIt\FetchIt` работает. `get_class()` теперь возвращает `FetchIt`.
- `storeActionProperties()` / `loadActionProperties()` и их имена из 3.x `saveActionProperties()` / `getActionProperties()`.
- Чанки через pdoTools (Fenom, `@FILE`) — и на MODX 2, и на MODX 3.

## Что может задеть ваш код

- В форму добавляются служебные поля [защиты](/components/fetchit/protection). Свой JS вместо встроенного должен отправлять токен — см. [Свой JavaScript вместо встроенного скрипта](/components/fetchit/protection#svoy-javascript-vmesto-vstroennogo).
- Настройка `fetchit.frontend.default.notifier` больше не подключает Notyf, а показывает [встроенные уведомления](/components/fetchit/examples/notifications/#vstroennye-uvedomleniya). Стили для `.notyf__toast` и вызовы `new Notyf()` нужно поменять или подключить Notyf самостоятельно.
- `fetchit:error` срабатывает и при сбое запроса: тогда `detail.response` равен `null`, а причина лежит в `detail.error`.
- Обрабатывающий сниппет получает в `fields` только отправленную форму: поля из `$_POST` и файлы из `$_FILES`. Раньше приходил `$_REQUEST`, и в нём были ещё GET-параметры и cookies.
- `fetchit:success` можно отменить: `event.preventDefault()` оставит поля заполненными.
- Повторная отправка, пока идёт запрос, игнорируется.
- `method` и `data-fetchit` ставятся последними атрибутами тега формы.

## С 4.0 на 4.1

Вызовы сниппета и чанки менять не нужно. Страницы, которые попали в кеш ещё с FetchIt 4.0, продолжают работать. Поведение форм изменилось.

### Что заметит посетитель

- **Фокус на ошибке.** После ответа с ошибками фокус переходит на первое поле с ошибкой. Это можно выключить параметром `&focusError=0`. Подробнее: [Доступность ошибок](/components/fetchit/selectors#dostupnost-oshibok).
- **Спиннер.** На время отправки у формы появляется атрибут `aria-busy`. Если ваш CSS-фреймворк рисует по нему спиннер поверх формы, поставьте параметр `&ariaBusy=0`.
- **Большие файлы.** Форма с файлом больше `upload_max_filesize` не отправляется, и посетитель сразу видит ошибку. Раньше такой файл доходил до сниппета пустым.
- **Ошибки FormIt.** Теперь показывается и ошибка в поле, которого нет в отправленных данных. Так бывает, если не отмечен обязательный чекбокс. Раньше посетитель видел сообщение об успехе.

### Свой JavaScript

- **События.** Они отправляются на самой форме и [всплывают](/components/fetchit/frontend/events). Обработчики на `document` работают как раньше, но в `event.target` теперь обычно форма.
- **Пересылка событий.** Если ваш код пересылал события с `document` на форму, уберите его. Обработчик формы сработает дважды, а пересылка со всплытием зациклится.
- **Файлы.** Формы с файлами отправляются через `XMLHttpRequest`. Код, который оборачивает `window.fetch`, их не увидит.
- **Свой класс.** Если он заменяет встроенный под именем `FetchIt`, присвойте его `window.FetchIt`. О классах с методом `create()` написано в разделе [FetchIt.create()](/components/fetchit/frontend/class#fetchitcreateconfig).

### Сервер

- **Поля формы.** В `fields` попадают имя и значение нажатой кнопки. При отправке без JavaScript там есть ещё и файлы.
- **Порядок плагинов.** Плагин FetchIt на `OnWebPagePrerender` работает с приоритетом `-10`. Он срабатывает раньше плагинов, которые сжимают страницу.
- **Лимит отправок.** Счётчики один раз начнутся заново.

### Что стоит поправить

- Чанки при обновлении не меняются. Если `data-error` в ваших формах стоит внутри `<label>`, вынесите его наружу.
- Если политика сайта запрещает встроенные стили, очистите кеш страниц. На страницах из старого кеша посетители без JavaScript увидят [поле-ловушку](/components/fetchit/frontend/class#pole-lovushka).

## После обновления

- Проверьте страницы с формами, которые кешируются на стороне сервера или CDN. Исключите их из кеша или включите настройку `fetchit.page_cache`. Подробнее: [Кеш всей страницы](/components/fetchit/protection#kesh-vsey-stranicy).
- На сайте для разработки поставьте `fetchit.protection.min_time` и `fetchit.protection.rate_limit` в `0`, чтобы защита не мешала тестам.
- Если на сайте FormIt 5.2 и новее с reCAPTCHA, для форм FetchIt включите капчу через [`fetchit.captcha`](/components/fetchit/protection#kapcha): свой AJAX-режим FormIt в формах FetchIt выключается.

Полный список изменений — в [changelog](https://github.com/GulomovCreative/FetchIt/blob/master/core/components/fetchit/docs/changelog.txt) компонента (на английском), пакеты всех версий — в [релизах на GitHub](https://github.com/GulomovCreative/FetchIt/releases).
