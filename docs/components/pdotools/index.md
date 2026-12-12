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
    ],
  },
  {
    text: 'Классы',
    link: 'classes/',
    items: [
      { text: 'pdoTools', link: 'classes/pdotools' },
      { text: 'pdoFetch', link: 'classes/pdofetch' },
      { text: 'pdoParser', link: 'classes/pdoparser' },
    ],
  },
  { text: 'Общие параметры', link: 'general-properties' },
  { text: 'Файловые элементы', link: 'file-elements' },
  { text: 'Парсер', link: 'parser' },
]
---
# pdoTools

pdoTools - набор сниппетов для выборки страниц и пользователей сайта на общей библиотеке.

::: tip Линия MODX 3
**pdoTools 3.x** (актуально: [3.1.1-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.1.1-pl)) требует **MODX Revolution 3** и **PHP 8.1+**. Исходники: [modx-pro/pdoTools3](https://github.com/modx-pro/pdoTools3). Для MODX 2 берите [pdoTools 2.x](https://github.com/modx-pro/pdoTools).
:::

Благодаря общей библиотеке у всех сниппетов pdoTools единый минимальный набор возможностей:

- Запросы собирает xPDO (`newQuery`), а строки выборки читаются через PDO (`fetchAll`) массивами, без объектов xPDO на каждую строку.
- Простые плейсхолдеры в чанках обрабатываются заранее. Остальные вызовы разбирает парсер MODX.
- Встроенный шаблонизатор [Fenom](/components/pdotools/parser).
- Код чанков можно указывать прямо при вызове сниппета, загружать обычным образом или из статичных файлов.
- «Быстрые плейсхолдеры» в чанках заменяют фильтры типа «isempty» и оборачивают значения в теги, только если те не пусты. **Только pdoTools 2.x (MODX 2)**: в 3.x механизм удалён, комментарий `<!--pdotools_…-->` останется в выводе как есть.
- Подробный лог работы сниппета с отметками времени (`&showLog`). В 3.x лог в плейсхолдере: [общие параметры](general-properties#showlog).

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

## Что нового в 3.1.0 (MODX 3)

::: tip Версии
Пункты списка помечены версией, с которой появилась возможность. Линия MODX 3: пакет [3.1.1-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.1.1-pl) и новее. Линия MODX 2: [релизы pdoTools](https://github.com/modx-pro/pdoTools/releases), актуальна версия 2.14.x.
:::

- Флаги строки в чанках: `isFirst`, `isLast`, `isActive` (pdoMenu, pdoPage, pdoCrumbs). У меню также `hasChildren` / `hasChilds`, `isHere`, `isStart`, `isCategory`, `isInner`. У страниц - `isSkip`, у крошек - `isHome`. Уже заданные чанки `tpl*` по-прежнему работают. **Только 3.1.0+ (MODX 3).**
- pdoMenu: `[[+children]]` в **&tplInner** (3.1.0+ и 2.14.0+).
- Fenom: приведения `boolval`, `doubleval`, `floatval`, `intval`, `strval` — только 3.1.0+ (MODX 3). `array_merge` разрешён по умолчанию в 3.1.0+ и 2.14.0+.
- Ключ `pdotools_cache_path` для каталога кэша (3.1.0+ и 2.14.0+). По умолчанию в 3.x — `{core_path}cache/pdotools`, в 2.x — `{core_path}cache/default/pdotools`.
- pdoPage: свойства вызова сниппета доступны как плейсхолдеры в шаблонах пагинации (3.1.0+ и 2.14.0+).
- pdoFetch: дополнительные категории через MiniShop3 (`msCategoryMember`). Отключение: **&disableMS3**=`1`. miniShop2 и `&disableMS2` убраны.
- Ошибки Fenom называют чанк или ресурс и дают фрагмент исходника (ключ кэша по-прежнему хеш контента).
- Ключи кэша результатов сниппета учитывают текущий контекст.

### 3.1.1 (MODX 3): защита Fenom и pdoFetch

- Safe-input экранирует аксессоры Fenom `$.get`, `$.post`, `$.request`, `$.cookie`, `$.server` и `$.files` при компиляции шаблона. Отдельно плагин pdoTools санитизирует только один источник из настройки `pdotools_sanitize_request` (по умолчанию только `$_GET`): из значений выбранного массива вырезаются `{` и `}`. Плагин обрабатывает только front-end запросы вне контекста менеджера. Настройки: `pdotools_fenom_safe_input`, `pdotools_sanitize_request`, `pdotools_sanitize_skip_keys`, `pdotools_allow_subqueries`, `pdotools_denied_classes`. См. [Парсер](parser).
- pdoFetch отклоняет запросы с подзапросами в `select` / `groupby`, с запрещёнными таблицами и чувствительными колонками. Пароли, хеши, сессии и подобные поля исключены из выборки `*` и не выбираются явно. Отклонённый запрос возвращает пустой результат: пустую строку у сниппетов и пустой массив у `getCollection()`. Причина пишется в error log MODX. При вызове сниппета она также попадает в тайминги и лог по `&showLog`. У `getCollection()` плейсхолдер лога при отклонённом запросе не выставляется.
- При установке и обновлении очищаются скомпилированные шаблоны Fenom.
- В 2.14.x (MODX 2) отклонения выборки нет. Чувствительные поля пользователя чистятся, только если в строке оказался `sessionid`: прямая выборка `modUser` со `select *` может отдать пароль в чанк. Не выбирайте чувствительные колонки явно.
