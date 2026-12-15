---
title: Файловые элементы
description: 'pdoTools загружает элементы из файлов через методы getChunk, parseChunk и runSnippet с биндингом @FILE.'
---

# Файловые элементы

pdoTools загружает элементы из файлов через методы `getChunk`, `parseChunk` и `runSnippet` с биндингом `@FILE`.

Через API вызов выглядит так:

```php
if ($pdoTools = $modx->getService('pdoTools')) {
  $chunk = $pdoTools->getChunk('@FILE chunks/my_chunk.tpl', array('placeholder' => 'value'));

  $snippet = $pdoTools->runSnippet('@FILE snippets/my_snippet.php', array('param' => 'value'));
}
```

`parseChunk` загружает файл и сразу подставляет значения в плейсхолдеры:

```php
$chunk = $pdoTools->parseChunk('@FILE chunks/my_chunk.tpl', array('placeholder' => 'value'));
```

По умолчанию все элементы загружаются из каталога, указанного в системной настройке **pdotools_elements_path**.

Произвольный каталог задаёт параметр `elementsPath` при вызове метода. В **3.2.0+ (MODX 3)** непустое значение выигрывает у системной настройки `pdotools_elements_path` (в 3.0–3.1 переданное значение игнорировалось).

В **2.x (MODX 2)** работают `elementsPath` и его устаревший алиас `tplPath`; `tplPath` при этом имеет приоритет. При передаче любого из них в лог пишется сообщение об устаревании:

```php
$chunk = $pdoTools->getChunk('@FILE chunks/my_chunk.tpl', array(
  'placeholder' => 'value',
  'elementsPath' => MODX_ASSETS_PATH . 'mydir/',
));
```

Выбор каталога элементов:

```mermaid
flowchart TD
  A["@FILE chunks/my_chunk.tpl"] --> B{"Версия pdoTools"}
  B -->|"2.x"| C{"Передан tplPath?"}
  C -->|"да"| D["Каталог из tplPath"]
  C -->|"нет"| E{"Передан elementsPath?"}
  E -->|"да"| F["Каталог из elementsPath"]
  E -->|"нет"| G["Каталог из pdotools_elements_path"]
  B -->|"3.x"| H{"Передан elementsPath?"}
  H -->|"да"| F
  H -->|"нет"| G
```

Расширения зависят от типа элемента. Для чанков по умолчанию разрешены `.html` и `.tpl`; список меняет настройка `pdotools_file_chunk_extensions`. Для сниппетов допускается только `.php`. Для шаблонов `@FILE` не работает.

## Работа с Fenom

В Fenom параметр `elementsPath` задаёт каталог элементов для этого вызова и выигрывает у настройки `pdotools_elements_path`. В 2.x рядом работает устаревший `tplPath` с приоритетом. Константы доступны только как `$.const.<имя>`:

```fenom
{$_modx->getChunk('@FILE chunks/my_chunk.tpl', [
  'placeholder' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
])}

// или

{'@FILE chunks/my_chunk.tpl' | chunk : [
  'placeholder' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
]}
```

А для сниппетов:

```fenom
{$_modx->runSnippet('@FILE snippets/my_snippet.php', [
  'param' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
])}

// или

{'@FILE snippets/my_snippet.php' | snippet : [
  'param' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
]}
```

### Кэширование

Файловые сниппеты не кэшируются. Кэширование скомпилированных шаблонов Fenom включает настройка **pdotools_fenom_cache**.

При включении этой настройки скомпилированный код шаблона сохраняется в кэш MODX под ключом `pdotools/<binding>/<имя или id чанка>`. Для INLINE и страниц используется `pdotools/<хеш контента>`. Каталог файлового кэша Fenom задаёт опция `pdotools_cache_path`; пакет регистрирует её при установке. По умолчанию в 2.x это `MODX_CORE_PATH . 'cache/default/pdotools'`, в 3.x — `MODX_CORE_PATH . 'cache/pdotools'`. Скомпилированные файлы лежат в подкаталоге `file` этого каталога. Кэширование скомпилированных шаблонов и блок `{cache}` подробнее описаны в [Парсере](/components/pdotools/parser#upravlenie-keshirovaniem).
При очистке кэша всего сайта этот каталог также очищается.

Кэширование чанков через биндинг `@FILE` в MODX несколько избыточно: Fenom изначально рассчитан на шаблоны из файлов.
Чтобы использовать родной файловый кэш Fenom, загружайте элементы через источник `file` и синтаксис Fenom.

Внимание: если каталога элементов не существует, источник `file:` читает из `core/cache` и пишет предупреждение в лог с запрошенным и фактическим каталогами — проверяйте путь в логе.

Простая загрузка шаблона:

```fenom
{include 'file:chunks/my_chunk.tpl'}
```

Расширение шаблона:

```fenom
{extends 'file:chunks/my_chunk.tpl'}

{block 'myblock'}
  Hello world!
{/block}
```

Есть ещё источник `template`: он создаёт чанки из объектов `modTemplate` системы:

```fenom
{include 'template:MyTemplate'}

// или по id

{include 'template:1'}
```

Если не указывать источник, загрузится обычный чанк из БД.

```fenom
{include 'myChunk'}

// или по id

{include '10'}
```

Кэширование отключено по умолчанию.

Можно кэшировать только файлы и не кэшировать обычные чанки из БД. Поведение `auto_reload` внутри Fenom проверяйте на стенде.
Для этого отключите **pdotools_fenom_cache** и передайте параметры в Fenom через настройку **pdotools_fenom_options**:

```json
{
  "force_compile": false,
  "disable_cache": false,
  "force_include": false,
  "auto_reload": true
}
```

Все параметры Fenom можно найти [в его документации](https://github.com/fenom-template/fenom/blob/master/docs/ru/configuration.md).

### Примеры

Оформление сайта можно вынести в файлы с помощью pdoTools и Fenom.

Для полной функциональности включите системную настройку **pdotools_fenom_parser**.

#### Шаблоны

Создайте шаблоны в системе и назначьте их ресурсам. В самих шаблонах напишите:

```fenom
{include 'file:templates/my_template1.tpl'}
```

После этого шаблон загружается с диска и при `auto_reload` обновляется без очистки кэша (проверяйте на стенде).

Полностью отказаться от шаблонов в БД нельзя, даже если в шаблоне одна строка: они назначаются ресурсам по `id`.

#### Чанки

Чанки использовать проще: их можно вызывать и расширять из любого места.

Например, в шаблоне `templates/my_template1.tpl` можно прописать такие строки:

```fenom
{include 'file:chunks/head.tpl'}
{include 'file:chunks/body.tpl'}
{include 'file:chunks/footer.tpl'}
```

#### Сниппеты

Со сниппетами то же самое: кроме файлов ничего создавать не нужно. Файл содержит PHP-код, поэтому вызывайте его методом pdoTools:

```fenom
{$_modx->runSnippet('@FILE snippets/my_snippet.php')}
```

Для возврата данных из сниппета используйте `return`.

#### Плагины

А вот плагины, как и шаблоны, нужно сначала создать в БД. Это нужно, чтобы **назначить им события**, на которые они реагируют.

После этого вызывайте свой файловый сниппет из плагина через API:

```php
<?php

if ($pdoTools = $modx->getService('pdoTools')) {
  $pdoTools->runSnippet('@FILE plugins/my_plugin.php', $scriptProperties);
}

```

Он проверяет и обрабатывает события. Например:

```php
<?php

switch ($modx->event->name) {
  case 'OnLoadWebDocument':
    echo '<pre>'; print_r($modx->resource->toArray()); die;
    break;
}
```

*Этому плагину назначьте событие **OnLoadWebDocument**. Поведение события и `$modx->event` внутри вложенного `runSnippet` зависит от ядра MODX: проверяйте на стенде.*

Итоговая раскладка файлов в каталоге из `pdotools_elements_path`:

```text
pdotools_elements_path/
├── chunks/
│   ├── head.tpl
│   ├── body.tpl
│   ├── footer.tpl
│   └── my_chunk.tpl
├── snippets/
│   └── my_snippet.php
├── plugins/
│   └── my_plugin.php
└── templates/
    └── my_template1.tpl
```

### Заключение

Вынос шаблонов, чанков, плагинов и сниппетов в файлы позволит подключить систему управления версиями и удобнее разрабатывать сайт из любимого редактора.
