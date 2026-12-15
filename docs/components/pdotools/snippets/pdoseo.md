---
title: Сниппет pdoSeo
description: 'Сниппет собирает метаданные страницы из полей и ТВ ресурса: заголовок, описание, картинку, canonical, robots, Open Graph и Twitter Card, даты и JSON-LD.'
---

# pdoSeo <Badge type="tip" text="MODX 3 · 3.2.0+" />

Сниппет собирает метаданные страницы из полей и ТВ ресурса: заголовок, описание, картинку, canonical, robots, значения Open Graph и Twitter Card, даты и JSON-LD. Значения он только составляет и ставит в глобальные плейсхолдеры; готовый блок `<head>` рендерится лишь при заданном **&tplHead**. Сниппет читает параметры страницы и поиска из `$_GET`, поэтому вызывайте его без кэширования (`[[!pdoSeo]]`) или ставьте на некэшируемом ресурсе.

## Плейсхолдеры

| Плейсхолдер | Смысл |
|---|---|
| `seoTitle` | Заголовок страницы. Экранирован для HTML (`htmlspecialchars`). |
| `seoDescription` | Описание страницы, обрезанное по словам до **&descriptionMaxLength**. Экранировано. |
| `seoImage` | Абсолютный URL картинки. |
| `seoCanonical` | URL страницы с `?page=N`, если включён **&canonical** и в URL есть номер страницы больше 1. |
| `seoRobots` | Директива robots: `index,follow` или `noindex,follow`. |
| `seoUrl` | Абсолютный URL ресурса без параметра страницы. |
| `seoType` | Значение `og:type` из **&ogType**. |
| `seoLocale` | `og:locale` вида `ru_RU`, если культуру удалось определить. |
| `seoSiteName` | Системная настройка `site_name`. |
| `seoTwitterSite` | Значение **&twitterSite**. |
| `seoTwitterCard` | Значение **&twitterCard**. |
| `seoPublishedTime` / `seoModifiedTime` | Даты `publishedon` и `editedon` в ISO 8601. Пусты для нулевых дат. |
| `jsonLd` | Строка JSON-LD: `@graph` из `WebPage` и `BreadcrumbList` по цепочке родителей. |

Если ресурс не найден, сниппет ставит эти плейсхолдеры пустыми и возвращает пустую строку.

## Параметры

| Параметр | По умолчанию | Описание |
|---|---|---|
| **&id** | `0` | Ресурс, для которого собираются метаданные. `0` или пусто — текущий ресурс. |
| **&usePdoTitle** | `1` | Делегировать заголовок сниппету `!pdoTitle` с его сегментами пагинации и поиска. Выключите, чтобы собирать заголовок из **&titleTpl**. |
| **&titleField** | `longtitle` | Поле ресурса для заголовка (и для делегирования в pdoTitle). |
| **&titleTpl** | `@INLINE [[+pagetitle]]` | Шаблон заголовка при `&usePdoTitle=0`. Доступны поля ресурса, `site_name` и `title` (значение **&titleField**). |
| **&descriptionFields** | `description,introtext` | Цепочка полей и ТВ для описания через запятую: побеждает первое непустое значение. |
| **&descriptionTpl** | | Шаблон описания (поля ресурса и `site_name`). Пусто — значение цепочки как есть. |
| **&descriptionMaxLength** | `160` | Максимум длины описания в символах, обрезка по словам с многоточием. `0` отключает обрезку. |
| **&stripTags** | `1` | Срезать теги и схлопывать пробелы в описании (и в заголовке при `&usePdoTitle=0`). |
| **&imageField** | `og_image` | Поле или ТВ ресурса с картинкой для Open Graph и Twitter. |
| **&imageDefault** | | Запасной адрес картинки, если поле пусто. |
| **&canonical** | `1` | Ставить плейсхолдер canonical с учётом номера страницы из URL. |
| **&pageVarKey** | `page` | Имя параметра страницы в URL. |
| **&noindexPagination** | `1` | Страницы дальше первой получают `noindex,follow`. |
| **&noindexSearch** | `1` | Запросы с непустым параметром **&queryKey** получают `noindex,follow`. |
| **&queryKey** | `query` | Имя поискового параметра в URL (для robots и делегированного pdoTitle). |
| **&robotsIndex** | `1` | Базовая директива обычных страниц: включено — `index,follow`, выключено — `noindex,follow`. |
| **&ogType** | `website` | Значение `og:type`. |
| **&twitterCard** | `summary_large_image` | Значение `twitter:card`. |
| **&twitterSite** | | Значение `twitter:site` (плейсхолдер `seoTwitterSite`). |
| **&jsonLd** | `1` | Собирать плейсхолдер JSON-LD. |
| **&tplJsonLd** | | Кастомный шаблон JSON-LD. Внутри доступны плейсхолдеры сниппета, `seoTitle` и `seoDescription` там без HTML-экранирования. |
| **&tplHead** | | Шаблон готового блока `<head>`: если задан, сниппет возвращает отрендеренный блок вместо пустой строки. |
| **&toPlaceholder** | | Сохранить отрендеренный **&tplHead** в плейсхолдер с этим именем вместо вывода. |
| **&showLog** | `0` | Лог времени работы в плейсхолдер `pdoSeoLog`. Нужна сессия в менеджере. |
| **&fastMode** | `0` | Быстрый режим обработки шаблонов. |

## Как собираются значения

Картинка приводится к абсолютному URL: адрес со схемой остаётся как есть, адрес с `//` получает схему сайта, путь с `/` — схему и хост сайта, относительный путь — `site_url`. Заголовок при делегировании берётся из `!pdoTitle` с параметрами `id`, `titleField`, `pageVarKey` и `queryVarKey` из **&queryKey**, затем экранируется.

`seoLocale` определяется из культуры ресурса, затем контекста, затем системной настройки `culture` и приводится к виду `язык_РЕГИОН` (скриптовый подтег отбрасывается).

JSON-LD по умолчанию: объект `WebPage` (`name`, `description`, `url` — canonical или `seoUrl`, при наличии `inLanguage`, `datePublished`, `dateModified`) и `BreadcrumbList` по цепочке родителей ресурса (не глубже 10 уровней) вместе с самим ресурсом. Кастомный **&tplJsonLd** получает те же плейсхолдеры, но с неэкранированными заголовком и описанием.

## Примеры

Только плейсхолдеры, блок `<head>` собирается в шаблоне вручную:

::: code-group

```modx
[[!pdoSeo]]
<title>[[+seoTitle]]</title>
<meta name="description" content="[[+seoDescription]]">
<link rel="canonical" href="[[+seoCanonical]]">
<meta name="robots" content="[[+seoRobots]]">
```

```fenom
{'!pdoSeo' | snippet}
<title>{$seoTitle}</title>
<meta name="description" content="{$seoDescription}">
<link rel="canonical" href="{$seoCanonical}">
<meta name="robots" content="{$seoRobots}">
```

:::

Готовый блок из **&tplHead** с JSON-LD:

::: code-group

```modx
[[!pdoSeo?
  &tplHead=`@INLINE <title>[[+seoTitle]]</title><meta property="og:image" content="[[+seoImage]]"><script type="application/ld+json">[[+jsonLd]]</script>`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'tplHead' => '@INLINE <title>{$seoTitle}</title><meta property="og:image" content="{$seoImage}"><script type="application/ld+json">{$jsonLd}</script>',
]}
```

:::

Свой заголовок без pdoTitle:

::: code-group

```modx
[[!pdoSeo?
  &usePdoTitle=`0`
  &titleTpl=`@INLINE [[+longtitle]] — [[+site_name]]`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'usePdoTitle' => 0,
  'titleTpl' => '@INLINE {$longtitle} — {$site_name}',
]}
```

:::

Свой шаблон JSON-LD:

::: code-group

```modx
[[!pdoSeo?
  &tplJsonLd=`@INLINE {"@context":"https://schema.org","@type":"WebPage","name":"[[+seoTitle]]","url":"[[+seoUrl]]"}`
]]
```

```fenom
{'!pdoSeo' | snippet : [
  'tplJsonLd' => '@INLINE {"@context":"https://schema.org","@type":"WebPage","name":"{$seoTitle}","url":"{$seoUrl}"}',
]}
```

:::
