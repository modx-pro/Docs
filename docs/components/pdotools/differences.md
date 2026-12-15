---
title: 'MODX 2 и MODX 3: различия'
description: 'Чем отличаются линии pdoTools для MODX 2 и MODX 3: классы, настройки, парсер, сниппеты и поведение выборок.'
outline: [2, 3]
---

# MODX 2 и MODX 3: различия

pdoTools выпускается двумя линиями: 2.x для MODX 2 и 3.x для MODX 3. Сниппеты и параметры выборок в основном совпадают, различается поведение в местах из таблиц ниже. Подробности по каждой строке читайте на странице раздела.

## Пакет и сниппеты

| Область | 2.x (MODX 2) | 3.x (MODX 3) | Подробности |
|---|---|---|---|
| Пакет | 2.14.1-pl. В поставку входит Fenom 2.12.1 (с бэкпортом CVE-2021-46433 в 2.14.1) | 3.2.0-pl, MODX Revolution 3, PHP 8.2+ (до 3.2.0 — PHP 8.1+). Fenom 3.1.1 с 3.2.0 | [Обзор](/components/pdotools/) |
| Сниппеты только в 3.x | Нет pdoCalendar, pdoRelated и pdoSeo | Добавлены в 3.2.0 | [pdoCalendar](/components/pdotools/snippets/pdocalendar), [pdoRelated](/components/pdotools/snippets/pdorelated), [pdoSeo](/components/pdotools/snippets/pdoseo) |

## Классы и настройки

| Область | 2.x (MODX 2) | 3.x (MODX 3) | Подробности |
|---|---|---|---|
| Классы ядра | Глобальные `pdoTools`/`pdoFetch`/`pdoParser` в `model/`, сервисы создаёт `getService` | `ModxPro\PdoTools\CoreTools`/`Fetch`/`Parsing\Parser` в `src/`; алиаса `pdoParser` нет, парсер — сервис `parser`; конфиг читается из сервиса `pdotools_config` | [Классы](/components/pdotools/classes/) |
| Настройки классов | `pdoTools.class`, `pdoFetch.class`, `pdotools_class_path`, `pdofetch_class_path` | Пять ключей `pdotools_*_class`; с 3.2.0 регистрируются пакетом и проверяются как подклассы | [Классы](/components/pdotools/classes/) |
| Парсер страницы | Настройки `parser_class` и `parser_class_path`, выставляются при установке автоматически | Назначение `modParser.class` `\ModxPro\PdoTools\Parsing\Parser`; проверьте значение после установки | [Парсер](/components/pdotools/parser) |

## Парсер и Fenom

| Область | 2.x (MODX 2) | 3.x (MODX 3) | Подробности |
|---|---|---|---|
| Каталог элементов | `elementsPath` и устаревший `tplPath` с приоритетом (в лог пишется об устаревании) | С 3.2.0 непустое значение `elementsPath` из вызова выигрывает у настройки `pdotools_elements_path`; в 3.0–3.1 игнорировалось. `filterPath` из вызова также выигрывает у настройки | [Файловые элементы](/components/pdotools/file-elements) |
| Кэш Fenom | `pdotools_cache_path` по умолчанию `{core_path}cache/default/pdotools` | `pdotools_cache_path` по умолчанию `{core_path}cache/pdotools` | [Парсер](/components/pdotools/parser) |
| Блок `{cache}` | Добавлен в 2.14.1. Ключ `fenomcache/<контекст>/<имя>`, внутри имени разрешён `/` | Добавлен в 3.2.0. Ключ — само имя (глобальный для всех контекстов), `/`, `\` и `..` в имени запрещены | [Парсер](/components/pdotools/parser#upravlenie-keshirovaniem) |
| Быстрые плейсхолдеры | Работают (`&nestedChunkPrefix`, режим `&fastMode`) | Восстановлены в 3.2.0; в 3.0–3.1 были удалены | [Общие параметры](/components/pdotools/general-properties) |
| Модификаторы Fenom | `array_merge` с 2.14.0 | С 3.1.0 дополнительно приведения `boolval`, `doubleval`, `floatval`, `intval`, `strval`; с 3.2.0 — имя `fnmatch` рядом с `match` | [Парсер](/components/pdotools/parser) |
| `{$pdoTools}` в Fenom | Объект pdoTools | Снова объект `CoreTools` с 3.2.0; в 3.0–3.1 был объект Fenom | [pdoParser](/components/pdotools/classes/pdoparser) |

## Выборки и общие параметры

| Область | 2.x (MODX 2) | 3.x (MODX 3) | Подробности |
|---|---|---|---|
| `&tvFilters` без оператора | Значение ищется в любом ТВ ресурса (`EXISTS`) | Значение ищется в ТВ из `&includeTVs`; без него часть пропускается с записью в лог | [pdoResources](/components/pdotools/snippets/pdoresources), [Общие параметры](/components/pdotools/general-properties) |
| `&setTotal` по умолчанию | В standalone-вызове pdoResources и pdoArchive включается автоматически, если явно не задан `&setTotal=0` | Выключен (`0`), включается явно | [pdoResources](/components/pdotools/snippets/pdoresources), [pdoArchive](/components/pdotools/snippets/pdoarchive) |
| Сортировка списком | JSON-список полей и объекты `{property, direction}` | JSON-список полей; объекты в списке дают предупреждение по каждому элементу | [pdoFetch](/components/pdotools/classes/pdofetch) |
| Чувствительные поля `modUser` | С 2.14.1: выражения вырезаются из `select`, поля вырезаются из строк. Отключает `pdotools_remove_user_sensitive_data` | С 3.1.1: запрос целиком отклоняется; там же настройки `pdotools_allow_subqueries` и `pdotools_denied_classes`, safe-input и санитизация запроса плагином | [pdoFetch](/components/pdotools/classes/pdofetch) |
| Категории магазинов | miniShop2, отключение `&disableMS2`; `supportsCategoryMemberExists()` проверяет miniShop2 | MiniShop3 (`msCategoryMember`), отключение `&disableMS3`; метод проверяет MiniShop3 | [Общие параметры](/components/pdotools/general-properties), [pdoFetch](/components/pdotools/classes/pdofetch) |
| `&showLog` | Лог дописывается в HTML | Лог — плейсхолдер `pdo*Log`. Исключение в обеих линиях: pdoNeighbors дописывает лог в HTML | [Общие параметры](/components/pdotools/general-properties#showlog) |

## Сниппеты по отдельности

| Область | 2.x (MODX 2) | 3.x (MODX 3) | Подробности |
|---|---|---|---|
| Флаги строки | Нет | С 3.1.0: `isFirst`, `isLast`, `isActive` и сниппетные флаги в pdoMenu, pdoPage и pdoCrumbs | [pdoMenu](/components/pdotools/snippets/pdomenu#row-placeholders), [pdoPage](/components/pdotools/snippets/pdopage#row-placeholders), [pdoCrumbs](/components/pdotools/snippets/pdocrumbs#row-placeholders) |
| pdoField | `&top` с `&ultimate` — число подъёмов, если значение не совпадает с реальным ID предка; имя ТВ ищется без учёта регистра | С 3.2.0: `&topId` задаёт ID предка, `&top` — его устаревший алиас; имя ТВ передаётся как указано (регистр важен на бинарных коллациях) | [pdoField](/components/pdotools/snippets/pdofield) |
| pdoTitle | Шаблон `tplPages` по умолчанию с `[[%pdopage_from]] [[+pageCount]]`; сниппет передаёт `pageCount` из плейсхолдера (по умолчанию `0`) | Шаблон `tplPages` без числа страниц; `pageCount` доступен кастомному шаблону только если уже выставлен. `tplSearch` по умолчанию с `[[+query]]` | [pdoTitle](/components/pdotools/snippets/pdotitle) |
| pdoCrumbs `&limit` | Переданный `&limit` дополнительно ограничивает строки выборки | В выборку не передаётся: только глубина цепочки (`0` и пусто — `10` в обеих линиях). `maxCrumbs` ограничивает и явные цепочки | [pdoCrumbs](/components/pdotools/snippets/pdocrumbs) |
| pdoPage ajax | Фронтенд требует jQuery: событие `pdopage_load`, sticky подключается `jquery.sticky.js` | С 3.2.0 ванильный `pdopage.js` без jQuery: `CustomEvent pdopage:load`, sticky — CSS. При подключённом jQuery дополнительно срабатывает `pdopage_load` | [pdoPage](/components/pdotools/snippets/pdopage) |
| pdoPage шаблоны | Только прежние классы `page-item`/`page-link`/`active`/`disabled` | С 3.2.0 рядом BEM-классы `pagination__item`/`pagination__link` (`_active`/`_disabled`); прежние устаревают. Параметр `&limitOnPage` есть только в 3.x | [pdoPage](/components/pdotools/snippets/pdopage) |
| pdoSitemap `searchable` | Алиас записывается в `hideUnsearchable` | Алиас записывается в `hideUnsearchable` и `showUnsearchable` и выигрывает у прямых параметров; ключ кэша включает режим `&return` | [pdoSitemap](/components/pdotools/snippets/pdositemap) |
| pdoArchive `dateFormat` | Форматирование через `formatDate()` без `strftime()` у PHP 8.1+ | Через `formatDateTime()` (`IntlDateFormatter`), работают форматы вида `H:i` | [pdoArchive](/components/pdotools/snippets/pdoarchive) |

::: tip При переезде 2.x → 3.x
Проверьте в менеджере после обновления: значение `modParser.class`, каталоги `pdotools_elements_path` и `pdotools_cache_path`, а также ajax-разметку pdoPage (id и классы селекторов не меняются, но фронтенд теперь без jQuery, а событие загрузки — `pdopage:load`).
:::
