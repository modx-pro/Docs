---
title: Атрибут hreflang
description: 'Сниппет getLocalizedCanonical: canonical, alternate и x-default'
---

# Атрибут hreflang

Сниппет **getLocalizedCanonical** выводит `link rel="canonical"` для текущего языка и `link rel="alternate" hreflang="..."` для активных языков. Свой сниппет с разметкой писать не нужно.

Сниппет добавляет `hreflang="x-default"`, если нашёлся URL языка по умолчанию. `localizator3_default_language` сравнивается с `key` языка, не с `cultureKey`. Если настройка пуста, используется URL текущего языка.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **id** | текущий ресурс | ID ресурса. Пустые `null` и `''` используют текущий ресурс. Пустая строка, если ресурса нет |
| **tpl** | пусто | Имя чанка или `@имя` через pdoFetch. Плейсхолдеры: `links` (элементы с `url`, `hreflang`, `is_current`, `language_key`) и готовый `output`. Если чанк не найден, остаётся стандартная разметка |

## Поведение

Сниппет возвращает пустую строку, если:

- нет текущего `localizator3_key`;
- не собрался ни один URL.

`canonical` и, при пустой настройке, `x-default` выводятся только если текущий ключ есть у активного языка с непустым URL.

Языки сортируются по `rank`, затем по `id`. В разметке `canonical` относится к текущему языку, `x-default` выводится последним.

Значение `hreflang` берётся из `cultureKey` языка, иначе из ключа. URL формирует `makeLocalizedUrl`.

Если `id` совпадает с открытым ресурсом, к ссылке дописывается хвост текущего адреса после `base_url` и URI ресурса, затем строка запроса без параметра `q`. Для другого `id` хвост не добавляется.

## Вызов в head

::: code-group

```fenom
{'!getLocalizedCanonical' | snippet : ['id' => $_modx->resource.id]}
```

```modx
[[!getLocalizedCanonical? &id=`[[*id]]`]]
```

:::

Пример вывода (порядок языков зависит от ранга):

```html
<link rel="canonical" href="https://site.example/page.html">
<link rel="alternate" hreflang="ru" href="https://site.example/page.html">
<link rel="alternate" hreflang="en" href="https://en.site.example/page.html">
<link rel="alternate" hreflang="x-default" href="https://site.example/page.html">
```
