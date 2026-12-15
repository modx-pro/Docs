---
title: Парсер pdoTools
description: 'Парсер pdoTools перехватывает обработку тегов на странице: чанки, страница целиком и шаблонизатор Fenom.'
outline: [2, 3]
---

# Парсер pdoTools

Парсер pdoTools — отдельный класс. Его указывают в системных настройках MODX, и он перехватывает обработку тегов на странице.

Настройка отличается по линиям компонента:

- **pdoTools 2.x (MODX 2)**: парсер включают системные настройки `parser_class` (имя класса парсера) и `parser_class_path` (путь к классу парсера). С версии 2.1.1-pl они выставляются при установке автоматически. Чтобы отключить парсер, удалите эти настройки или укажите в `parser_class` значение `modParser`.
- **pdoTools 3.x (MODX 3)**: парсер назначают системной настройке `modParser.class` значением `\ModxPro\PdoTools\Parsing\Parser`. Отдельного резолвера парсера в сборке 3.x нет, поэтому после установки проверьте значение настройки.

В чистой MODX работает собственный парсер. После установки активен парсер pdoTools, пока настройка не переопределена (см. выше по линиям).

## Принцип работы

pdoParser используется в двух случаях:

- при отрисовке чанка сниппетом: собственная обработка pdoTools выполняется всегда, во всех сниппетах, которые её используют, независимо от системных настроек; остаток разбирает парсер из настроек;
- при отрисовке страницы: только если парсер включён в настройках системы.

## Обработка чанка

В классе pdoTools для этого есть два метода, похожих на методы modX:

- `getChunk`: полная обработка чанка, может задействовать родной парсер MODX
- `parseChunk`: только замена плейсхолдеров на значения, modParser не вызывается

Оба метода загружают чанк через protected-метод `_loadElement`. Он умеет не только читать чанк из базы данных, но и превращать в чанк произвольную строку.

```mermaid
flowchart TD
  load[Загрузка чанка] --> fenom["Fenom внутри чанка, если включён"]
  fenom --> simple[pdoParser: простые плейсхолдеры и теги]
  simple --> remain{Остались теги MODX?}
  remain -->|нет| output[Вывод]
  remain -->|да| modparser[modParser]
  modparser --> output
```

### Варианты чанков

Оба метода pdoTools поддерживают следующие виды имён чанков:

> @INLINE или @CODE

Тело чанка можно указать прямо на странице. Например:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle]]</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@INLINE <p>[[+id]] - [[+pagetitle]]</p>',
]}
```

:::

У такого указания есть особенность: парсер обработает все плейсхолдеры внутри чанка **до** вызова сниппета. Если в памяти системы уже выставлены плейсхолдеры `[[+id]]` или `[[+pagetitle]]`, то в сниппет придёт уже обработанный чанк. На странице вы получите одинаковые строки:

```
15 - тест
15 - тест
15 - тест
```

::: v-pre
Это значения, которые раньше выставил другой сниппет. Поэтому в примере используются плейсхолдеры `{{+}}` вместо `[[+]]`. Системный парсер их не трогает, а pdoTools заменяет на обычные `[[+]]` во время работы.
:::

Фигурные скобки можно использовать как обрамление плейсхолдеров во всех чанках pdoTools: при загрузке pdoTools сам превратит их в `[[+]]`.

По этой же причине в INLINE-чанках не работают вызовы сниппетов и фильтров. **Так работать не будет**:

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle:default=`название страницы`]]</p>`
]]
```

А так сработает:

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>{{+id}} - {{+pagetitle:default=`название страницы`}}</p>`
]]
```

> @FILE

MODX не умеет хранить обычные чанки в файлах: он обращается к базе данных. Это неудобно для системы контроля версий и медленнее.

С версии 2.2 MODX [предлагает для этого статичные элементы](https://docs.modx.com/current/ru/building-sites/elements/static-elements), но по ряду причин прямая работа с файлами может быть удобнее.

pdoTools даёт такую возможность через @FILE:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@FILE resources/mychunk.tpl`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@FILE resources/mychunk.tpl',
]}
```

:::

В целях безопасности доступны только файлы с расширением `html` и `tpl`, и только из директории, заданной в настройке `pdotools_elements_path`.

Свою директорию для файлов можно задать параметром `&elementsPath`. В **3.2.0+ (MODX 3)** непустое значение выигрывает у системной настройки `pdotools_elements_path` (в 3.0–3.1 переданное значение игнорировалось). В **2.x (MODX 2)** параметр помечен устаревшим, рядом работает алиас `tplPath` с приоритетом:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@FILE resources/mychunk.tpl`
  &elementsPath=`/core/elements`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@FILE resources/mychunk.tpl',
  'elementsPath' => '/core/elements',
]}
```

:::

Файл `/core/elements/resources/mychunk.tpl` будет загружен от корня сайта. Полное описание файловых элементов — в разделе [Файловые элементы](/components/pdotools/file-elements).

> @TEMPLATE

Этот тип чанка позволяет оформлять вывод шаблонами системы (объектами modTemplate).

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE Base Template`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE Base Template',
]}
```

:::

Если указан пустой шаблон, а в выбранных записях есть поле `template` с id или именем шаблона, запись будет обёрнута в этот шаблон:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE',
]}
```

:::

Это аналог сниппета [renderResources](https://docs.modx.com/current/ru/extras/renderresources/index).

При выводе шаблона можно указать набор параметров (как у сниппетов):

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE Base Template@MyPropertySet`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE Base Template@MyPropertySet',
]}
```

:::

Тогда значения из этого набора будут вставлены в шаблон.

#### Обычные чанки

Это режим по умолчанию. Чанк загружается из базы данных:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`MyChunk`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => 'MyChunk',
]}
```

:::

Поддерживаются и наборы параметров:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`MyChunk@MyPropertySet`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => 'MyChunk@MyPropertySet',
]}
```

:::

Эти способы загрузки чанков работают **во всех родных сниппетах pdoTools** и в любых других, которые используют методы pdoTools `getChunk` и `parseChunk`.

### Метод getChunk

Объявление метода:

```php
getChunk($name = '', array $properties = [], $fastMode = false)
```

Метод загружает чанк (с учётом @BINDING, если он есть) и полностью обрабатывает его: заменяет все плейсхолдеры значениями из `$properties`.

Третий параметр `fastMode` вырезает все оставшиеся необработанные плейсхолдеры, чтобы на странице не осталось лишних тегов. Без него парсер пытается рекурсивно разобрать такие теги (до 10 итераций по умолчанию), и это может замедлить работу.

Теги MODX часто оставляют намеренно: сниппеты системы используют их в своей логике, поэтому `fastMode` по умолчанию отключён. Включайте его, только если уверены в результате.

Парсер pdoTools не вызывает системный парсер, если самостоятельно разобрал все плейсхолдеры. Если в чанке остались вызовы фильтров или сниппетов, обработка передаётся в modParser и занимает дополнительное время.

### Метод parseChunk

Объявление метода:

```php
parseChunk($name = '', array $properties = [], $prefix = '[[+', $suffix = ']]')
```

Метод создаёт чанк из указанного имени, разбирает @BINDING (если есть) и заменяет плейсхолдеры на значения без дополнительной обработки.

Метод не вызывает `modParser`: он только загружает чанк и подставляет значения плейсхолдеров.

## Обработка страницы

Если pdoParser включён в настройках, он вызывается и при выводе всей страницы пользователю.

При этом простые теги без условий (`?`) обрабатываются быстрым путём самого pdoParser, включая выходные фильтры через `Tag`; теги с параметрами уходят в парсер из настроек.

Помимо возможного прироста скорости, это удобно для вывода данных из разных ресурсов.

### Теги fastField

В конце 2012 года [плагин](http://habrahabr.ru/post/161843/) добавил парсеру MODX новые теги, например `[[#15.pagetitle]]`. Позже он вырос в [компонент fastField](http://modx.com/extras/package/fastfield). [С разрешения автора](https://github.com/argnist/fastField/issues/5) эта функциональность включена в pdoParser и немного расширена.

Все теги fastField начинаются с `#` и содержат **id нужного ресурса** или название глобального массива.

Вывод обычных полей ресурсов:

```modx
[[#15.pagetitle]]
[[#20.content]]
```

ТВ параметры ресурсов:

```modx
[[#15.date]]
[[#20.some_tv]]
```

Поля товаров (пример с miniShop2 для MODX 2; механизм FastField общий для `modResource`):

```modx
[[#21.price]]
[[#22.article]]
```

Массивы ресурсов и товаров:

```modx
[[#12.properties.somefield]]
[[#15.size.1]]
```

Вложенный индекс (`[[#15.size.1]]`) работает только для массивного поля ресурса.

Суперглобальные массивы:

```modx
[[#POST.key]]
[[#SESSION.another_key]]
[[#GET.key3]]
[[#REQUEST.key]]
[[#SERVER.key]]
[[#FILES.key]]
[[#COOKIE.some_key]]
```

Строковый результат FastField проходит через `strip_tags`: HTML в значениях не выводится. Значения `0` и пустая строка не теряются: `0` выводится как «0», пустая строка и `false` — пустым результатом.

Можно указывать любые поля в массивах:

```modx
[[#15.properties.key1.key2]]
```

Если неизвестно, какие значения внутри массива, укажите только его: тег выведет массив целиком:

```modx
[[#GET]]
[[#15.colors]]
[[#12.properties]]
```

Теги fastField можно сочетать с тегами MODX:

```modx
[[#[[++site_start]].pagetitle]]

[[#[[++site_start]]]]
```

### Шаблонизатор Fenom {#shablonizator-fenom}

Поддержка Fenom [появилась в pdoTools с версии 2.0](https://modx.pro/components/5598-pdotools-2-0-0-beta-c-templating-fenom/), после чего pdoTools стал требовать PHP 5.3+ (исторически; текущие требования смотрите в пакете).

Если в чанке не останется ни одного тега MODX, modParser не запустится вовсе. Одновременная работа старых и новых тегов в одном чанке **допускается**.

На обработку шаблонизатором влияют следующие системные настройки:

| Настройка | Что включает | По умолчанию | Линия |
|---|---|---|---|
| `pdotools_fenom_default` | Обработку чанков pdoTools через Fenom | Включено | обе |
| `pdotools_fenom_parser` | Обработку страниц сайта (контент и шаблоны) через Fenom | Выключено | обе |
| `pdotools_fenom_php` | Выполнение PHP-функций в шаблонах (`{$.php.функция()}`) — опасно | Выключено | обе |
| `pdotools_fenom_modx` | Переменные `{$modx}` и `{$pdoTools}` в шаблонах — опасно | Выключено | обе |
| `pdotools_fenom_options` | JSON-строка настроек Fenom | Пусто | обе |
| `pdotools_fenom_cache` | Кэширование скомпилированного шаблона (и для страниц; результат обработки страниц не кэшируется) | Выключено | обе |
| `pdotools_cache_path` | Каталог файлового кэша pdoTools/Fenom | 3.x: `{core_path}cache/pdotools`; 2.x: `{core_path}cache/default/pdotools` | обе (с 3.1.0+/2.14.0+) |
| `pdotools_filter_path` | Ограничивать `@FILE` каталогом элементов: пути вне `pdotools_elements_path` отклоняются. Значение из вызова (включая `0`) выигрывает у настройки | Включено; в 2.x фильтрация всегда | только 3.x |
| `pdotools_fenom_save_on_errors` | Сохранять исходный код чанка при ошибке компиляции — для отладки в кэше MODX | Выключено | обе |
| `pdotools_file_chunk_extensions` | Расширения файлов `@FILE`: `html,tpl` для чанков, `php` для сниппетов | `html,tpl` | обе |
| `pdotools_fenom_syntax` | Синтаксис Fenom (regex обнаружения тегов) | Значение из пакета | обе |
| `pdotools_remove_user_sensitive_data` | Удалять чувствительные данные пользователя из выборок | Включено | обе |
| `pdotools_fenom_safe_input` | Safe-input для `$.get`, `$.post` и подобных Fenom-вызовов | Включено | только 3.x (3.1.1+) |
| `pdotools_sanitize_request` | Источники санитизации запроса: `get`, `post`, `cookie` (неизвестное имя игнорируется с предупреждением в лог, один раз на источник) | `get` | только 3.x (3.1.1+) |
| `pdotools_sanitize_skip_keys` | Ключи запроса без очистки | Пусто | только 3.x (3.1.1+) |
| `pdotools_allow_subqueries` | Разрешить подзапросы в `select` / `groupby` в pdoFetch | Выключено | только 3.x (3.1.1+) |
| `pdotools_denied_classes` | Запрещённые для выборок классы xPDO | `modSession`, `modSystemSetting`, `modUserSetting` и подобные служебные | только 3.x (3.1.1+) |

По умолчанию Fenom включён только для чанков, которые проходят через pdoTools. Это безопасно: менеджеры не получают дополнительных возможностей, кроме удобного синтаксиса и высокой скорости.

Настройка **pdotools_fenom_parser** включает синтаксис Fenom в содержимом документов и шаблонах страниц. Нюанс: шаблонизатор может неверно реагировать на фигурные скобки, которые часто встречаются в MODX-разметке.

При первом включении Fenom на рабочем сайте вы можете увидеть код шаблона вместо результата. Чаще всего причина — фигурные скобки внутри JavaScript. Оберните такие скрипты тегами `{ignore}` и `{/ignore}` ({[ignore](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/ignore.md)}).

Если включаете Fenom глобально для всего сайта, проверьте, что он корректно работает на всех страницах.

При ошибке компиляции шаблона в **3.2.0+ (MODX 3)** на страницу попадает исходный шаблон, а не пустой результат; запись в логе называет шаблон, строку и причину. Ошибки выполнения Fenom в 3.x также пишутся одной строкой с деталями ниже.

#### Синтаксис

Сначала прочитайте [официальную документацию](https://github.com/fenom-template/fenom/blob/master/docs/ru/syntax.md), дальше — синтаксис применительно к MODX.

Все переменные от сниппетов передаются в чанк как есть.

| MODX                                                  | Fenom                               |
|-------------------------------------------------------|-------------------------------------|
| `[[+id]]`                                             | `{$id}`                             |
| ``[[+id:default=`test`]]``                            | `{$id ?: 'test'}`                   |
| ```[[+id:is=``:then=`test`:else=`[[+pagetitle]]`]]``` | `{$id == '' ? 'test' : $pagetitle}` |

Для более сложных сущностей в pdoParser есть служебная переменная `{$_modx}`: она даёт безопасный доступ к некоторым переменным и методам системы.

| MODX                    | Fenom                                          | Краткая запись                                                    |
|-------------------------|------------------------------------------------|-------------------------------------------------------------------|
| `[[*pagetitle]]`        | `{$_modx->resource.pagetitle}`                 | `{'pagetitle' \| resource}`                                       |
| `[[*tv_name]]`          | `{$_modx->resource.tv_name}`                   | `{'tv.tv_name' \| resource}`                                      |
| `[[$chunk_name]]`       | `{$_modx->getChunk('chunk_name')}`             | `{'chunk_name' \| chunk}` или `{include 'chunk_name'}`            |
| `[[!snippet_name]]`     | `{$_modx->runSnippet('!snippet_name')}`        | `{'!snippet_name' \| snippet}`                                    |
| `[[++system_setting]]`  | `{$_modx->config.system_setting}`              | `{'system_setting' \| config}` или `{'system_setting' \| option}` |
| `[[%lexicon_name]]`     | `{$_modx->lexicon('lexicon_name')}`            | `{'lexicon_name' \| lexicon}`                                     |
| `[[~15]]`               | `{$_modx->makeUrl(15)}`                        | `{15 \| url}`                                                     |
| `[[~[[*id]]]]`          | `{$_modx->makeUrl($_modx->resource.id)}`       | `{('id' \| resource) \| url}`                                     |
| `[[+placeholder_name]]` | `{$_modx->getPlaceholder('placeholder_name')}` | `{'placeholder_name' \| placeholder}`                             |

::: warning
Не путайте плейсхолдеры, возвращаемые сниппетом, например: `{'page.nav' | placeholder}` для **pdoPage**, и переменные, передающиеся сниппетом в чанк, например: `{$pagetitle}`. Для MODX-парсера же запись будет через `[[+...]]` в обоих случаях: `[[+page.nav]]` и `[[+pagetitle]]`.
:::

Помимо этого вам доступны переменные:
`{$_modx->config}` - системные настройки

```fenom
{$_modx->config.site_name}
{$_modx->config.emailsender}
{$_modx->config['site_url']}
{$_modx->config['any_system_setting']}
```

`{$_modx->user}` - массив текущего пользователя. Если пользователь авторизован, добавляются и данные из профиля:

```fenom
{if $_modx->user.id > 0}
  Привет, {$_modx->user.fullname}!
{else}
  Вам нужно авторизоваться.
{/if}
```

`{$_modx->context}` - массив текущего контекста

```fenom
Вы находитесь в контексте {$_modx->context.key}
```

`{$_modx->resource}` - массив текущего ресурса, это уже было в примерах выше

```fenom
{$_modx->resource.id}
{$_modx->resource.pagetitle}
{$_modx->makeUrl($_modx->resource.id)}
```

`{$_modx->lexicon}` - обёртка над лексиконом MODX (не массив!), через неё можно загружать произвольные словари:

```fenom
{$_modx->lexicon->load('ms2gallery:default')}
Проверка словарей ms2Gallery: {$_modx->lexicon('ms2gallery_err_gallery_exists')}
```

За вывод записей отвечает отдельная функция `{$_modx->lexicon()}`.

#### fastField в Fenom

Те же поля в Fenom получают модификатором `resource`:

`{27 | resource : 'pagetitle'}`

Где `27` — **id нужного ресурса**, `pagetitle` — нужное поле. Синтаксис тегов `[[#...]]` описан в разделе [Теги fastField](#tegi-fastfield) выше.

#### Системные переменные

Безымянная системная переменная начинается с `$.` и даёт доступ к глобальным системным переменным и системной информации:

- `$.env`: массив `$_ENV`.
- `$.get`: массив `$_GET`.
- `$.post`: массив `$_POST`.
- `$.files`: массив `$_FILES`.
- `$.cookie`: массив `$_COOKIE`.
- `$.server`: массив `$_SERVER`.
- `$.session`: массив `$_SESSION`.
- `$.globals`: массив `$GLOBALS`.
- `$.request`: массив `$_REQUEST`.
- `$.tpl.name` возвращает текущее название шаблона.
- `$.tpl.basename` возвращает текущее название шаблона без схемы.
- `$.tpl.scm` возвращает схему шаблона.
- `$.tpl.options` возвращает параметры шаблона в виде целого числа.
- `$.tpl.depends` возвращает массив шаблонов, на которые ссылается текущий шаблон.
- `$.tpl.time` возвращает штамп времени, когда шаблон последний раз менялся.
- `$.version` возвращает версию Fenom.
- `$.const` - обращение к PHP-константе: `$.const.PHP_EOL` обращение к константе `PHP_EOL`. Поддерживается пространство имён, разделённое точкой: `$.const.Storage.FS::DIR_SEPARATOR` обращение к PHP-константе `Storage\FS::DIR_SEPARATOR`; если такой константы нет, берётся `Storage\FS\DIR_SEPARATOR`.
- `$.call` - обращение к статическому методу: `$.call.Storage.FS::put($filename, $data)` обращение к методу `Storage\FS::put($filename, $data)`. Настройка `disable_call` отключает обращение к `$.call`; можно также ограничить список доступных к вызову классов и функций.

В 3.1.1 аксессоры `$.get`, `$.post`, `$.request`, `$.cookie`, `$.server` и `$.files` экранируются safe-input при включённом `pdotools_fenom_safe_input`: в шаблоны попадают экранированные значения, а не сырой ввод.

- `$.block` - проверка существования блоков, определённых до обращения к аксессору, например `{$.blocks.BLOCK_NAME}`. Также можно добавить свои или удалить существующие системные переменные и функции.

#### Операции

Fenom поддерживает обычный набор операторов:

- Арифметические операторы: `+, -, *, /, %`
- Логические операторы: `||, &&, !$var, and, or, xor`
- Операторы сравнения: `>, >=,<, <=, ==, !=, !==, <>`
- Битовые операторы: `|, &, ^, ~$var, >>, <<`
- Операторы присвоения: `=, +=, -=, *=, /=, %=, &=, |=, ^=, >>=, <<=`
- Строковый оператор: `$str1 ~ $str2`
- Тернарные операторы: `$a ? $b : $c, $a ! $b : $c, $a ?: $c, $a !: $c`
- Проверяющие операторы: `$var?, $var!`
- Оператор тестирование: `is, is not`
- Оператор содержания: `in, not in`

#### Плейсхолдеры с точкой или тире

Во многих местах MODX используются плейсхолдеры, которые нельзя указывать в Fenom: они не соответствуют [правилам наименования переменных PHP](http://php.net/manual/ru/language.variables.basics.php).
Например, плейсхолдеры с точкой (так MODX обычно выставляет данные массивов) или с тире (ТВ параметры).

Для доступа к ним есть вторая служебная переменная **{$\_pls}**:

```fenom
<!-- Вывод сразу -->
{$_pls['tag.subtag']}

<!-- Или через переменную -->
{var $tv_name = $_pls['tv-name']}
{$tv_name}
```

Если плейсхолдер выставлен в глобальный массив `modX::placeholders`, получайте его так:

```fenom
{var $tag_sub_tag = $_modx->getPlaceholder('tag.sub_tag')}
{$tag_sub_tag}

{$_modx->getPlaceholder('tv_name')}
```

При неправильных переменных шаблон не скомпилируется, а в системном журнале появится запись.

#### Заполнение плейсхолдеров

Fenom работает за один проход и не рекурсивен, в отличие от родного парсера MODX.

Fenom работает быстро, но **плейсхолдеры** доступны **только после отработки** соответствующего сниппета.

Например, нужно вывести значение плейсхолдера `{$mse2_query}` (поисковый запрос) в форме, а саму форму показать над результатами.
Для этого выполните сниппет поиска через pdoPage (`element => mSearch2`) и передайте результаты в плейсхолдер, например `searchResults`:

```fenom
{'!pdoPage' | snippet : [
  'element' => 'mSearch2',
  'toPlaceholder' => 'searchResults'
]}
```

Затем вызовите сниппет формы поиска: парсер Fenom подставит значение плейсхолдера `{$mse2_query}`:

```fenom
{'!mSearchForm' | snippet}
```

После этого выведите результаты работы mSearch2:

```fenom
{'searchResults' | placeholder}
```

Если сниппет не умеет сохранять результаты в плейсхолдер, присвойте их переменной Fenom:

```fenom
{var $date = 'dateAgo' | snippet : ['input' => '2016-09-10 12:55:35']}

...

Ваша дата: {$date}.
```

Плейсхолдер, который сниппет выставил в этом же шаблоне, читайте через `$_modx->getPlaceholder()` или модификатор `placeholder`, а не через `{$_pls}`. `{$_pls}` — копия плейсхолдеров, снятая в начале разбора шаблона: то, что сниппеты выставят по ходу, в неё уже не попадёт.

```fenom
{set $list = 'pdoResources' | snippet : ['parents' => 0, 'setTotal' => 1]}

{$_pls['total']}                    {* пусто *}
{$_modx->getPlaceholder('total')}   {* число найденных ресурсов *}
{'total' | placeholder}             {* то же *}
```

```mermaid
flowchart LR
  A[Сниппет выполняется] --> B[Выставляет плейсхолдер]
  B --> C["getPlaceholder / модификатор placeholder видит значение"]
  D["$_pls — снимок в начале разбора"] -.->|"не видит"| C
```

#### Вывод сниппетов и чанков

Переменная `{$_modx}` — небольшой и безопасный адаптер MODX: в 2.x это класс `microMODX` ([исходники](https://github.com/modx-pro/pdoTools/blob/master/core/components/pdotools/model/pdotools/_micromodx.php)), в 3.x — класс `App` (`ModxPro\PdoTools\Parsing\Fenom\Support\App`).

Сниппеты и чанки вызываются так:

```fenom
{$_modx->runSnippet('!pdoPage@PropertySet', [
  'parents' => 0,
  'element' => 'pdoResources',
  'where' => ['isfolder' => 1],
  'showLog' => 1,
])}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

Синтаксис почти повторяет PHP, поэтому вместо JSON-строк можно указывать массивы.

По умолчанию все сниппеты вызываются кэшированными, но вы можете добавить `!` перед именем - как в тегах MODX.

Если для вызова сниппета используется родной метод MODX, то для вывода чанков запускается pdoTools, и вы можете использовать все его возможности:

```fenom
{$_modx->getChunk('MyChunk@PropertySet')}

{$_modx->parseChunk('MyChunk', [
  'pl1' => 'placeholder1',
  'pl2' => 'placeholder2',
])}

{$_modx->getChunk('@TEMPLATE Base Template')}

{$_modx->getChunk('@INLINE
  Имя сайта: {$_modx->config.site_name}
')}

{$_modx->getChunk(
  '@INLINE Передача переменной в чанк: {$var}',
  ['var' => 'Тест']
)}

{$_modx->getChunk('
  @INLINE Передача переменной в вызов сниппета:
  {$_modx->runSnippet("pdoResources", [
    "parents" => $parents
  ])}
  Всего результатов: {$_modx->getPlaceholder("total")}
  ',
  ['parents' => 0]
)}
```

#### Управление кэшированием {#upravlenie-keshirovaniem}

В `{$_modx}` доступен сервис `modX::cacheManager`: он задаёт произвольное время кэширования вызываемых сниппетов:

```fenom
{if !$snippet = $_modx->cacheManager->get('cache_key')}
  {set $snippet = $_modx->runSnippet('!pdoResources', [
    'parents' => 0,
    'tpl' => '@INLINE {$id} - {$pagetitle}',
    'showLog' => 1,
  ])}
  {set $null = $_modx->cacheManager->set('cache_key', $snippet, 1800)}
{/if}

{$snippet}
```

Посмотреть этот кэш можно в `/core/cache/default/`, в примере он сохраняется на 30 минут.

`set $null = ...` нужен, чтобы `cacheManager->set` не вывел 1 (то есть true) на страницу.

#### Блок {cache} {#blok-cache}

Добавлен в **2.14.1 (MODX 2)** и **3.2.0 (MODX 3)**. Блок запоминает результат Fenom-этапа в кэше MODX и при совпадении имени отдаёт его без повторного выполнения:

```fenom
{cache 'news-list' lifetime=3600}
  {'!pdoResources' | snippet : ['parents' => 0, 'limit' => 5]}
{/cache}
```

Имя — только строковый литерал. `lifetime` задаётся в секундах, по умолчанию `0` — без срока; его можно указать и вторым позиционным аргументом. Пустой результат и строка `0` кэшируются так же, как обычный вывод.

Ключ кэша различается по линиям:

- **2.x (MODX 2)**: `fenomcache/<хеш контекста>/<имя>`. Внутри имени разрешён `/`; запрещены ведущий `/`, сегменты `..` и обратный слеш.
- **3.x (MODX 3)**: само имя как глобальный ключ кэша MODX. Запрещены `/`, `\` и `..` в любом месте имени.

::: warning Один ключ для всех посетителей
Фрагмент из блока отдаётся всем, пока не истечёт `lifetime` или не очистится кэш. В 3.x ключ общий для всех контекстов. Не кладите в блок данные текущего пользователя, сессии или контекста, особенно с `lifetime=0`.
:::

Ещё можно запускать системные процессоры (если хватает прав):

```fenom
{$_modx->runProcessor('resource/update', [
  'id' => 10,
  'alias' => 'test',
  'context_key' => 'web',
])}
```

#### Проверка авторизации

Объекта с пользователем в `{$_modx}` нет, поэтому методы проверки авторизации и прав доступа вынесены прямо в класс:

```fenom
{$_modx->isAuthenticated()}
{$_modx->hasSessionContext('web')}
{$_modx->hasPermission('load')}
```

#### Вывод информации о скорости работы

**С версии 2.1.4-pl** в pdoTools 2.x и 3.x доступен метод `{$_modx->getInfo(string, bool, string)}`: он возвращает данные о скорости работы системы в текущий момент.

`$_modx` доступен там, где работает Fenom из pdoTools: в чанках, которые обрабатывает pdoTools, и на страницах при включённой настройке `pdotools_fenom_parser`. Без Fenom теги `{$...}` останутся в выводе как есть.

У него три параметра:

- **string `$key`** (`''`, по умолчанию): один ключ из массива данных. Пусто — все данные. Неизвестный ключ не даёт пустую строку: метод вернёт весь массив целиком, и Fenom напечатает `Array` и запишет warning в лог MODX.
- **bool `$string`** (`true`, по умолчанию): работает только при пустом `$key`. `true` — все данные одной строкой через `$tpl`, `false` — массив. Если `$key` задан, этот параметр игнорируется.
- **string `$tpl`** (`'@INLINE {$key}: {$value}'`, по умолчанию): оформление строк. Подходят любые типы чанков pdoTools.

Ключи массива:

| Ключ | Тип | Что значит |
| --- | --- | --- |
| `queries` | int | Сколько запросов к БД выполнилось к моменту вызова |
| `totalTime` | string, напр. `0.1067 s` | Время от старта MODX до вызова |
| `queryTime` | string | Суммарное время запросов к БД |
| `phpTime` | string | `totalTime` минус `queryTime`; считается из уже округлённых строк выше |
| `source` | string | `database`, если ресурс в этом запросе собран из БД, иначе `cache` |
| `log` | string | Тайминги pdoTools, см. ниже |

Значения, кроме `queries`, — отформатированные строки, а не числа: для арифметики нужен `floatval` или прибавление `+ 0`.

Вывод по умолчанию (строка со всеми данными):

```fenom
{$_modx->getInfo()}
// queries: 10
// totalTime: 0.2009 s
// queryTime: 0.0068 s
// phpTime: 0.1941 s
// source: database
// log: 
// 0.0799329: Compiled Fenom chunk with name "99b821be703cad55f4b80a4566085b53"
// 0.0799999: <b>Total time</b>
// 4 194 304: <b>Memory usage</b>
```

`log` начинается с перевода строки, поэтому после `log:` пустая строка. Каждая запись — `<секунды с 7 знаками>: <сообщение>`, а в конце всегда две служебные строки: `Total time` (от загрузки pdoTools, не от старта MODX) и `Memory usage`.

Записи в `log` — тайминги того экземпляра pdoTools, который обслуживает `$_modx` (компиляции чанков Fenom и подобные события с начала запроса). Это не лог сниппета из `&showLog`: каждый сниппет pdoTools создаёт отдельный `pdoFetch` со своим списком таймингов. Каждый вызов `getInfo()` в строковом режиме сам обрабатывает чанки для шести ключей, поэтому в `log` следующего вызова появятся записи `Created inline ...` и `Compiled Fenom chunk ...` от предыдущего.

::: warning Снимок в момент вызова

Цифры берутся в тот момент, когда выполняется `getInfo()`, а не в конце страницы. На странице с Fenom-парсером вызов срабатывает раньше некэшированных сниппетов `[[!...]]`: их запросы и время в снимок не попадут, даже если `getInfo()` стоит в самом конце шаблона.
:::

Вывод конкретного значения:

```fenom
{$_modx->getInfo('totalTime')}
// 0.1067 s
{$_modx->getInfo('source')}
// database
```

Оформление строк в свой чанк:

```fenom
{$_modx->getInfo('', true, '@INLINE {$key} => {$value}')}
// queries => 39
// totalTime => 0.1155 s
// queryTime => 0.0091 s
// phpTime => 0.1064 s
// source => database
```

Значение `log` многострочное, поэтому последняя строка в выводе растянется на все записи таймингов.

Ключи можно выводить через лексикон. Учтите: готовых строк `pdotools_queries`, `pdotools_totalTime`, `pdotools_queryTime`, `pdotools_phpTime`, `pdotools_source` и `pdotools_log` в поставленном лексиконе pdoTools нет — без ваших переводов пример ниже напечатает те же сырые ключи (`pdotools_queries => ...`). Добавьте эти ключи в тему лексикона (свою тему или тему `pdotools:default`), загрузите её и выводите через `$_modx->lexicon()`:

```fenom
{$_modx->lexicon->load('pdotools:default')}
{$_modx->getInfo('', true, '@INLINE {$_modx->lexicon("pdotools_" ~ $key)} => {$value}')}
```

Или оформить произвольно, без лексиконов: присвоить переменной массив данных и вывести его ключи:

```fenom
{set $info = $_modx->getInfo('', false)}
Время работы: {$info.totalTime}
Время запросов: {$info.queryTime}
Количество запросов: {$info.queries}
Источник: {$info.source}
Лог: {$info.log}
```

Вывод только для пользователей, авторизованных в менеджере. Сам `getInfo()` права не проверяет: без такой обёртки данные увидит любой посетитель.

```fenom
{if $_modx->hasSessionContext('mgr')}
  {$_modx->getInfo()}
{/if}
```

#### Остальные методы

Эти методы знакомы разработчикам MODX, поэтому ограничимся примерами:

```fenom
{$_modx->regClientCss('/assets/css/style.css')}
{$_modx->regClientScript('/assets/css/script.js')}

{$_modx->sendForward(10)}
{$_modx->sendRedirect('http://yandex.ru')}

{$_modx->setPlaceholder('key', 'value')}
{$_modx->getPlaceholder('key')}

{if $res = $_modx->findResource('url-to/doc/')}
  {$_modx->sendRedirect( $_modx->makeUrl($res) )}
{/if}
```

Ресурсы можно получать и выводить без сниппетов:

```fenom
{var $resources = $_modx->getResources(
  ['published' => 1, 'deleted' => 0],
  ['sortby' => 'id', 'sortdir' => 'ASC', 'limit' => 50]
)}
{foreach $resources as $resource}
  {$_modx->getChunk('@INLINE <p>{$id} {$pagetitle}</p>', $resource)}
{/foreach}
```

В класс периодически добавляются новые методы, смотрите их в исходниках вашей линии (2.x — `microMODX`, 3.x — `Support\App`).

### Модификаторы {#modifikatory}

Fenom умеет использовать сниппеты MODX в качестве модификаторов.
Например, установив компонент [**dateAgo**](/components/dateago), вы сразу можете использовать его для вывода дат:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago}</p>',
]}
```

:::

Так же работают **Jevix** и любые другие сниппеты-фильтры MODX, которые принимают параметры `$input` и `$options`, согласно [документации](/system/basics/modifiers/).

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &includeContent=`1`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago} {$content | jevix}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'includeContent' => 1,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago} {$content | jevix}</p>',
]}
```

:::

Модификаторы могут работать последовательно:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &includeContent=`1`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | date_format:"%Y-%m-%d %H:%M:%S" | dateago}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'includeContent' => 1,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | date_format:"%Y-%m-%d %H:%M:%S" | dateago}</p>',
]}
```

:::

Если модификатор не найден, переменная останется необработанной, а в логе ошибок появится запись.

### Объединение массивов

::: tip 3.1.0+ · MODX 3 и 2.14.0+ · MODX 2
PHP-функция `array_merge` в Fenom разрешена по умолчанию (отдельная запись в `pdotools_fenom_options` не нужна).
:::

```fenom
{set $arr1 = [2,15,55]}
{set $arr2 = [44,88,11]}
{set $arr = $arr1 | array_merge : $arr2}
<pre>
  {$arr | print_r}
</pre>
```

#### Приведение типов

::: tip 3.1.0+ · MODX 3
Приведение значения соответствующей PHP-функцией.
:::

```fenom
{'1' | boolval}      // true
{'3.14' | floatval}  // 3.14
{'3.14' | doubleval} // 3.14
{'42abc' | intval}   // 42
{42 | strval}        // "42"
```

#### Встроенные модификаторы

В Fenom доступны следующие модификаторы (в скобках — равноценные синонимы):

| Модификатор | Синонимы | Группа |
|---|---|---|
| `date_format` | — | Встроенные модификаторы |
| `date` | — | Встроенные модификаторы |
| `escape` | e | Встроенные модификаторы |
| `unescape` | — | Встроенные модификаторы |
| `truncate` | ellipsis | Встроенные модификаторы |
| `strip` | — | Встроенные модификаторы |
| `length` | len, strlen | Встроенные модификаторы |
| `in` | — | Встроенные модификаторы |
| `iterable` | — | Встроенные модификаторы |
| `replace` | — | Встроенные модификаторы |
| `ereplace` | — | Встроенные модификаторы |
| `match` | `fnmatch` (3.2.0+ · MODX 3) | Встроенные модификаторы |
| `ematch` | — | Встроенные модификаторы |
| `split` | — | Встроенные модификаторы |
| `esplit` | — | Встроенные модификаторы |
| `join` | — | Встроенные модификаторы |
| `number` | number_format | Встроенные модификаторы |
| `rand` | — | Встроенные модификаторы |
| `md5, sha1, crc32` | — | Встроенные модификаторы |
| `urldecode, urlencode, rawurldecode` | — | Встроенные модификаторы |
| `base64_decode, base64_encode` | — | Встроенные модификаторы |
| `json_encode` | toJSON | Встроенные модификаторы |
| `json_decode` | fromJSON | Встроенные модификаторы |
| `http_build_query` | — | Встроенные модификаторы |
| `print_r` | — | Встроенные модификаторы |
| `var_dump` | dump | Встроенные модификаторы |
| `nl2br` | — | Встроенные модификаторы |
| `lower` | low, lcase, lowercase, strtolower | Встроенные модификаторы |
| `upper` | up, ucase, uppercase, strtoupper | Встроенные модификаторы |
| `ucwords` | — | Встроенные модификаторы |
| `ucfirst` | — | Встроенные модификаторы |
| `htmlent` | htmlentities | Встроенные модификаторы |
| `limit` | — | Встроенные модификаторы |
| `esc` | tag | Встроенные модификаторы |
| `notags` | striptags, stripTags, strip_tags | Встроенные модификаторы |
| `stripmodxtags` | — | Встроенные модификаторы |
| `cdata` | — | Встроенные модификаторы |
| `reverse` | strrev | Встроенные модификаторы |
| `wordwrap` | — | Встроенные модификаторы |
| `wordwrapcut` | — | Встроенные модификаторы |
| `fuzzydate` | — | Встроенные модификаторы |
| `declension` | decl | Встроенные модификаторы |
| `ismember` | memberof, mo | Встроенные модификаторы |
| `isloggedin, isnotloggedin` | — | Встроенные модификаторы |
| `url` | — | Встроенные модификаторы |
| `lexicon` | — | Встроенные модификаторы |
| `user` | userinfo | Встроенные модификаторы |
| `resource` | — | Встроенные модификаторы |
| `print` | — | Встроенные модификаторы |
| `reset / end` | — | Встроенные модификаторы |
| `setOption` | — | Встроенные модификаторы |
| `config` | — | Встроенные модификаторы |
| `option` | getOption | Встроенные модификаторы |
| `setPlaceholder` | toPlaceholder | Встроенные модификаторы |
| `placeholder` | fromPlaceholder | Встроенные модификаторы |
| `cssToHead` | — | Встроенные модификаторы |
| `htmlToHead` | — | Встроенные модификаторы |
| `htmlToBottom` | — | Встроенные модификаторы |
| `jsToHead` | — | Встроенные модификаторы |
| `jsToBottom` | — | Встроенные модификаторы |
| `preg_quote` | — | PCRE модификаторы |
| `preg_match` | — | PCRE модификаторы |
| `preg_get` | — | PCRE модификаторы |
| `preg_get_all` | — | PCRE модификаторы |
| `preg_grep` | — | PCRE модификаторы |
| `preg_replace` | — | PCRE модификаторы |
| `preg_filter` | — | PCRE модификаторы |
| `preg_split` | — | PCRE модификаторы |

- **date_format**: форматирование даты (в 2.x — через `strftime`, в 3.x формат автоматически конвертируется в `date()`). Если переменная пуста, выводится текущее время.

    ```fenom
    {'2015-01-10 12:45' | date_format : '%d.%m.%Y'} // 10.01.2015
    {'' | date_format : '%Y'} // текущий год
    ```

- **date**: форматирование даты через функцию `date`. Если переменная пуста, выводится текущее время.

    ```fenom
    {'2015-01-10 12:45' | date : 'd.m.Y'} // 10.01.2015
    {'' | date : 'Y'} // текущий год
    ```

    Для получения даты +1 день используется формат PHP-функции [date()](https://www.php.net/manual/ru/function.date.php).

    ```fenom
    {'+1 days' | date : 'Y-m-d'} // завтра
    ```

- **escape (e)**: экранирование переменной. Первым параметром принимает режим работы, вторым - кодировку.

    ```fenom
    {'<p>value</p>' | escape : 'html' : 'utf-8'} // &lt;p&gt;value&lt;/p&gt;
    {'http://site.com/?key=value' | escape : 'url'} // http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue
    {['key' => 'value'] | escape : 'js'}
    ```

- **unescape**: декодирование переменной

    ```fenom
    {'&lt;p&gt;value&lt;/p&gt;' | unescape : 'html' : 'utf-8'} // <p>value</p>
    {'http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue' | unescape : 'url'} // http://site.com/?key=value
    {'{"key":"value"}' | unescape : 'js'}
    ```

- **truncate (ellipsis)**: обрезает переменную до определённой длины, по умолчанию 80 символов.
    Необязательный второй параметр — строка, которая выводится в конце обрезанной переменной; её символы не входят в общую длину.
    По умолчанию обрезка идёт по словам; переключатели обрезки задаются следующими параметрами после строки-окончания.

    ```fenom
    {var $str = 'very very long string'}
    {$str | truncate : 10 : ' read more...'} // very very read more...
    {$str | truncate : 5 : ' ... ' : true : true} // very ... string
    ```

- **strip**: убирает пробелы в начале и конце текста. Если указан дополнительный параметр, то убираются и все повторяющиеся пробелы в тексте.

    ```fenom
    {'text     with      spaces' | strip : true} // text with spaces
    ```

- **length (len, strlen)**: выводит длину переменной. Может принимать строку или массив.

    ```fenom
    {'var' | length} // 3
    {['key' => 'value'] | len} // 1
    ```

- **in**: оператор проверки наличия подстроки в строке или значения в массиве

    ```fenom
    {var $key = '10'}
    // строка
    {if $key | in : 'У меня 10 яблок'}
      Ключ найден
    {/if}
    // массив + тернарный оператор
    {$key | in : [1, 3, 42] ? 'ключ найден' : 'не найден'}
    ```

- **iterable**: проверка возможности перебора переменной

    ```fenom
    {var $array = ['key' => 'value']}
    {if $array | iterable}
      {foreach $array as $key => $value}
        <p>{$key} is {$value}</p>
      {/foreach}
    {/if}
    ```

- **replace**: заменяет все вхождения строки поиска на строку замены

    ```fenom
    {$fruits | replace : "pear" : "orange"} // все pear будут заменены на orange
    ```

- **ereplace**: выполняет поиск и замену по регулярному выражению.

    ```fenom
    {'April 15, 2014' | ereplace : '/(\w+) (\d+), (\d+)/i' : '${1}1, $3'} // April1, 2014
    ```

- **match**: проверяет совпадение строки с шаблоном через функцию `fnmatch`. Можно использовать простые маски:

    ```fenom
    {if $color | match : '*gr[ae]y'}
    какой-то оттенок серого
    {/if}
    ```

- **ematch**: выполняет проверку на соответствие регулярному выражению

    ```fenom
    {if $color | ematch : '/^(.*?)gr[ae]y$/i'}
    какой-то оттенок серого
    {/if}
    ```

- **split**: разбивает строку и возвращает массив, используя первый параметр в качестве разделителя (по умолчанию `,`).

    ```fenom
    {var $fruits = 'banana,apple,pear' | split} // ["banana", "apple", "pear"]
    {var $fruits = 'banana,apple,pear' | split : ',apple,'} // ["banana", "pear"]
    ```

- **esplit** разбивает строку по регулярному выражению в первом параметре (по умолчанию `/,\s*/`).

    ```fenom
    {var $fruits = 'banana, apple, pear' | esplit} // ["banana", "apple", "pear"]
    {var $fruits = 'banana; apple; pear' | esplit : '/;\s/'} // ["banana", "apple", "pear"]
    ```

- **join**: объединяет элементы массива в строку, используя первый параметр в качестве соединителя (по умолчанию `,`).

    ```fenom
    {var $fruits1 = ["banana", "apple", "pear"]}
    {$fruits1 | join} // banana, apple, pear
    {$fruits1 | join : 'is not'} // banana is not apple is not pear
    ```

- **number (number_format)**: форматирование числа php функцией `number_format()`

    ```fenom
    {var $number = 10000}
    {$number | number : 0 : '.' : ' '} // выведет 10 000
    ```

- **rand**: генерация случайного числа через PHP-функцию `rand()`

    ```fenom
    {rand(1, 10)} // выведет случайное число от 1 до 10
    ```

- **md5, sha1, crc32**: подсчёт контрольной суммы строки разными алгоритмами

    ```fenom
    {'text' | md5} // 1cb251ec0d568de6a929b520c4aed8d1
    {'text' | sha1} // 372ea08cab33e71c02c651dbc83a474d32c676ea
    {'text' | crc32} // 999008199
    ```

- **urldecode, urlencode, rawurldecode**: обработка строки соответствующей PHP функцией.

    ```fenom
    {'http://site.com/?key=value' | urlencode} // http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue
    {'http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue' | urldecode} // http://site.com/?key=value
    ```

- **base64_decode, base64_encode**: кодирование и декодирование строки алгоритмом base 64

    ```fenom
    {'text' | base64_encode} // dGV4dA==
    {'dGV4dA==' | base64_decode} // text
    ```

- **json_encode (toJSON), json_decode (fromJSON)**

    ```fenom
    {'{"key":"value"}' | fromJSON} // ["key" => "value"]
    {["key" => "value"] | toJSON} // {"key":"value"}
    ```

- **http_build_query**: генерация URL-кодированной строки из массива

    ```fenom
    {['foo'=>'bar','baz'=>'boom'] | http_build_query} // foo=bar&baz=boom
    ```

- **print_r**: распечатка переменной через PHP функцию. Если передан параметр, то можно сохранить результат.

    ```fenom
    {var $printed = (['key' => 'value'] | print_r : true)} // Array ( [key] => value )
    ```

- **var_dump (dump)**: распечатка переменной вместе с типом

- **nl2br**: вставляет HTML-код разрыва строки перед каждым переводом строки

- **lower (low, lcase, lowercase, strtolower)**: перевод строки в нижний регистр

    ```fenom
    {'Текст для проверки' | lower} // текст для проверки
    ```

- **upper (up, ucase, uppercase, strtoupper)**: перевод строки в верхний регистр

    ```fenom
    {'Текст для проверки' | upper} // ТЕКСТ ДЛЯ ПРОВЕРКИ
    ```

- **ucwords**: преобразует в верхний регистр первый символ каждого слова в строке, а остальные символы в нижний

    ```fenom
    {'теКст Для провЕрки' | ucwords} // Текст Для Проверки
    ```

- **ucfirst**: преобразует в верхний регистр первый символ первого слова в строке, а остальные символы в нижний

    ```fenom
    {'теКст Для провЕрки' | ucfirst} // Текст для проверки
    ```

- **htmlent (htmlentities)**: преобразует все возможные символы в соответствующие HTML-сущности

    ```fenom
    {'<b>Текст для проверки</b>' | htmlent} // &lt;b&gt;Текст для проверки&lt;/b&gt;
    ```

- **limit**: обрезка строки до указанного количества символов

    ```fenom
    {'Привет, как дела' | limit : 6} // Привет
    ```

- **esc (tag)**: экранирование HTML и MODX тегов

    ```fenom
    {'Привет, [[+username]]' | esc} // тег username не будет обработан
    ```

- **notags (striptags, stripTags, strip_tags)**: удаление HTML тегов из строки

    ```fenom
    {'<b>Привет!</b>' | notags} // Привет!
    ```

- **stripmodxtags**: удаление тегов MODX из строки

    ```fenom
    {'Привет, [[+username]]' | stripmodxtags} // Привет,
    ```

- **cdata**: оборачивает вывод тегами CDATA. Обычно это нужно для экранирования значений в XML разметке.
- **reverse (strrev)**: переворачивает строку символ за символом

    ```fenom
    {'mirrortext' | reverse} // txetrorrim
    ```

- **wordwrap**: вставляет перенос строки после каждого n-ого символа (слова не разбиваются)

    ```fenom
    {'very very long text' | wordwrap : 3} // very<br />very<br />long<br />text
    ```

- **wordwrapcut**: вставляет перенос строки после каждого n-ого символа, даже если этот символ будет внутри слова

    ```fenom
    {'very very long text' | wordwrapcut : 3} // ver<br />y<br />ver<br />y<br />lon<br />g<br />tex<br />t
    ```

- **fuzzydate**: выводит дату относительно сегодня и вчера, используя словари системы. Если прошло больше 2 дней, то форматирует дату (в 2.x — через `formatDate`, в 3.x — через `formatDateTime`).

    ```fenom
    {'2016-03-20 13:15' | fuzzydate : '%d.%m.%Y'} // 20.03.2016
    {'' | date : 'Y-m-d 13:15' | fuzzydate} // сегодня в 01:15 PM
    ```

- **declension (decl)**: склоняет слово, следующее за числом по правилам русского языка. Например: 1 яблоко, 2 яблока, 10 яблок. Второй параметр задаёт, выводить ли само число. По умолчанию выводится только подходящий вариант слова. Разделитель вариантов задаётся третьим параметром, по умолчанию `|`.

    ```fenom
    {6 | declension : 'яблоко|яблока|яблок'} // яблок
    {3 | declension : 'яблоко|яблока|яблок' : true} // 3 яблока
    {101 | decl : 'яблоко,яблока,яблок' : false : ','} // яблоко
    ```

- **ismember (memberof, mo)**: проверка принадлежности пользователя к группе или группам пользователей MODX. Если переменная пуста, то проверка проводится для текущего пользователя.

    ```fenom
    {1 | ismember : 'Administrator'} // true
    {0 | ismember : ['Administrator', 'Manager']} // false
    ```

- **isloggedin, isnotloggedin**: проверка авторизации текущего пользователя в контексте. Если контекст не указан, то проверяется текущий.

    ```fenom
    {'' | isloggedin : 'web'} // true
    {'' | isnotloggedin : 'web'} // false
    ```

- **url**: генерация ссылки на документ системы через `modX::makeUrl`.

    ```fenom
    {10 | url}
    {10 | url : ['scheme' => 'full'] : ['param' => 'value']}
    ```

- **lexicon**: вывод записи из словарей системы через `modX::lexicon`. Некоторые словари предварительно нужно загрузить.

    ```fenom
    {$_modx->lexicon->load('en:core:default')}
    {'action_err_nfs' | lexicon : ['id' => 25] : 'en'} // No action with 25 found.
    ```

- **user (userinfo)**: вывод поля пользователя системы

    ```fenom
    {1 | user : 'fullname'} // Administrator
    ```

- **resource**: вывод поля документа системы. Можно выводить и ТВ параметры

    ```fenom
    {1 | resource : 'longtitle'} // Home page
    {1 | resource : 'my_tv'} // My_tv value
    ```

- **print**: функция распечатки и экранирования любых переменных. Очень удобно использовать для отладки, когда нужно узнать, что находится внутри. Единственный параметр указывает, нужно ли обернуть данные в тег `<pre>` (по умолчанию - да).

    ```fenom
    {1 | resource | print} // распечатает массив с данными всего ресурса
    {0 | user : 'extended' | print : false} // распечатает массив поля `extended` текущего пользователя в одну строку
    ```

- **reset / end**: PHP-функции `reset()` и `end()` для массива — первый и последний элементы (обе линии).

- **setOption**: выставление значения в массив `modX::config`. Обязательно нужно указать ключ значения в массиве. **Только pdoTools 2.x (MODX 2)**, и там модификатор помечен deprecated: его использование пишет запись в лог. В 3.x модификатор удалён.

    ```fenom
    {'Новое имя сайта' | setOption : 'site_name'}
    ```

- **config**: алиас модификатора **option** для чтения значения из `modX::config` (обе линии).

- **option (getOption)**: получение значения из массива `modX::config`

    ```fenom
    {'site_name' | option} // Новое имя сайта
    ```

- **setPlaceholder (toPlaceholder)**: выставление значения в массив `modX::placeholders`. Обязательно нужно указать ключ значения в массиве.

    ```fenom
    {'My text' | setPlaceholder : 'my_text'}
    ```

- **placeholder (fromPlaceholder)**: получение значения из массива `modX::placeholders`.

    ```fenom
    {'my_text' | placeholder} // My text
    ```

- **cssToHead**: регистрация CSS кода в шапке страницы
- **htmlToHead**: регистрация произвольного HTML в шапке страницы
- **htmlToBottom**: регистрация произвольного HTML в подвале страницы
- **jsToHead**: регистрация javascript файла в шапке страницы. Если передать параметром `true`, то можно регистрировать сразу код.
- **jsToBottom**: регистрация javascript в подвале страницы. Если передать параметром `true`, то можно регистрировать сразу код.

    ```fenom
    {'<script>alert();</script>' | jsToBottom : true} // При загрузке страницы будет javascript alert
    ```

::: warning
Для работы функций регистрации на странице должны быть теги `head` и `body`
:::

#### PCRE модификаторы

- **preg_quote**: добавляет обратный слэш перед каждым служебным символом. Это полезно, если в шаблоне участвуют строковые переменные, значение которых меняется в процессе работы скрипта. В регулярных выражениях служебными считаются следующие символы:

    ```php
    . \ + * ? [ ^ ] $ ( ) { } = ! < > | : -
    ```

- **preg_match**: выполняет проверку на соответствие регулярному выражению

    Например, выведем _email_, если он соответствует регулярному выражению:

    ```fenom
    {if 'email@mail.ru'|preg_match : '/^.+@.+\\.\\w+$/' }
    email
    {/if}
    ```

- **preg_get**: выполняет поиск по регулярному выражению, результат содержит первый набор вхождений

    Например, получим первое изображение из поля _content_:

    ```fenom
    {set $image = $_modx->resource.content|preg_get : '!http://.+\.(?:jpe?g|png|gif)!Ui'}
    ```

- **preg_get_all**: выполняет поиск по регулярному выражению, результат содержит набор всех вхождений
- **preg_grep**: возвращает массив вхождений, которые соответствуют шаблону

    Например, получим только _даты_:

    ```fenom
    {["26-04-1974", "Сергей", "27-11-1977", "Юля"] | preg_grep : "/(\d{2})-(\d{2})-(\d{4})/" | print_r : true}
    ```

- **preg_replace**: выполняет поиск и замену по регулярному выражению

    Например, выведем название сайта без _http_:

    ```fenom
    Website: {'http://site.name'|preg_replace : '~^https?://~': ''}
    ```

- **preg_filter**: выполняет поиск и замену по регулярному выражению идентична _preg_replace_ за исключением того, что возвращает только те значения, в которых найдено совпадение

- **preg_split**: разбивает строку по регулярному выражению

    Например:

    ```fenom
    {'I love MODX' | preg_split : '/ /' | print_r : true}// Array ( [0] => I [1] => love [2] => MODX )
    ```

- Простая конкатенация массивов (можно использовать теги HTML)

    Пример:

    ```fenom
    {set $array = [1,2,3,4]}

    {set $output}
      {foreach $array as $item}{$item}{/foreach}
    {/set}

    {$output} //Вывод 1234
    ```

#### Собственные модификаторы

Сниппет-фильтр принимает два параметра: обязательный `$input` и необязательный `$options`. Возвращать он может только строки.

В качестве примера создадим сниппет **randomize**: он берёт полученную строку и прибавляет к ней случайный набор символов.
В параметре можно передать количество добавляемых символов:

```php
<?php
if (empty($options)) {
  $options = 10;
}
$rand = md5(rand());

return $input . ' ' . substr($rand, 0, $options);
```

Теперь новый модификатор можно использовать как в Fenom:

```fenom
{'any text' | randomize : 5}
```

так и в MODX

```modx
[[!*pagetitle:randomize=`5`]]
```

#### Собственные модификаторы Fenom

Начиная с версии **2.6.0**, для добавления модификаторов можно использовать системное событие **pdoToolsOnFenomInit**:

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    /** @var Fenom $fenom
      Мы получаем переменную $fenom при его первой инициализации, так что можем добавить
      модификатор "website" для вывода имени домена из произвольной ссылки.
    */
    $fenom->addModifier('website', function ($input) {
      if (!$url = parse_url($input)) {
        return $input;
      }
      $output = str_replace('www.', '', $url['host']);

      return strtolower($output);
    });
    break;
}
```

Теперь модификатор _website_ можно использовать в любых чанках и шаблонах Fenom:

```fenom
<a href="{$link}" target="blank">{$link | website}</a>
```

Такие модификаторы - внутренние методы Fenom, поэтому работают быстрее сниппетов: не нужно ни запроса в БД для загрузки, ни кэширования кода в файл для запуска.

#### Примеры полезных собственных модификаторов Fenom

##### Время чтения

Модификатор рассчитывает время чтения содержимого страницы: удобно для блогов и разделов со статьями.

```php
$fenom->addModifier('readingtime', static function (string $input, int $threshold = 200) {
  $words = count(preg_split('~[^\p{L}\p{N}\']+~u', strip_tags($input)));
  return ceil($words / $threshold) ?: 0;
});
```

Использовать можно так: `{$_modx->resource.content | readingtime : 150 | decl : 'минута|минуты|минут' : true}`

#### Собственные теги Fenom

В Fenom можно создавать собственные теги:

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    $fenom->addCompiler('exit', function () {
      return "return;";
    });
    break;
}
```

Теперь работу шаблонизатора можно прервать через `{exit}`:

```fenom
тут текст
{exit}
тут текст после exit
вывод "тут текст"
```

### Расширение шаблонов

Fenom позволяет включать одни чанки (шаблоны) в другие и даже расширять их.

Например, можно подгрузить содержимое чанка:

```fenom
Обычный чанк {include 'имя чанка'}
Шаблон modTemplate {include 'template:имя шаблона'}
Чанк с набором параметров
{include 'chunk@propertySet'}
{include 'template:Name@propertySet'}
```

Подробнее про {[include](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/include.md)} читайте в официальной документации.

Более интересная функция - {[extends](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/extends.md)} шаблонов. На страницах для неё дополнительно нужна включённая настройка **pdotools_fenom_parser** (проверяйте на стенде).

Пишем базовый шаблон "Fenom Base":

```fenom
<!DOCTYPE html>
<html lang="en">
  <head>
    {include 'head'}
  </head>
  <body>
    {block 'navbar'}
      {include 'navbar'}
    {/block}
    <div class="container">
      <div class="row">
        <div class="col-md-10">
          {block 'content'}
            {$_modx->resource.content}
          {/block}
        </div>
        <div class="col-md-2">
          {block 'sidebar'}
            Sidebar
          {/block}
        </div>
      </div>
      {block 'footer'}
        {include 'footer'}
      {/block}
    </div>
  </body>
</html>
```

Он включает обычные чанки (в них обычные плейсхолдеры MODX от компонента **Theme.Bootstrap**) и определяет блоки `{block}`, которые можно расширить в другом шаблоне.

Теперь пишем "Fenom Extended":

```fenom
{extends 'template:Fenom Base'}

{block 'content'}
  <h3>{$_modx->resource.pagetitle}</h3>
  <div class="jumbotron">
    {parent}
  </div>
{/block}
```

Так один базовый шаблон расширяется дочерними.

Так же можно писать и расширять чанки: для modTemplate указывайте префикс **template:**, чанкам он не нужен. Чанки работают по умолчанию во всех `{include}` и `{extends}`.

::: warning
При наследовании Fenom требует хотя бы одного блока в шаблоне. Унаследовать базовый шаблон одной строкой `{extends 'template:Fenom Base'}` нельзя, будет ошибка 502 на уровне PHP. Объявите любой блок или переопределите блок из базового шаблона:
:::

```fenom
{extends 'template:Fenom Base'}
{block 'empty'}{/block}
```

### Тестирование производительности

Замеры ниже — исторический стенд автора (1000 ресурсов, его железо и версии); на вашем сайте цифры будут другими — проверяйте `&showLog`.

Скрипты ниже меряют время от старта MODX (`$modx->startTime`): в него входят загрузка MODX, подключение к БД и выборка строк в том же цикле, а `memory_get_usage()` — память всего процесса после загрузки. Это время всего скрипта, а не только обработки чанков. Чтобы сравнить именно чанки, выбирайте строки заранее и замеряйте `microtime(true)` только вокруг цикла обработки, по нескольким прогонам.

::: details Исторические скрипты и таблицы замеров

Создайте новый сайт и добавьте в него 1000 ресурсов таким консольным скриптом:

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');

for ($i = 1; $i <= 1000; $i++) {
  $modx->runProcessor('resource/create', array(
    'parent' => 1,
    'pagetitle' => 'page_' . rand(),
    'template' => 1,
    'published' => 1,
  ));
}
```

Затем создайте два чанка, `modx` и `fenom`, с таким содержимым:

:::code-group

```modx
<p>[[+id]] - [[+pagetitle]]</p>
```

```fenom
<p>{$id} - {$pagetitle}</p>
```

:::

Добавьте два консольных скрипта тестирования. Для родного парсера MODX:

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');

$res = '';
$c = $modx->newQuery('modResource');
$c->select($modx->getSelectColumns('modResource'));
$c->limit(10);
if ($c->prepare() && $c->stmt->execute()) {
  while ($row = $c->stmt->fetch(PDO::FETCH_ASSOC)) {
    $res .= $modx->getChunk('modx', $row);
  }
}
echo number_format(microtime(true) - $modx->startTime, 4), 's<br>';
echo number_format(memory_get_usage() / 1048576, 4), 'mb<br>';
echo $res;
```

И для pdoTools:

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');
$pdoTools = $modx->getService('pdoTools');

$res = '';
$c = $modx->newQuery('modResource');
$c->select($modx->getSelectColumns('modResource'));
$c->limit(10);
if ($c->prepare() && $c->stmt->execute()) {
  while ($row = $c->stmt->fetch(PDO::FETCH_ASSOC)) {
    $res .= $pdoTools->getChunk('fenom', $row);
    //$res .= $pdoTools->getChunk('modx', $row);
  }
}
echo number_format(microtime(true) - $modx->startTime, 4), 's<br>';
echo number_format(memory_get_usage() / 1048576, 4), 'mb<br>';
echo $res;
```

pdoTools понимает оба синтаксиса, поэтому для него два теста: в режиме тегов MODX и в режиме Fenom.
В скриптах указан `limit = 10`. В таблице — результаты при росте `limit`:

| Limit | MODX             | pdoTools (MODX)  | pdoTools (Fenom) |
|-------|------------------|------------------|------------------|
| 10    | 0.0369s 8.1973mb | 0.0136s 7.6760mb | 0.0343s 8.6503mb |
| 100   | 0.0805s 8.1996mb | 0.0501s 7.6783mb | 0.0489s 8.6525mb |
| 500   | 0.2498s 8.2101mb | 0.0852s 7.6888mb | 0.0573s 8.6630mb |
| 1000  | 0.4961s 8.2232mb | 0.1583s 7.7019mb | 0.0953s 8.6761mb |

Теперь усложним чанки: добавим генерацию ссылки для ресурса и вывод `menutitle`:

:::code-group

```modx
<p><a href="[[~[[+id]]]]">[[+id]] - [[+menutitle:default=`[[+pagetitle]]`]]</a></p>
```

```fenom
<p><a href="{$_modx->makeUrl($id)}">{$id} - {$menutitle ?: $pagetitle}</a></p>
```

:::

| Limit | MODX             | pdoTools (MODX)  | pdoTools (Fenom) |
|-------|------------------|------------------|------------------|
| 10    | 0.0592s 8.2010mb | 0.0165s 7.8505mb | 0.0346s 8.6539mb |
| 100   | 0.1936s 8.2058mb | 0.0793s 7.8553mb | 0.0483s 8.6588mb |
| 500   | 0.3313s 8.2281mb | 0.2465s 7.8776mb | 0.0686s 8.6811mb |
| 1000  | 0.6073s 8.2560mb | 0.4733s 7.9055mb | 0.1047s 8.7090mb |

Как видно из таблиц, оба варианта pdoTools быстрее родного парсера MODX на всех лимитах. Fenom при `limit = 10` медленнее pdoTools в синтаксисе MODX: шаблон чанка компилируется один раз на чанк в процессе (и в запросе), и на десяти строках эта компиляция ещё не окупается. Начиная примерно с 100 строк Fenom выигрывает и у MODX-синтаксиса pdoTools.

:::

#### Перепроверка на MODX 2 и MODX 3

15 декабря 2026 года те же чанки прогнали на стендах MODX 2.8.8 + PHP 7.4 (pdoTools 2.x) и MODX 3.2.4 + PHP 8.2 (pdoTools3) другой методикой: строки выбираются заранее, замеряется только цикл `getChunk`, медиана из 5 прогонов после одного прогрева. На стендах 395 и 265 ресурсов, поэтому для лимитов 500 и 1000 строки циклически повторяются. Вывод всех трёх вариантов на каждом лимите байт в байт одинаковый.

Простой чанк `<p>[[+id]] - [[+pagetitle]]</p>` / `<p>{$id} - {$pagetitle}</p>`, 1000 строк, секунды:

| Линия | MODX | pdoTools (MODX) | pdoTools (Fenom) |
| --- | --- | --- | --- |
| 2.x (MODX 2) | 0.1148 | 0.0127 | 0.0029 |
| 3.x (MODX 3) | 0.1296 | 0.0158 | 0.0059 |

Усложнённый чанк со ссылкой и `menutitle`, 1000 строк, секунды:

| Линия | MODX | pdoTools (MODX) | pdoTools (Fenom) |
| --- | --- | --- | --- |
| 2.x (MODX 2) | 0.1423 | 0.0830 | 0.0073 |
| 3.x (MODX 3) | 0.1616 | 0.0954 | 0.0141 |

Холодный старт Fenom (первая обработка чанка в процессе, без прогрева) на 1000 строках: 0.0141 с на MODX 2 и 0.0344 с на MODX 3 против 0.0029/0.0059 с в прогретом цикле; на 10 строках компиляция даёт целиком 0.0137/0.0267 с. То есть выводы исторических таблиц держатся: pdoTools быстрее родного парсера на обеих линиях, Fenom быстрее всех на больших выборках, а на малых его съедает компиляция. Включённая настройка `pdotools_fenom_cache` сохраняет скомпилированный код между запросами; на маленьких чанках разница на стенде оказалась в пределах шума.

## Отключение

Если нужно временно вернуться к родному парсеру MODX, сделать это можно с версии pdoTools 2.8.1.

Зависит от линии компонента:

- **pdoTools 2.x (MODX 2)**: укажите в системной настройке **parser_class** значение **modParser**. Чтобы снова включить pdoParser, верните его имя в эту настройку.
- **pdoTools 3.x (MODX 3)**: укажите в системной настройке **modParser.class** значение **modParser** (стандартный парсер MODX). Чтобы снова включить pdoParser, верните значение `\ModxPro\PdoTools\Parsing\Parser`.

## Проблемы и решения

При работе с pdoParser и Fenom вы можете увидеть белый экран вместо страницы сайта. Сергей Шлоков в статье [Почему не работает тег ignore](https://modzone.ru/blog/2017/10/06/why-doesnt-work-tag-ignore/) разобрал механику работы pdoParser и причину такой ошибки.

Если сайт отдаёт белую страницу или ошибку 500, а в журнале появляется запись вида:

```php
(ERROR @ /public_html/core/components/pdotools/model/pdotools/pdotools.class.php : 582) Unexpected token 'm' in expression in file:chunks/metrika.tpl line 3, near '{(m' <- there
```

значит Fenom пытается обработать конструкцию в фигурных скобках и не распознаёт её. Используйте одно из решений ниже.

### Пробелы вокруг фигурных скобок

Поставьте пробелы вокруг фигурных скобок: больше ничего не требуется.

```js
function(){ //code }
```

### Тег {ignore}

Пробелы вокруг скобок не всегда удобно расставлять: кода много, он меняется, и скобку можно пропустить. В таких случаях используйте тег `{ignore}`:

```fenom
{ignore}
  function(){ //code }
{/ignore}
```

Внутри этого тега Fenom не работает.
Тег `{ignore}` должен присутствовать в итерации, после которой больше не будет тегов Fenom. Добиться этого удаётся не всегда.
При использовании файловых элементов эта ситуация всё равно возникает.

### От автора сайта modzone

Если {ignore} не помог, в статье по ссылке выше есть два варианта решения.

1. Указать в шаблоне кэшируемый тег `[[*content]]` вместо `{$_modx->resource.content}`.
2. Перенести блок с тегом {ignore} в ресурс (зачастую такие теги размещают в чанках).

### JS-код в конце страницы

Для подключения JS-кода удобно использовать модификатор `jsToBottom`.
@iWatchYouFromAfar приводит такой пример:

```fenom
{'
<script type="text/javascript">
  {Скрипт Google аналитики или Яндекс.Метрики}
</script>
' | jsToBottom : true}
```

### Свой модификатор ignore

Свой модификатор ignore можно написать через событие **pdoToolsOnFenomInit**, без отдельного сниппета. Вариант удобен, когда `{}` используется вне JS-кода, например в разметке элемента.

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    $fenom->addModifier('ignore', function ($input) {
      $output = '{ignore}' . $input . '{/ignore}';
      return $output;
    });
    break;
}
```

Использование:

```fenom
<div data-attr='{'{"0":{"items":1,"nav":"false"},"100":{"items":2}}' | ignore}'>
```

### Примеры

#### Запуск сниппетов в Fenom

**1 способ:**

```fenom
{'!pdoPage' | snippet : [
  'parents' => $_modx->resource.id,
  'limit' => 7,
  'toPlaceholder' => 'result'
]}
{$_modx->getPlaceholder('result')}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

**2 способ:**

```fenom
{$_modx->runSnippet('!pdoPage', [
  'parents' => $_modx->resource.id,
  'limit' => 7,
  'toPlaceholder' => 'result'
])}

{$_modx->getPlaceholder('result')}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

Если нужно вызвать pdoPage без параметров:

1 способ:

```fenom
{'!pdoPage' | snippet}
```

2 способ:

```fenom
{$_modx->runSnippet('!pdoPage')}
```

#### Условие IF

Установим id текущей страницы в переменную:

```fenom
{set $id = $_modx->resource.id}
```

Условие:

```fenom
{if $id == '1'}
<p>Главная страница</p>
{else}
<p>Не главная</p>
{/if}
```

#### Условие IF с использованием тернарного оператора

Установим id текущей страницы в переменную:

```fenom
{set $id = $_modx->resource.id}
```

Условие:

```fenom
{$id == '1' ? '<p>Главная страница</p>' : '<p>Не главная</p>'}
```

#### Вывод чанка

```fenom
{include 'myChunk'}
```

Получение значения TV у произвольного ресурса:

```fenom
{7 | resource: 'tv_name'}
```

**7** — id ресурса

#### Информация о производителе в miniShop2 (только MODX 2 с miniShop2)

```fenom
{$_modx->makeUrl($_pls['vendor.resource'])}
{$_pls['vendor.name']}
{$_modx->getPlaceholder('vendor.name')}
```

#### Получение изображения через переменную с точкой ($\_pls)

```fenom
{$_pls["tv.img"] | phpthumbon : "w=300&h=200&zc=1"}

// Без префикса

{$img | phpthumbon : "w=300&h=200&zc=1"}
```

#### Получение превью изображений в корзине

```fenom
{if $product['120x90']?}
  <img src="{$product['120x90']}" alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
{else}
  <img src="{'assets_url' | option}components/minishop2//web/ms2_small.png"
  srcset="{'assets_url' | option}components/minishop2/img/web/ms2_small@2x.png 2x"
  alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
{/if}
```

#### Вывод текущего года

```fenom
{'' | date : 'Y'}
```

#### Вывод полного URL адреса текущей страницы вместе с протоколом + canonical

```fenom
{$_modx->makeUrl($_modx->resource.id, '', '', 'full')}
<link rel="canonical" href="{$_modx->makeUrl($_modx->resource.id, '', '', 'full')}">
```

#### Вывод базового URL

```fenom
<base href="{$_modx->config.site_url}">
```

#### meta robots

```fenom
{if $_modx->resource.searchable}
  <meta name="robots" content="index, follow">
{else}
  <meta name="robots" content="noindex, nofollow">
{/if}
```

За index/noindex отвечает флажок «Доступен для поиска» в ресурсе.

#### title

Выводит расширенный заголовок в `title`. Если поле не заполнено, используется обычный заголовок.

```fenom
<title>{$_modx->resource.longtitle ?: $_modx->resource.pagetitle} | {$_modx->config.site_name}</title>
```

#### Выводим имя автора контента

```fenom
<meta name="author" content="{$_modx->user.fullname}">
```

#### Убираем циклическую ссылку с главной страницы

Многие SEO-специалисты считают, что логотип на главной странице не должен вести на неё же. Для этого можно написать такое условие:

```fenom
{if $_modx->resource.id != 1}
  <a class="logo" href="{1 | url}" title="Перейти на главную страницу" >
  <img src="images/logotip.png" alt="{'site_name' | config}, перейти на главную"></a>
{else}
  <div class="logo"><img src="images/logotip.png" alt="{$_modx->config.site_name}"></div>
{/if}
```

### Вывод чанка на определенном ресурсе

Часто карусели нужны только на главной. Чтобы не создавать отдельный шаблон, вынесите слайдер в чанк и вызовите его такой конструкцией:

```fenom
{if $_modx->resource.id == 1}{include 'slider'}{/if}
```

### Вывод чанков по ID шаблонов

```fenom
{include ('tpl.' ~ $_modx->resource.template)}
```

### Вывод даты

```fenom
{$_modx->resource.publishedon | date_format:"%d-%m-%Y %H:%M:%S"}
```

#### Вырезаем пробелы из телефона

Допустим, стоит `ClientConfig`, создана системная настройка `phone` со значением `8 800 7000 700`, и нужно убрать пробелы из значения `tel`. Тогда вызов будет таким:

```fenom
<a href="tel:{$_modx->config.phone  | preg_replace : '/[^0-9+]/' : ''}">  {$_modx->config.phone}</a>
```

#### Вывод MIGX через fenom

```fenom
{set $rows = $_modx->resource.elements | fromJSON}
{foreach $rows as $idx => $row}
  {$row.image}
{/foreach}
```

где `elements` - имя migx-ТВ.

#### Вывод migx с помощью fenom для произвольного ресурса

```fenom
{set $rows = ID | resource : 'elements' | fromJSON}
{foreach $rows as $idx => $row}
  {$row.image}
{/foreach}
```

где `ID` - id ресурса, TV которого нужно вывести, `elements` - имя migx TV.

#### Ресайз картинок с помощью phpthumbon через fenom

```fenom
{$img | phpthumbon : "w=220&h=150&zc=1"}
```

## См. также

- [Файловые элементы](/components/pdotools/file-elements) — биндинг `@FILE` и источники `file:`/`template:`.
- [pdoParser](/components/pdotools/classes/pdoparser) — класс парсера и его настройки.
- [MODX 2 и MODX 3: различия](/components/pdotools/differences)

## Заключение

Возможности парсера pdoTools:

- Быстрая работа
- Поддержка тегов fastField
- Поддержка шаблонизатора Fenom
- Наследование шаблонов
- Расширение шаблонов
- Безопасный доступ к продвинутым функциям MODX

pdoTools распространяется из [официального репозитория](http://modx.com/extras/package/pdotools) и [репозитория modstore.pro](https://modstore.pro/pdotools).
