---
title: Быстрый старт
description: 'Выбор линии pdoTools, установка, проверка парсера и первый вызов pdoResources.'
---

# Быстрый старт

Маршрут из четырёх шагов: выберите линию под вашу версию MODX, установите пакет, проверьте парсер и сделайте первый вызов.

## 1. Выберите линию

| MODX | Пакет | Требования |
|---|---|---|
| MODX Revolution 3 | pdoTools 3.2.0-pl ([modx-pro/pdoTools3](https://github.com/modx-pro/pdoTools3)) | PHP 8.2+ (до 3.2.0 — PHP 8.1+) |
| MODX Revolution 2 | pdoTools 2.14.1-pl ([modx-pro/pdoTools](https://github.com/modx-pro/pdoTools)) | MODX 2 |

Подробное сравнение линий — [MODX 2 и MODX 3: различия](/components/pdotools/differences).

## 2. Установите пакет

Откройте менеджер пакетов MODX и установите pdoTools с [modstore.pro](https://modstore.pro/packages/utilities/pdotools) или [extras.modx.com](https://extras.modx.com/package/pdotools). Для линии MODX 3 берите пакет 3.x, для MODX 2 — пакет 2.x: установщик сам не подменит одну линию другой.

## 3. Проверьте парсер

- **MODX 2**: настройки `parser_class` и `parser_class_path` выставляются при установке автоматически.
- **MODX 3**: отдельного резолвера парсера в сборке нет. Проверьте, что системной настройке `modParser.class` присвоено значение `\ModxPro\PdoTools\Parsing\Parser`.

Fenom в чанках включён по умолчанию (настройка `pdotools_fenom_default`). Для Fenom в содержимом документов и шаблонах страниц дополнительно включите `pdotools_fenom_parser`. Подробности — [Парсер](/components/pdotools/parser).

## 4. Сделайте первый вызов

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &limit=`5`
  &tpl=`@INLINE <li><a href="/[[+uri]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'limit' => 5,
  'tpl' => '@INLINE <li><a href="/{$uri}">{$pagetitle}</a></li>',
]}
```

:::

Сниппет выведет первые пять ресурсов корня сайта списком. Дальше настройте выборку параметрами из [Общих параметров](/components/pdotools/general-properties), а оформление — чанками или Fenom из [Парсера](/components/pdotools/parser).

## Дальше

- Сниппеты pdoMenu, pdoPage, pdoCrumbs и остальные — в навигации слева.
- [Файловые элементы](/components/pdotools/file-elements) — чанки и сниппеты из файлов (`@FILE`).
- [Классы](/components/pdotools/classes/) — pdoTools и pdoFetch из своих сниппетов.
