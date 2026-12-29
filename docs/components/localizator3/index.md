---
title: Localizator3
description: 'Языковые версии без контекстов для MODX 3: поля ресурса, TV, SEO, товары MiniShop3'
categories: utilities
logo: https://modstore.pro/assets/extras/localizator3/logo.png
author: modx-pro
modstore: https://modstore.pro/packages/utilities/localizator3
repository: https://github.com/modx-pro/localizator3
dependencies:
  - pdoTools
  - VueTools
compatibility:
  - modx3
  - php82
  - vue3
items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Сниппет getLocalizedResources', link: 'snippet-localizator' },
  { text: 'Переключение языков', link: 'switch-languages' },
  { text: 'События', link: 'events' },
  { text: 'Формирование sitemap', link: 'sitemap-formation' },
  { text: 'Атрибут hreflang', link: 'hreflang-attribute' },
]
---

# Localizator3

Мультиязычность для MODX Revolution 3 без отдельных контекстов. Для MODX 2.x остаётся [Localizator](/components/localizator/).

## Возможности

- Языки в меню **Localizator3** (страница «Локализации»)
- Вкладка **Локализация** у ресурса и товара MiniShop3
- Вкладка **Словарь** на странице пакета: поиск, фильтр по языку, создание, правка и автоперевод ключей `localizator3:site`. Нужно право `lexicons`
- Автоперевод: Yandex, Google, DeepL, LibreTranslate, MyMemory или копирование без перевода
- Выборка через `getLocalizedResources` на базе pdoResources, pdoMenu, msProducts и ms3Products
- Текущий язык: `getCurrentLanguage` возвращает `key`, `cultureKey`, `name` или `http_host`; при `format=json` возвращает JSON-строку
- Fenom-модификаторы `locfield`, `locoptioncaption`, `locproductoptionvalue`
- SEO: `getLocalizedCanonical`, `getLocalizedSitemap`
- Индексация локализованных полей в mSearch; сохранение локализации переиндексирует ресурс
- Фильтры mFilter по переводам: тип `localizator` и числовой тип с `"localizator": true` подключаются на `OnMFilterInit`
- Событие `OnBuildLocalizationTabs` для своих полей формы
- «Обзор переводов» во вкладке: компактный список языков с активным состоянием и процентом заполненных полей (при пустой локализации — «Нет перевода»)
- Дублирование локализации из другого языка (`mgr/content/duplicate`); общие TV не копируются
- Диалог с несохранёнными изменениями при переключении языка (сохранить и переключить / отбросить и переключить / остаться) и предупреждение при закрытии вкладки
- Пакетный перевод нескольких языков из языка по умолчанию
- Статус перевода: бейдж «Включено» / «Отключено»; действия в панели — компактные кнопки с иконками и подписями для доступности
- Подтверждения Localizator3 (включая подтверждение автоматического перевода) используют собственную группу диалогов `localizator3`

## Системные требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.0+ |
| PHP | 8.2+ |
| VueTools | 1.1.2-pl+ |
| pdoTools | 2.11.3-pl или новее |
| ЧПУ | включены |

По желанию: MiniShop3, mFilter, mSearch.

Жёсткие требования транспорта: только PHP и MODX.

- Если VueTools нет, резолвер пытается скачать первую запись `vuetools` у провайдера.
- Установленный VueTools ниже 1.1.2-pl останавливает установку Localizator3: резолвер возвращает `false` и процесс установки прерывается. Требуется VueTools 1.1.2-pl или новее.
- Резолвер скачивает первую запись `pdoTools`, если пакета нет или установленная версия старше 2.11.3-pl.
- Если скачать VueTools не удалось, резолвер возвращает `false` и установка Localizator3 прерывается.
- Сбой скачивания pdoTools установку не прерывает: резолвер всё равно возвращает `true`.

Вкладка и страница «Локализации» показывают предупреждение, если сервис `vuetools` не поднялся или нет собранного `languages.min.js` / бандла вкладки. Без pdoTools сниппет `getLocalizedResources` не находит `pdoResources`.

## Зависимости

- [pdoTools](/components/pdotools/): выборка и вывод ресурсов
- [VueTools](/components/vuetools/): Vue-интерфейс вкладки и страницы «Локализации»

## Установка

### Через ModStore

1. [Подключите провайдер modstore.pro](https://modstore.pro/info/connection).
2. Установите **VueTools** 1.1.2-pl+, если его ещё нет.
3. Найдите **Localizator3** в **Управление пакетами**, скачайте и установите.
4. Очистите кэш MODX.

Пакет: [modstore.pro/packages/utilities/localizator3](https://modstore.pro/packages/utilities/localizator3).

### После установки

1. Создайте языки в меню **Localizator3** (страница «Локализации»).
2. Задайте `localizator3_default_language`.
3. Включите нужные TV флагом «TV доступно в локализациях».
4. Заполните вкладку **Локализация** у ресурсов.
5. Списки на сайте выводите через `getLocalizedResources`.

[Быстрый старт](quick-start) и [Системные настройки](settings).

## Язык страницы {#page-language}

Язык открытой страницы берётся из `http_host` языка, не из `localizator3_default_language`.

::: warning
Пустой ключ заменяется первым активным языком по рангу только в автопереводе менеджера и в CLI `translate_resources.php`. Без настройки и без активного языка автоперевод и CLI останавливаются с ошибкой. На форме ресурса пустой ключ остаётся пустым.
:::

## Выборка на сайте {#selection}

`getLocalizedResources` локализует поля ресурса сам, без класса `FetchLocalizator`. `FetchLocalizator` нужен прямым вызовам `pdoResources` и `pdoMenu`. `FetchLocalizator` отдаёт те же поля, локализованные TV и префикс языка в ссылке.

Резолвер пишет `pdotools_fetch_class` = `ModxPro\PdoTools\FetchLocalizator` (наследник `Fetch`). До `OnMODXInit` MODX подключает `bootstrap.php` пространства имён. Файл подключает Composer PSR-4 (`vendor/autoload.php`). Плагин на `OnMODXInit` делает то же самое.

```mermaid
flowchart TD
  A[getLocalizedResources] --> B[getListingQuery]
  B --> C[Объединение where и join]
  C --> D[pdoResources или pdoMenu или msProducts]
  E[pdotools_fetch_class] --> F[FetchLocalizator]
  F --> D
```
