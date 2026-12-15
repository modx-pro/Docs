---
title: Класс pdoParser
description: 'В 2.x это класс pdoParser, в 3.x — ModxPro\PdoTools\Parsing\Parser; в обеих линиях он подменяет modParser.'
---

# pdoParser

В 2.x это класс `pdoParser`, в 3.x — `ModxPro\PdoTools\Parsing\Parser` (алиаса `pdoParser` нет); в обеих линиях он подменяет `modParser`.

## Обработка плейсхолдеров

Задача pdoParser — быстро разбирать простые теги MODX, не создавая объекты на каждый тег, как это делает оригинальный парсер.
Он работает с простыми тегами без условий (знака `?`); выходные фильтры обрабатывает сам быстрый путь:

| Тег | Что подставляет |
| --- | --- |
| `[[%tag]]` | строка лексикона |
| `[[~id]]` | ссылка |
| `[[+tag]]` | обычные плейсхолдеры |
| `[[++tag]]` | системные плейсхолдеры |
| `[[*tag]]` | плейсхолдеры ресурса |
| `[[#tag]]` | плейсхолдеры FastField |

Специальные теги FastField [предложил Виталий Киреев](http://habrahabr.ru/post/161843/) в одноимённом дополнении.
[После согласования с автором](https://github.com/argnist/fastField/issues/5) pdoParser научился с ними работать.

Он умеет:

- Выводить поля ресурсов: `[[#15.pagetitle]]`, `[[#20.content]]`
- Выводить ТВ-параметры ресурсов: `[[#15.date]]`, `[[#20.some_tv]]`
- Выводить поля товаров (пример с miniShop2 для MODX 2; механизм FastField общий для `modResource`): `[[#21.price]]`, `[[#22.article]]`
- Выводить массивы ресурсов и товаров: `[[#12.properties.somefield]]`, `[[#15.size.1]]` (вложенный индекс — только для массивного поля ресурса)
- Выводить глобальные массивы: `[[#POST.key]]`, `[[#SESSION.another_key]]`
- Распечатывать массивы для отладки: `[[#15.colors]]`, `[[#GET]]`, `[[#12.properties]]`

Цифра после решётки: id ресурса, из которого берутся данные.

Для FastField `[[#…]]` и тегов с фильтрами объекты всё же создаются.
Если плейсхолдер вызван с параметрами, он уйдёт в родной modParser.

## Шаблонизатор Fenom

**С версии 2.0** в состав pdoTools входит [шаблонизатор Fenom](https://github.com/fenom-template/fenom/tree/master/docs/ru#readme) ([анонс от автора на Хабре](http://habrahabr.ru/post/169525/)).

В чанках Fenom вызывается методом `getChunk` по настройке использования Fenom, независимо от того, включён ли pdoParser системным парсером. На страницах сайта Fenom включается настройкой `pdotools_fenom_default`, но дополнительно требует включённого `pdotools_fenom_parser`.

### Возможности

- Компилируется в обычный PHP-код.
- Может работать и в чанках, и на страницах сайта.
- Теги Fenom и MODX никак не мешают друг другу и работают одновременно.
- Если в чанке нет плейсхолдеров MODX, парсер MODX не запускается.
- Если в чанке нет тегов Fenom, он тоже не запускается.
- Поддерживаются даже @INLINE чанки.
- В отличие от других решений, сниппеты не нужно менять или переписывать: всё работает через методы `pdoTools::getChunk()` и `pdoTools::parseChunk()` автоматически.
- Все ошибки компиляции пишутся в системный журнал.

### Настройки

![Настройки](/components/pdotools/screenshots/pdoparser-settings.png)

- **pdotools_fenom_default** включает обработку синтаксиса Fenom во всех чанках сайта. На страницах дополнительно нужна настройка **pdotools_fenom_parser**.
- **pdotools_fenom_parser** включает обработку синтаксиса Fenom на страницах сайта. Обрабатывает контент ресурсов и шаблоны везде. По умолчанию отключено.
- **pdotools_fenom_php** разрешает выполнять произвольные функции PHP в шаблонах через `{$.php.функция()}`. Настройка очень опасная, поэтому тоже отключена.
- **pdotools_fenom_modx** — чуть менее опасная, но часто нужная настройка: работа с объектом modX через переменную `{$modx}`. `{$pdoTools}` — объект pdoTools (в 3.x `CoreTools`); в 3.0–3.1 там был объект Fenom. Если не доверяете своим менеджерам, выключите её: через объект modX можно удалить весь сайт.
- **pdotools_fenom_cache** включает кэширование скомпилированного шаблона через кэшер MODX, в том числе для страниц; результат обработки страниц при этом не кэшируется. Используйте её только на рабочих сайтах с большими и сложными чанками.
- **pdotools_fenom_options** — JSON-строка с массивом настроек Fenom, например `{"auto_escape":true,"force_include":true}`.
- **pdotools_fenom_save_on_errors** сохраняет исходный код чанка при ошибке компиляции — для отладки в кэше MODX.
- **pdotools_cache_path** — каталог файлового кэша pdoTools/Fenom. По умолчанию в 3.x — `{core_path}cache/pdotools`, в 2.x — `{core_path}cache/default/pdotools`. Настройка доступна в 3.1.0+ и 2.14.0+, пакет регистрирует её при установке.

Только в **pdoTools 3.x**, добавлено в **3.1.1**: `pdotools_fenom_safe_input`, `pdotools_sanitize_request`, `pdotools_sanitize_skip_keys`, `pdotools_allow_subqueries`, `pdotools_denied_classes`. Полный список настроек Fenom обеих линий — в [Парсере](/components/pdotools/parser#shablonizator-fenom).

::: tip 3.1.0+ · MODX 3
Ошибки компиляции и выполнения Fenom называют чанк или ресурс и дают короткий фрагмент исходника. Ключ кэша не менялся: для именованных чанков — имя или id, для INLINE и страниц — хеш контента.
:::

### Порядок запуска шаблонизатора

Если включены pdoParser и системная настройка **pdotools_fenom_parser**, шаблонизатор запускается при обработке ответа в ядре MODX: в 3.x — из `modResource`, для 2.x точный файл не уточняем.

В этот момент кэшированные чанки и сниппеты на странице уже обработаны (или загружены из кэша) — по крайней мере так задумано; проверяйте на живом запросе. Можно использовать такие конструкции:

```fenom
{if $.get.test == 1}
  [[!pdoResources?parents=`0`]]
{else}
  [[!pdoMenu?parents=`0`]]
{/if}
```

В зависимости от `$_GET['test']` на странице запустится **или** один сниппет, **или** другой. Без Fenom MODX обработал бы оба вызова, и оба результата попали бы в вывод.

Так можно реализовывать гораздо более сложную логику сайта даже с отключёнными настройками `pdotools_fenom_php` и `pdotools_fenom_modx`. **Результат обработки страниц при этом не кэшируется** (компилированный шаблон — см. про `pdotools_fenom_cache` выше).

Внутри чанков Fenom **всегда** выполняется первым, поэтому его содержимое можно разделять для MODX в зависимости от условий.

### Кэширование чанков Fenom

По умолчанию эта возможность Fenom отключена: по тестам, выигрыша в MODX нет. Но тесты шли на мелких и простых чанках, а у вас может быть что-то посложнее.

Поэтому можно включить системную настройку **pdotools_fenom_cache**. Скомпилированный код шаблона сохранится в кэш MODX под ключом `pdotools/<binding>/<имя или id чанка>`; для INLINE и страниц ключ — `pdotools/<хеш контента>`. Файловый кэш Fenom попадёт в каталог из настройки **pdotools_cache_path** (подкаталог `file`).

Чанки из БД кэшируются под своими id, а INLINE именуются по хешу своего содержимого.

Поэтому чанки из БД кэшируются намертво и обновляются только при очистке системного кэша. INLINE-чанки при изменении контента сохраняются под новым именем, поэтому весь кэш чистить не нужно.

При первом запуске с пустым кэшем pdoTools получает нужный чанк, определяет его тип и отдаёт в Fenom.
Fenom компилирует шаблон и сохраняет его во внутренний кэш pdoTools методом `setStore()`. Кэш живёт в ОЗУ только на время выполнения скрипта: так один и тот же чанк не компилируется 10 раз при выводе pdoResources.

Если включена настройка `pdotools_fenom_cache`, исходный код скомпилированного шаблона сохраняется на диск сервера. При следующем запуске Fenom его уже не нужно компилировать. Кэшер MODX отдаёт исходный код, из него получается объект `Fenom\Render`, который передаётся в `setStore()` и работает оттуда.

```mermaid
flowchart TD
  A[Первый запуск: кэш пуст] --> B[Получить чанк и определить тип]
  B --> C[Fenom компилирует шаблон]
  C --> D[setStore: шаблон в памяти на время запроса]
  D --> E{pdotools_fenom_cache включён?}
  E -->|да| F[Код шаблона на диске]
  E -->|нет| G[Только в памяти]
  F --> H[Следующий запуск: кэшер MODX отдаёт код]
  H --> I[Шаблон снова в setStore, компиляции нет]
  G --> J[Следующий запуск: компиляция заново]
```

Что быстрее на вашем сайте: взять скомпилированный шаблон из кэша или скомпилировать его заново, зависит от чанков.

Обычно на маленьких и простых чанках (как у сниппетов pdoTools) выигрыша нет, а лишних файлов много. На больших и сложных чанках разница может появиться. Время компиляции и работы с кэшем видно в логе при `` &showLog=`1` ``.

### Примеры

Стандартный чанк `tpl.Tickets.comments.wrapper` из компонента Tickets (в поставку pdoTools не входит):

::: code-group

```modx
<div class="comments">
  [[+modx.user.id:isloggedin:is=`1`:then=`
  <span class="comments-subscribe pull-right">
    <label for="comments-subscribe" class="checkbox">
      <input type="checkbox" name="" id="comments-subscribe" value="1" [[+subscribed:notempty=`checked`]] />
      [[%ticket_comment_notify]]
    </label>
  </span>
  `:else=``]]

  <h4 class="title">[[%comments]] (<span id="comment-total">[[+total]]</span>)</h4>

  <div id="comments-wrapper">
    <ol class="comment-list" id="comments">[[+comments]]</ol>
  </div>

  <div id="comments-tpanel">
    <div id="tpanel-refresh"></div>
    <div id="tpanel-new"></div>
  </div>
</div>
```

```fenom
<div class="comments">
  {if $modx->user->isAuthenticated($modx->context->key)}
    <span class="comments-subscribe pull-right">
      <label for="comments-subscribe" class="checkbox">
        <input type="checkbox" name="" id="comments-subscribe" value="1" {$subscribed != '' ? 'checked' : ''} />
        {$modx->lexicon('ticket_comment_notify')}
      </label>
    </span>
  {/if}

  <h4 class="title">{$modx->lexicon('comments')} (<span id="comment-total">{$total}</span>)</h4>

  <div id="comments-wrapper">
    <ol class="comment-list" id="comments">{$comments}</ol>
  </div>

  <div id="comments-tpanel">
    <div id="tpanel-refresh"></div>
    <div id="tpanel-new"></div>
  </div>
</div>
```

:::

Fenom-вариант требует включённой настройки `pdotools_fenom_modx`.
