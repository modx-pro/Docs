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
- Обрабатывающий сниппет получает в `fields` только отправленную форму: `$_POST` и файлы из `$_FILES`. Без GET-параметров и cookies — раньше приходил `$_REQUEST`.
- `fetchit:success` можно отменить: `event.preventDefault()` оставит поля заполненными.
- Повторная отправка, пока идёт запрос, игнорируется.
- `method` и `data-fetchit` ставятся последними атрибутами тега формы.

## С 4.0 на 4.1

Вызовы сниппета и чанки менять не нужно, страницы, которые попали в кеш ещё с FetchIt 4.0, продолжают работать. Что изменится в поведении:

- После ответа с ошибками фокус переходит на первое поле с ошибкой. Выключается параметром `&focusError=0`, см. [Доступность ошибок](/components/fetchit/selectors#dostupnost-oshibok).
- У формы появляются `data-fetchit-state` и `aria-busy`. Если фреймворк рисует спиннер на `[aria-busy="true"]`, он может появиться поверх формы: выключите его параметром `&ariaBusy=0`.
- [События](/components/fetchit/frontend/events) отправляются на форме и всплывают. Обработчики на `document` работают как раньше, но в `event.target` теперь обычно форма. Если ваш код сам пересылал события с `document` на форму, уберите его: обработчик формы сработает дважды, а пересылка со всплытием зациклится.
- Форма с файлом больше `upload_max_filesize` не отправляется, посетитель сразу видит ошибку. Раньше такой файл доходил до сниппета пустым.
- Формы с файлами отправляются через `XMLHttpRequest`. Код, который оборачивает `window.fetch`, их не увидит.
- Ошибка FormIt в поле, которого нет в отправленных данных, теперь показывается. Так бывает, если не отмечен обязательный чекбокс. Раньше посетитель видел сообщение об успехе.
- В `fields` попадают имя и значение нажатой кнопки, а при отправке без JavaScript ещё и файлы.
- Класс, который заменяет встроенный под именем `FetchIt`, нужно присвоить `window.FetchIt`. О своих классах с методом `create()`: [FetchIt.create()](/components/fetchit/frontend/class#fetchitcreateconfig).
- Плагин FetchIt на `OnWebPagePrerender` работает с приоритетом `-10`, раньше плагинов, которые сжимают страницу.
- Счётчики лимита отправок один раз начнутся заново.
- Если политика сайта запрещает встроенные стили (`style-src` без `'unsafe-inline'`), очистите кеш страниц: на страницах из старого кеша [поле-ловушка](/components/fetchit/frontend/class#content-security-policy) видно посетителям без JavaScript.

Чанки при обновлении не меняются. Если `data-error` в ваших формах стоит внутри `<label>`, вынесите его наружу.

## После обновления

- Проверьте страницы с формами, которые кешируются на стороне сервера или CDN: исключите их из кеша или включите `fetchit.page_cache`, см. [Кеш всей страницы](/components/fetchit/protection#kesh-vsey-stranicy).
- На сайте для разработки поставьте `fetchit.protection.min_time` и `fetchit.protection.rate_limit` в `0`, чтобы защита не мешала тестам.
- Если на сайте FormIt 5.2 и новее с reCAPTCHA, для форм FetchIt включите капчу через [`fetchit.captcha`](/components/fetchit/protection#kapcha): свой AJAX-режим FormIt в формах FetchIt выключается.

Полный список изменений — в [changelog](https://github.com/GulomovCreative/FetchIt/blob/master/core/components/fetchit/docs/changelog.txt) компонента (на английском), пакеты всех версий — в [релизах на GitHub](https://github.com/GulomovCreative/FetchIt/releases).
