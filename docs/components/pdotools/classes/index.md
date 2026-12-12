# Классы

Ядро компонента состоит из трёх публичных классов: [pdoTools](/components/pdotools/classes/pdotools) (общий), [pdoFetch](/components/pdotools/classes/pdofetch) (работа с БД) и [pdoParser](/components/pdotools/classes/pdoparser) (работа с оформлением). Вокруг них есть служебные классы меню и пагинации (`pdoMenu` и `pdoPage` в 2.x, Support-классы в 3.x); вызывать их вручную не нужно.

Как получить объекты, зависит от линии:

**pdoTools 2.x (MODX 2)**: глобальные классы. Плагин подгружает их при инициализации (`OnMODXInit`), объекты создаёт `getService` при первом обращении:

```php
$pdoTools = $modx->getService('pdoTools');
$pdoFetch = $modx->getService('pdoFetch');
$pdoParser = $modx->getService('pdoParser');
```

Третий вызов зависит от того, загружен ли класс `pdoParser`: при выключенном парсере `getService('pdoParser')` может не сработать. На практике парсер напрямую не вызывают.

**pdoTools 3.x (MODX 3)**: классы в пространстве имён `ModxPro\PdoTools` (`CoreTools`, `Fetch`, `Parsing\Parser`). Каталога `model/` в пакете нет.

- Через `getService` доступны алиасы `pdoTools` и `pdoFetch`.
- Конфиг аргументом в `getService` не передаётся: сервисы 3.x читают его из сервиса `pdotools_config`. Положите туда массив конфига перед вызовом, как это делают сниппеты пакета, или создавайте объект по полному имени класса.
- Алиаса `pdoParser` в 3.x нет: используйте сервис `parser` (`$modx->services->get('parser')`). Голый `new Parser($modx)` не сработает: конструктору нужен ещё `CoreTools`.

Классы ядра можно подменить системными настройками:

| Настройка | Что задаёт | Линия |
| --- | --- | --- |
| `pdotools_pdotools_class` | класс сервиса `pdoTools` (`CoreTools`) | 3.x |
| `pdotools_fetch_class` | класс сервиса `pdoFetch` (`Fetch`) | 3.x |
| `pdotools_paginator_class` | класс пагинации (`Support\Paginator`) | 3.x |
| `pdotools_menubuilder_class` | класс построителя меню (`Support\MenuBuilder`) | 3.x |
| `pdotools_fenom_class` | класс Fenom (`Parsing\Fenom\Fenom`) | 3.x |
| `pdoTools.class` | класс `pdoTools` (`pdotools.pdotools`) | 2.x |
| `pdotools_class_path` | путь к классу `pdoTools` | 2.x |
| `pdoFetch.class` | класс `pdoFetch` (`pdotools.pdofetch`) | 2.x |
| `pdofetch_class_path` | путь к классу `pdoFetch` | 2.x |

В 3.x пакет эти ключи не создаёт: их нужно завести вручную в менеджере.

pdoFetch наследует pdoTools, поэтому оба класса вместе вызывать не нужно. Для работы с БД вызывайте Fetch, иначе Tools.

Парсер вызывать не нужно: настройка `modParser.class` лишь меняет его класс, а pdoTools использует парсер для оформления чанков в любом случае.
