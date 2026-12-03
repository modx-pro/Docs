---
title: Формирование sitemap
description: Сниппет getLocalizedSitemap для sitemap с учётом языков
---

# Формирование sitemap

Сниппет `getLocalizedSitemap` строит XML-карту по опубликованным, не удалённым ресурсам с `searchable = 1` и активным языкам. Ответ содержит `loc`, `xhtml:link` и `x-default`; `lastmod` появляется только у ресурсов с заполненным `editedon`.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **parents** | `0` | ID родителей через запятую. Пустая строка и `null` тоже становятся `0`. Указанные ID входят в карту, не только потомки |
| **depth** | `10` | Глубина `getChildIds` для каждого родителя. `0` и отрицательные значения потомков не добавляют. Потомки из текущего контекста |
| **excludeIds** | пусто | ID для исключения, через запятую |
| **scheme** | `0` | Передаётся в `makeLocalizedUrl` с `fullUrl = true`. Путь через `makeUrl` с `-1`. Значения `1` и `2` подменяют протокол |
| **onlyWithLocalization** | Нет | Только ресурсы с активной записью локализации (`active = 1`). В ссылках — языки найденных записей; если среди них нет языка по умолчанию, он добавляется первым |

`loc` и `x-default` указывают на URL языка, чей `key` равен `localizator3_default_language`. Если ключ пустой или совпадения нет, используется первый alternate.

Значение `hreflang` у alternate берётся из `cultureKey`, иначе из `key`. Для полного набора языков порядок определяется по `rank`, затем по `id`. При `onlyWithLocalization` порядок берётся из выборки локализаций, а язык по умолчанию ставится первым.

## Вызов

::: code-group

```fenom
{'!getLocalizedSitemap' | snippet : [
  'parents' => '1',
  'depth' => 5,
]}
```

```modx
[[!getLocalizedSitemap?
  &parents=`1`
  &depth=`5`
]]
```

:::

Пример ответа:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://site.example/page.html</loc>
    <xhtml:link rel="alternate" hreflang="ru" href="https://site.example/page.html"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://en.site.example/page.html"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://site.example/page.html"/>
  </url>
</urlset>
```

Тег `lastmod` добавляется только у ресурсов с заполненным `editedon`.

Выдайте результат как XML-страницу или ресурс с типом `text/xml`. Тип задаёт ресурс или веб-сервер, не пакет.
