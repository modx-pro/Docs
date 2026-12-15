---
title: Сниппет pdoPage
description: 'Сниппет pdoPage выводит результаты других сниппетов с разбивкой на страницы.'
---

# pdoPage

Сниппет **pdoPage** выводит результаты других сниппетов с разбивкой на страницы.

На этой странице: [Параметры](#parametry) · [Поддержка Ajax](#podderzhka-ajax) · [Функции обратного вызова](#funkcii-obratnogo-vyzova) · [Примеры](#primery).

![Пример блока пагинации](/components/pdotools/screenshots/pdopage-1.jpg)

Отличия от сниппета *getPage*:

- Два вида пагинации: с пропуском страниц и классическая (зависит от параметра **&pageLimit**).
- Число ссылок на страницы не больше **&pageLimit**. Если страниц меньше, выводятся все страницы.
- Можно указать чанки для вывода при отсутствии ссылок на первую, последнюю, следующую или предыдущую страницу.
- Параметр **&maxLimit** ограничивает выборку пользователя.
- Редирект на первую страницу при отсутствии результатов или некорректном **&page** — только при включённом **&strictMode** (по умолчанию включён).
- По умолчанию работает со сниппетом *pdoResources*.
- Работает через ajax.

![Пример блока пагинации с пропуском страниц](/components/pdotools/screenshots/pdopage-2.jpg)

## Параметры {#parametry}

При вызове *pdoPage* передавайте параметры сниппета для пагинации. Сниппет получает все свойства вызова pdoPage, а также `page`, `limit`, `offset`, `totalVar`, `setTotal` и `request`. По умолчанию pdoPage принимает все параметры [pdoTools](/components/pdotools/general-properties) и собственные параметры:

| Название               | По умолчанию                        | Описание                                                                                                     |
|------------------------|-------------------------------------|--------------------------------------------------------------------------------------------------------------|
| **&plPrefix**          |                                     | Префикс для выставляемых плейсхолдеров                                                                       |
| **&limit**             | `10`                                | Ограничение количества результатов на странице. Должно быть больше 0. В 3.2.0+ перекрывается параметром **&limitOnPage**, если он задан. |
| **&limitOnPage**       | `0`                                 | **Только 3.2.0+ (MODX 3).** Размер страницы пагинации независимо от **&limit**: значение больше `0` перекрывает **&limit** (включая `?limit=` в URL), ограничено **&maxLimit** и передаётся внутреннему элементу как его limit. Общее количество этим не ограничивается: пул выборки задаётся критериями (`&where`, `&parents`, даты). |
| **&maxLimit**          | `100`                               | Максимальный лимит выборки. Перекрывает лимит пользователя из URL.                   |
| **&disableModernPagination** | `0`                         | Отключить современный вид пагинации и использовать классический. |
| **&offset**            | `0`                                 | Пропуск результатов от начала.                                                                               |
| **&page**              | `1`                                 | Номер страницы для вывода. Перекрывается номером пользователя из URL.                         |
| **&pageVarKey**        | `page`                              | Имя переменной для поиска номера страницы в URL.                                                             |
| **&totalVar**          | `page.total`                        | Имя плейсхолдера для сохранения общего количества результатов.                                               |
| **&pageLimit**         | `5`                                 | Количество ссылок на страницы. Продвинутый режим — при **&pageLimit** не меньше 7 и числе страниц больше `pageLimit`.           |
| **&element**           | `pdoResources`                      | Имя сниппета для запуска.                                                                                    |
| **&pageNavVar**        | `page.nav`                          | Имя плейсхолдера для вывода пагинации.                                                                       |
| **&pageCountVar**      | `pageCount`                         | Имя плейсхолдера для вывода количества страниц.                                                              |
| **&pageLinkScheme**    |                                     | Шаблон генерации ссылок на страницы. Позволяет реализовать ЧПУ-пагинацию. См. ниже.                          |
| **&tplPage**           | См. таблицу шаблонов ниже | Чанк оформления обычной ссылки на страницу.                                                                  |
| **&tplPageWrapper**    | См. таблицу шаблонов ниже | Чанк оформления всего блока пагинации, содержит плейсхолдеры страниц.                                        |
| **&tplPageActive**     | См. таблицу шаблонов ниже | Чанк оформления ссылки на текущую страницу.                                                                  |
| **&tplPageFirst**      | См. таблицу шаблонов ниже | Чанк оформления ссылки на первую страницу.                                                                   |
| **&tplPageLast**       | См. таблицу шаблонов ниже | Чанк оформления ссылки на последнюю страницу.                                                                |
| **&tplPagePrev**       | См. таблицу шаблонов ниже | Чанк оформления ссылки на предыдущую страницу.                                                               |
| **&tplPageNext**       | См. таблицу шаблонов ниже | Чанк оформления ссылки на следующую страницу.                                                                |
| **&tplPageSkip**       | См. таблицу шаблонов ниже | Чанк оформления пропущенных страниц при продвинутом режиме отображения (**&pageLimit** >= 7).                |
| **&tplPageFirstEmpty** | См. таблицу шаблонов ниже | Чанк, выводящийся при отсутствии ссылки на первую страницу.                                                  |
| **&tplPageLastEmpty**  | См. таблицу шаблонов ниже | Чанк, выводящийся при отсутствии ссылки на последнюю страницу.                                               |
| **&tplPagePrevEmpty**  | См. таблицу шаблонов ниже | Чанк, выводящийся при отсутствии ссылки на предыдущую страницу.                                              |
| **&tplPageNextEmpty**  | См. таблицу шаблонов ниже | Чанк, выводящийся при отсутствии ссылки на следующую страницу.                                               |
| **&cache**             | `0`                                 | Кэширование результатов работы сниппета.                                                                     |
| **&cacheTime**         | `3600`                              | Время актуальности кэша, в секундах.                                                                         |
| **&cacheAnonymous**    |                                     | Кэшировать результат для анонимных посетителей, даже если **&cache** не включён.                                 |
| **&cache_user**        |                                     | Принудительно задаёт ID посетителя. По умолчанию кэширование учитывает ID посетителя.      |
| **&toPlaceholder**     |                                     | Если не пусто, сниппет сохраняет итоговый вывод в плейсхолдер с этим именем вместо вывода на экран. Служебные данные пагинации остаются в своих плейсхолдерах.              |
| **&showLog**             | `0`                                 | В 3.x — лог в плейсхолдере `[[+pdoPageLog]]`; в 2.x дописывается в HTML (`<pre class="pdoPageLog">`). Нужна сессия mgr. [Подробнее](/components/pdotools/general-properties#showlog). |
| **ajax**               |                                     | Включить поддержку ajax-запросов.                                                                            |
| **ajaxMode**           |                                     | Ajax-пагинация. Доступны 3 режима: "default", "button" и "scroll".                              |
| **ajaxElemWrapper**    | `#pdopage`                          | CSS-селектор элемента-обёртки с результатами и пагинацией.                                                |
| **ajaxElemRows**       | `#pdopage .rows`                    | CSS-селектор элемента с результатами.                                                                     |
| **ajaxElemPagination** | `#pdopage .pagination`              | CSS-селектор элемента с пагинацией.                                                                       |
| **ajaxElemLink**       | `#pdopage .pagination a`            | CSS-селектор ссылки на страницу.                                                                          |
| **ajaxElemMore**       | `#pdopage .btn-more`                | CSS-селектор кнопки загрузки результатов при ajaxMode = button.                                           |
| **ajaxHistory**        |                                     | Сохранять номер страницы в URL при работе в режиме ajax.                                                     |
| **frontend_js**        | `[[+assetsUrl]]js/pdopage.min.js`   | Ссылка на JavaScript для подключения сниппетом.                                                              |
| **frontend_css**       | `[[+assetsUrl]]css/pdopage.min.css` | URL CSS-файла для подключения сниппетом.                                                    |
| **setMeta**            | `1`                                 | Регистрация мета-тега `canonical`, а также мета-тегов со ссылками на предыдущую и следующую страницу.                                       |
| **strictMode**         | `1`                                 | Строгий режим работы. pdoPage делает редиректы при загрузке несуществующих страниц.                          |

Значения в таблице — для 2.x (MODX 2); в 3.x к ним добавлены BEM-классы, см. примечание ниже.

| Шаблон                 | По умолчанию                                                                                                        |
|------------------------|---------------------------------------------------------------------------------------------------------------------|
| **&tplPage**           | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[+pageNo]]</a></li>`                                                              |
| **&tplPageWrapper**    | `@INLINE <ul class="pagination">[[+first]][[+prev]][[+pages]][[+next]][[+last]]</ul>` |
| **&tplPageActive**     | `@INLINE <li class="page-item active"><a class="page-link" href="[[+href]]">[[+pageNo]]</a></li>`                                               |
| **&tplPageFirst**      | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[%pdopage_first]]</a></li>`                                       |
| **&tplPageLast**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[%pdopage_last]]</a></li>`                                        |
| **&tplPagePrev**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">&laquo;</a></li>`                                                  |
| **&tplPageNext**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">&raquo;</a></li>`                                                  |
| **&tplPageSkip**       | `@INLINE <li class="page-item disabled"><span class="page-link">...</span></li>`                                                                |
| **&tplPageFirstEmpty** | `@INLINE <li class="page-item disabled"><span class="page-link">[[%pdopage_first]]</span></li>`                                                  |
| **&tplPageLastEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link">[[%pdopage_last]]</span></li>`                                                   |
| **&tplPagePrevEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link">&laquo;</span></li>`                                                            |
| **&tplPageNextEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link" >&raquo;</span></li>`                                                            |
| **ajaxTplMore**        | `@INLINE <button class="btn btn-primary btn-more">[[%pdopage_more]]</button>`                                       |

Если в конфиге нет ключа `ajaxTplMore`, класс подставляет вариант кнопки с классом `btn-default` вместо `btn-primary`. При вызове через сниппет значение из свойств (`btn-primary`) присутствует всегда.

::: tip 3.2.0+ · MODX 3
В значениях по умолчанию **&tplPage\\*** рядом с прежними классами стоят BEM-классы `pagination__item` и `pagination__link`; у активной ссылки — `pagination__item_active`, у отключённых строк — `pagination__item_disabled`. Прежние классы `page-item`, `page-link`, `active` и `disabled` устаревают и будут удалены в следующем major. В 2.x остаются только прежние классы.
:::

## Плейсхолдеры строки {#row-placeholders}

::: tip 3.1.0+ · MODX 3
У каждого слота пагинации (`tplPage`, `tplPageActive`, `tplPageSkip`, …) доступны флаги `0` / `1`. Отдельные чанки `tpl*` по-прежнему имеют приоритет, если заданы.
:::

| Плейсхолдер | Смысл |
| --- | --- |
| `isFirst` | Номер страницы равен 1 |
| `isLast` | Номер страницы равен числу страниц |
| `isActive` | Текущая страница (не слот пропуска) |
| `isSkip` | Слот многоточия в продвинутом режиме |

### Свойства сниппета в шаблонах пагинации

::: tip 3.1.0+ · MODX 3 и 2.14.0+ · MODX 2
При отрисовке **&tplPageWrapper** pdoPage добавляет свойства вызова сниппета в плейсхолдеры. В этом шаблоне доступны `&limit`, `&element` и произвольные ключи вызова. В чанках отдельных ссылок (`&tplPage` и др.) доступны только `page`, `pageNo`, `href` и флаги строки.
:::

## Совместимые алиасы getPage {#sovmestimye-aliasy-getpage}

Сниппет читает прежние параметры getPage как алиасы собственных: `namespace`, `pageNavTpl` … `pageSkipTpl`, `pageNavScheme` и `cache_expires`. Вызовы getPage с этими параметрами продолжают работать после замены имени сниппета на `pdoPage`.

Дополнительные параметры Ajax:

- `assetsUrl` — базовый URL для `&frontend_css` и `&frontend_js` (подстановка `[[+assetsUrl]]`);
- `frontend_startup_js` и `frontend_init_js` — имена чанков со своим стартовым и инициализирующим кодом (пусто — встроенная логика);
- `scrollTop` — прокручивать страницу вверх при переходе (по умолчанию включён);

## Поддержка Ajax {#podderzhka-ajax}

pdoPage выдаёт JSON и останавливает работу движка при выполнении трёх условий:

- У сниппета включён параметр &ajax.
- Запрос выполнен через XMLHttpRequest (ajax).
- В запросе содержится переменная, указанная у сниппета в &pageVarKey. По умолчанию это `page`.

Укажите сниппету `&ajax` со значением `1` и отправьте странице GET-запрос:

```js
$.get('document.html?page=5', function (response) {
  console.log(response);
}, 'json');
```

```json
{
  "output": "<p>...</p>",
  "page": 5,
  "pagination": "...",
  "pages": 10,
  "total": 95
}
```

В ответ вы получите JSON с результатами работы, пагинацией и служебными данными: номером страницы, числом страниц и числом результатов. При вызове внутри connector сниппет завершает работу скрипта после ответа (`exit` с JSON): connector построен именно на этом завершении. Признак `MODX_CONNECTOR_INCLUDED` в сниппете не проверяется.
pdoPage оборачивает другой сниппет. Поэтому через ajax можно вызывать многие другие сниппеты.

```mermaid
flowchart TD
  A[Запрос страницы с page] --> B{ajax, XMLHttpRequest и pageVarKey}
  B -->|нет| C[Обычная отрисовка страницы]
  B -->|да| D[Ответ JSON и остановка работы]
  D --> E[Замена строк и блока навигации]
  E --> F[default: переход по ссылкам]
  E --> G[button: кнопка догружает элементы]
  E --> H[scroll: подгрузка при прокрутке]
```

## Встроенная Ajax пагинация {#vstroennaya-ajax-paginaciya}

С версии **1.10** pdoPage загружает страницы через ajax. Оберните вызов в разметку:

::: code-group

```fenom
<div id="pdopage">
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'default',
    ]}
  </div>

  {$_modx->getPlaceholder('page.nav')}
</div>
```

```modx
<div id="pdopage">
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`default`
    ]]
  </div>

  [[!+page.nav]]
</div>
```

:::

По умолчанию `[[+page.nav]]` содержит блок `<ul class="pagination">`.

Идентификаторы этой разметки задаются параметрами **ajaxElemWrapper**, **ajaxElemRows**, **ajaxElemPagination** и **ajaxElemLink**; значения по умолчанию — в таблице параметров.

Два последних селектора предполагают стандартное оформление блока пагинации в **&tplPageWrapper**. Работу обеспечивает JavaScript из параметра **&frontend_js**.

::: tip 3.2.0+ · MODX 3
Ajax-фронтенд написан на ванильном JavaScript (`pdopage.js`), jQuery не требуется: событие загрузки — `pdopage:load` (`CustomEvent` на document, в `detail` — `{config, response}`), плавающая навигация держится на CSS `position: sticky`. В 2.x ajax-фронтенд требует jQuery: событие — `pdopage_load`, sticky подключается из `js/lib/jquery.sticky.js`.
:::

Параметр `&ajax` со значением `1` указывать необязательно. Непустой `&ajaxMode` включает ajax сам.

### Загрузка кнопкой

При стандартной пагинации пользователь переходит по страницам. В режиме button он движется только вниз и загружает новые элементы. Блок пагинации сдвигается при прокрутке.

Разместите блок вверху:

::: code-group

```fenom
<div id="pdopage">
  {$_modx->getPlaceholder('page.nav')}
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'button',
      'limit' => 5,
    ]}
  </div>
</div>
```

```modx
<div id="pdopage">
  [[!+page.nav]]
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`button`
      &limit=`5`
    ]]
  </div>
</div>
```

:::

Используются те же селекторы плюс **ajaxElemMore** (по умолчанию `#pdopage .btn-more`). Шаблон кнопки задаёт **ajaxTplMore**: он должен включать селектор, указанный в **&ajaxElemMore**.

При нажатии на кнопку загружаются &limit элементов и добавляются в конец блока результатов. Если больше загружать нечего, кнопка скрывается.
Плавающий блок навигации показывает текущую страницу и работает без ajax. Он остаётся на странице только при включённом **&ajaxHistory**; по умолчанию в режимах `button` и `scroll` блок скрыт.

Если плавающий блок с пагинацией не нужен, задайте ему `display:none` в CSS.

### Загрузка при прокрутке

Отличие от режима button: кнопки нет. Страницы загружаются автоматически при прокрутке.

::: code-group

```fenom
<div id="pdopage">
  {$_modx->getPlaceholder('page.nav')}
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'scroll',
    ]}
  </div>
</div>
```

```modx
<div id="pdopage">
  [[!+page.nav]]
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`scroll`
    ]]
  </div>
</div>
```

:::

### History API

pdoPage работает с History API браузера. При включённом **&ajaxMode** сниппет сохраняет номер страницы в адресной строке. После перезагрузки страница открывается с тем же номером.
Навигация кнопками «вперёд/назад» в браузере также работает.

Управляйте History API параметром **&ajaxHistory**. По умолчанию он работает так:

| Режим `&ajaxMode` | History API |
| --- | --- |
| `default` | используется, номер страницы сохраняется |
| `button` | не используется |
| `scroll` | не используется |

При отключении **&ajaxHistory** в режимах `scroll` и `button` блок постраничной навигации скрывается. В режиме `default` ссылки продолжают работать без записи истории.

### Функции обратного вызова {#funkcii-obratnogo-vyzova}

Укажите функции обратного вызова до и после загрузки страницы через ajax:

```js
pdoPage.callbacks.before = function (config) {
  console.log('Конфиг перед загрузкой!', config);
};

pdoPage.callbacks.after = function (config, response) {
  console.log('Конфиг после загрузки!', config);
  console.log('Ответ от сервера!', response);
}
```

С версии 1.11.0-pl1 добавлен обработчик события загрузки страницы. Имя события и способ подписки различаются по линиям:

::: code-group

```js [MODX 2 · jQuery]
$(document).on('pdopage_load', function (e, config, response) {
  console.log(e, config, response);
});
```

```js [MODX 3 · vanilla JS]
document.addEventListener('pdopage:load', function (e) {
  console.log(e.detail.config, e.detail.response);
});
```

:::

В 3.x при подключённом на странице jQuery дополнительно срабатывает прежний триггер `pdopage_load` для совместимости со старым кодом.

По данным `config` различайте вызовы pdoPage на одной странице.

## Человекопонятная навигация

С версии 2.2.2 параметр **&pageLinkScheme** задаёт схему ссылок на страницы.
Доступны 2 плейсхолдера:

- `[[+pageVarKey]]` - переменная с именем страницы. По умолчанию `page`.
- `[[+page]]` - номер страницы.

Пример:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'parents' => 0,
  'pageLinkScheme' => '/[[+pageVarKey]]-[[+page]]',
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &parents=`0`
  &pageLinkScheme=`/[[+pageVarKey]]-[[+page]]`
]]

[[!+page.nav]]
```

:::

Ссылки будут выглядеть так:

```
/res/news/
/res/news/page-2
/res/news/page-3
```

Ссылки, кроме первой, ведут на адреса вида `/page-2`. Таких адресов без обработки может не существовать: вернётся ли 404, зависит от маршрутизации сайта.
Нужен плагин для обработки таких ссылок:

```php
<?php
// Реагируем только на событие OnPageNotFound
if ($modx->event->name == 'OnPageNotFound') {
  // Определяем ключ запроса из настроек
  $req = $modx->getOption('request_param_alias');
  // Ловим нужный ключ страницы
  $pageVarKey = 'page';
  // Если в запросе повторяется наш шаблон "pageVarKey-page", то работаем дальше
  if (preg_match("#.*?({$pageVarKey}-(\d+))#", $_REQUEST[$req], $matches)) {
    // Отрезаем ЧПУ строку и получаем точный адрес текущей страницы
    $uri = str_replace($matches[1], '', $matches[0]);

    // Ищем страницу по этому адресу
    $id = 0;
    // Сначала как есть, со слэшем на конце
    if (!$id = $modx->findResource($uri)) {
      // Если не находим - то пробуем отрезать слэш и ищем повторно
      $id = $modx->findResource(rtrim($uri, '/'));
    }

    // Если ресурс найден
    if ($id) {
      // Добавляем номер страницы в глобальные массивы, чтобы pdoPage их там увидел
      $_GET[$pageVarKey] = $_REQUEST[$pageVarKey] = $matches[2];
      // И загружаем эту страницу
      $modx->sendForward($id);
    }
    // Если ресурс не был найден - ничего не делаем, возможно запрос поймает другой плагин
  }
}
```

Плагин обрабатывает ЧПУ-навигацию.

## Примеры {#primery}

По умолчанию pdoPage вызывает pdoResources и выводит дочерние ресурсы:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>'
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
]]

[[!+page.nav]]
```

:::

Все опубликованные неудалённые документы сайта:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
]]

[[!+page.nav]]
```

:::

Навигация с пропуском страниц. Продвинутый режим действует, только пока число страниц больше `pageLimit`; иначе работает обычная навигация.

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
]]

[[!+page.nav]]
```

:::

Кэш на 30 минут:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
  'cache' => 1,
  'cacheTime' => 1800,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
  &cache=`1`
  &cacheTime=`1800`
]]

[[!+page.nav]]
```

:::

Максимальный лимит выборки. Какой бы limit ни указал пользователь в URL, на странице будет не больше 10 результатов.

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
  'cache' => 1,
  'cacheTime' => 1800,
  'maxLimit' => 10,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
  &cache=`1`
  &cacheTime=`1800`
  &maxLimit=`10`
]]

[[!+page.nav]]
```

:::

## См. также

- [Общие параметры](/components/pdotools/general-properties) — параметры выборки внутреннего сниппета.
- [Парсер](/components/pdotools/parser)
- [MODX 2 и MODX 3: различия](/components/pdotools/differences) — ajax и шаблоны пагинации по линиям.
