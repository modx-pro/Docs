---
title: pdoTools
description: Быстрая выборка страниц и пользователей сайта
categories: utilities
popular: true
compatibility:
  - modx2
  - modx3
logo: https://modstore.pro/assets/extras/pdotools/logo-lg.jpg
author: sergant210
modstore: https://modstore.pro/packages/utilities/pdotools
modx: https://extras.modx.com/package/pdotools
repository:
  - https://github.com/modx-pro/pdoTools
  - https://github.com/modx-pro/pdoTools3

items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  {
    text: 'Сниппеты',
    items: [
      { text: 'pdoResources', link: 'snippets/pdoresources' },
      { text: 'pdoMenu', link: 'snippets/pdomenu' },
      { text: 'pdoPage', link: 'snippets/pdopage' },
      { text: 'pdoCrumbs', link: 'snippets/pdocrumbs' },
      { text: 'pdoUsers', link: 'snippets/pdousers' },
      { text: 'pdoSitemap', link: 'snippets/pdositemap' },
      { text: 'pdoNeighbors', link: 'snippets/pdoneighbors' },
      { text: 'pdoField', link: 'snippets/pdofield' },
      { text: 'pdoTitle', link: 'snippets/pdotitle' },
      { text: 'pdoArchive', link: 'snippets/pdoarchive' },
      { text: 'pdoCalendar', link: 'snippets/pdocalendar' },
      { text: 'pdoRelated', link: 'snippets/pdorelated' },
      { text: 'pdoSeo', link: 'snippets/pdoseo' },
    ],
  },
  { text: 'Общие параметры', link: 'general-properties' },
  { text: 'Парсер', link: 'parser' },
  { text: 'Файловые элементы', link: 'file-elements' },
  { text: 'MODX 2 и MODX 3: различия', link: 'differences' },
  {
    text: 'Классы',
    link: 'classes/',
    items: [
      { text: 'pdoTools', link: 'classes/pdotools' },
      { text: 'pdoFetch', link: 'classes/pdofetch' },
      { text: 'pdoParser', link: 'classes/pdoparser' },
    ],
  },
]
---
# pdoTools

pdoTools - набор сниппетов для выборки страниц и пользователей сайта на общей библиотеке.

::: tip Линия MODX 3
**pdoTools 3.x** (актуально: [3.2.0-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.2.0-pl)) требует **MODX Revolution 3** и **PHP 8.2+** (до 3.2.0 — PHP 8.1+). Исходники: [modx-pro/pdoTools3](https://github.com/modx-pro/pdoTools3). Для MODX 2 берите [pdoTools 2.x](https://github.com/modx-pro/pdotools) (актуально: [2.14.1-pl](https://github.com/modx-pro/pdoTools/releases/tag/v2.14.1)).
:::

Благодаря общей библиотеке у всех сниппетов pdoTools единый минимальный набор возможностей:

- Запросы собирает xPDO (`newQuery`), а строки выборки читаются через PDO (`fetchAll`) массивами, без объектов xPDO на каждую строку.
- Простые плейсхолдеры в чанках обрабатываются заранее. Остальные вызовы разбирает парсер MODX.
- Встроенный шаблонизатор [Fenom](/components/pdotools/parser).
- Код чанков можно указывать прямо при вызове сниппета, загружать обычным образом или из статичных файлов.
- «Быстрые плейсхолдеры» в чанках заменяют фильтры вроде «isempty»: значение оборачивается в теги, только если оно не пусто. Работают в **pdoTools 2.x (MODX 2)** и в **3.2.0+ (MODX 3)**. В 3.0–3.1 механизм был удалён, комментарий `<!--pdotools_…-->` оставался в выводе как есть.
- Подробный лог работы сниппета с отметками времени (`&showLog`). В 3.x лог в плейсхолдере: [общие параметры](/components/pdotools/general-properties#showlog).

В состав входят:

- [pdoResources](/components/pdotools/snippets/pdoresources) — Замена для getResources с совместимыми параметрами.
- [pdoMenu](/components/pdotools/snippets/pdomenu) — Замена для Wayfinder, строит меню.
- [pdoUsers](/components/pdotools/snippets/pdousers) — Выборка и вывод пользователей сайта, с фильтрацией по ролям и группам.
- [pdoCrumbs](/components/pdotools/snippets/pdocrumbs) — Хлебные крошки, замена BreadCrumb.
- [pdoSitemap](/components/pdotools/snippets/pdositemap) — Генерация карты сайта, замена GoogleSiteMap.
- [pdoNeighbors](/components/pdotools/snippets/pdoneighbors) — Вывод ссылок на соседние документы.
- [pdoField](/components/pdotools/snippets/pdofield) — Вывод любого поля документа, замена getResourceField и UltimateParent.
- [pdoPage](/components/pdotools/snippets/pdopage) — Постраничный вывод результатов, замена getPage.
- [pdoTitle](/components/pdotools/snippets/pdotitle) — Выводит тег `title` из имени страницы и имён родителей.
- [pdoArchive](/components/pdotools/snippets/pdoarchive) — Выводит архив документов с разбивкой по годам, месяцам и дням.
- [pdoCalendar](/components/pdotools/snippets/pdocalendar) — Группирует события по дням: месяц с навигацией, ближайшие или явный диапазон дат. **Только MODX 3.**
- [pdoRelated](/components/pdotools/snippets/pdorelated) — Находит ресурсы с общими значениями ТВ. **Только MODX 3.**
- [pdoSeo](/components/pdotools/snippets/pdoseo) — Собирает метаданные для `<head>`: title, description, canonical, robots, Open Graph, JSON-LD. **Только MODX 3.**

## Что нового в 3.1.0 (MODX 3)

::: tip Версии
Пункты списка помечены версией, с которой появилась возможность. Линия MODX 3: пакет [3.2.0-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.2.0-pl) и новее. Линия MODX 2: пакет [2.14.1-pl](https://github.com/modx-pro/pdoTools/releases/tag/v2.14.1) и новее, все [релизы](https://github.com/modx-pro/pdoTools/releases). Сравнение линий по областям — [MODX 2 и MODX 3: различия](/components/pdotools/differences); ниже — только изменения по версиям.
:::

- Флаги строки в чанках: `isFirst`, `isLast`, `isActive` (pdoMenu, pdoPage, pdoCrumbs). У меню также `hasChildren` / `hasChilds`, `isHere`, `isStart`, `isCategory`, `isInner`. У страниц - `isSkip`, у крошек - `isHome`. Прежние чанки `tpl*` по-прежнему работают. **Только 3.1.0+ (MODX 3).**
- pdoMenu: `[[+children]]` в **&tplInner** (3.1.0+ и 2.14.0+).
- Fenom: приведения `boolval`, `doubleval`, `floatval`, `intval`, `strval` — только 3.1.0+ (MODX 3). `array_merge` разрешён по умолчанию в 3.1.0+ и 2.14.0+.
- Ключ `pdotools_cache_path` для каталога кэша (3.1.0+ и 2.14.0+). По умолчанию в 3.x — `{core_path}cache/pdotools`, в 2.x — `{core_path}cache/default/pdotools`.
- pdoPage: свойства вызова сниппета доступны как плейсхолдеры в шаблонах пагинации (3.1.0+ и 2.14.0+).
- pdoFetch: дополнительные категории через MiniShop3 (`msCategoryMember`). Отключение: **&disableMS3**=`1`. miniShop2 и `&disableMS2` убраны.
- Ошибки Fenom называют чанк или ресурс и дают фрагмент исходника (ключ кэша по-прежнему хеш контента).
- Ключи кэша результатов сниппета учитывают текущий контекст.

### 3.1.1 (MODX 3): защита Fenom и pdoFetch

- Safe-input экранирует аксессоры Fenom `$.get`, `$.post`, `$.request`, `$.cookie`, `$.server` и `$.files` при компиляции шаблона. Отдельно плагин pdoTools санитизирует только один источник из настройки `pdotools_sanitize_request` (по умолчанию только `$_GET`): из значений выбранного массива вырезаются `{` и `}`. Плагин обрабатывает только front-end запросы вне контекста менеджера. Настройки: `pdotools_fenom_safe_input`, `pdotools_sanitize_request`, `pdotools_sanitize_skip_keys`, `pdotools_allow_subqueries`, `pdotools_denied_classes`. См. [Парсер](/components/pdotools/parser).
- pdoFetch отклоняет запросы с подзапросами в `select` / `groupby`, с запрещёнными таблицами и чувствительными колонками. Пароли, хеши, сессии и подобные поля исключены из выборки `*` и не выбираются явно. Отклонённый запрос возвращает пустой результат: пустую строку у сниппетов и пустой массив у `getCollection()`. Причина пишется в error log MODX. При вызове сниппета она также попадает в тайминги и лог по `&showLog`. У `getCollection()` плейсхолдер лога при отклонённом запросе не выставляется.
- При установке и обновлении очищаются скомпилированные шаблоны Fenom.
- В 2.14.1 (MODX 2) выборка целиком не отклоняется, но чувствительные колонки `modUser` вырезаются из `select` (в том числе через алиасы, присоединения и подзапросы) и из строк во всех режимах возврата. Защиту отключает настройка `pdotools_remove_user_sensitive_data`. См. [pdoFetch](/components/pdotools/classes/pdofetch).

### 3.2.0 (MODX 3) и 2.14.1 (MODX 2)

- Блок Fenom `{cache 'name' lifetime=N}…{/cache}` запоминает фрагмент вывода в кэше MODX. Имя — только строковый литерал, `lifetime` в секундах, `0` — без срока. Ключ кэша и правила имени различаются по линиям. См. [Парсер](/components/pdotools/parser#upravlenie-keshirovaniem). **3.2.0+ (MODX 3) и 2.14.1 (MODX 2).**
- Fenom обновлён до 3.1.1, для 3.x нужен **PHP 8.2+**. **3.2.0+ (MODX 3).**
- Новые сниппеты [pdoCalendar](/components/pdotools/snippets/pdocalendar), [pdoRelated](/components/pdotools/snippets/pdorelated) и [pdoSeo](/components/pdotools/snippets/pdoseo). **Только 3.2.0+ (MODX 3).**
- pdoPage: параметр `&limitOnPage`; в шаблоны пагинации по умолчанию рядом с прежними классами добавлены BEM-классы `pagination__item` и `pagination__link` (прежние классы устаревают и будут удалены в следующем major); ajax работает без jQuery на `pdopage.js`, событие загрузки — `pdopage:load` (`CustomEvent`), плавающая навигация — CSS `position: sticky`. **3.2.0+ (MODX 3).**
- Параметры `elementsPath`, `cachePath` и `filterPath` из вызова теперь выигрывают у системных настроек. В 3.0–3.1 переданные пути игнорировались. **3.2.0+ (MODX 3).**
- Быстрые плейсхолдеры `<!--pdotools_…-->` восстановлены: параметр `&nestedChunkPrefix` снова работает. **3.2.0+ (MODX 3).**
- `{$pdoTools}` в шаблонах Fenom снова объект pdoTools (`CoreTools`), а не хранилище Fenom; настройка `pdotools_fetch_class` учитывается и в `getCollection()`. **3.2.0+ (MODX 3).**
- Пакет регистрирует при установке настройки `pdotools_cache_path`, `pdotools_fenom_syntax`, `pdotools_file_chunk_extensions` и `pdotools_remove_user_sensitive_data`. Раньше их создавал только код. **3.2.0+ (MODX 3) и 2.14.1 (MODX 2).** Пять настроек `pdotools_*_class` в 3.x также регистрируются и проверяются.
- Ошибка компиляции Fenom возвращает исходный шаблон вместо пустого экрана; записи об ошибках компиляции и выполнения в логе — одной строкой (шаблон, строка, причина) с деталями ниже. **3.2.0+ (MODX 3).**
- В Fenom 2.x из поставки 2.14.1 внесён бэкпорт исправления CVE-2021-46433. Требования к PHP и API не менялись. **2.14.1 (MODX 2).**
