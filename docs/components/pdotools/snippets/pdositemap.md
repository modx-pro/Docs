---
title: Сниппет pdoSitemap
description: 'Сниппет генерации карты сайта для поисковых систем (sitemap.xml).'
---

# pdoSitemap

Сниппет генерации карты сайта для поисковых систем (sitemap.xml). Понимает параметры сниппета [GoogleSitemap](https://docs.modx.com/current/ru/extras/googlesitemap) (конвертирует в собственные) и заменяет его.

По умолчанию проверка прав на доступ к документам отключена. Для включения укажите **&checkPermissions** (замедляет работу):

::: code-group

```modx
[[!pdoSitemap?
  &checkPermissions=`list`
]]
```

```fenom
{'!pdoSitemap' | snippet : [
  'checkPermissions' => 'list',
]}
```

:::

Ресурсы лучше исключать из карты параметрами сниппета.

## Параметры

*pdoSitemap* принимает все параметры [pdoTools](/components/pdotools/general-properties) и некоторые свои:

| Параметр           | По умолчанию                                    | Описание                                                                                                           |
|--------------------|-------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **&sitemapSchema** | `http://www.sitemaps.org/schemas/sitemap/0.9`   | Схема карты сайта.                                                                                                 |
| **&forceXML**      | `1`                                             | Принудительно выводить страницу как XML.                                                                           |
| **&priorityTV**    |                                                 | Дополнительное поле, в котором указывается [приоритет](http://www.sitemaps.org/ru/protocol.html#prioritydef) документа. Сниппет сам добавляет это поле в выборку ТВ, в **&includeTVs** его дописывать не нужно. |
| **&cacheKey**      |                                                 | Явный ключ кэширования результатов сниппета. По умолчанию ключ вычисляется автоматически (`sitemap/<md5>` по свойствам вызова; в 3.x в ключ входит также режим `&return`).                                                                        |

Сниппет читает устаревшие параметры GoogleSiteMap как алиасы собственных:

| Алиас GoogleSiteMap | Параметр pdoSitemap |
|---|---|
| `itemTpl` | `tpl` |
| `containerTpl` | `tplWrapper` |
| `allowedtemplates` | `templates` |
| `maxDepth` | `depth` |
| `hideDeleted` | `showDeleted` (значение инвертируется) |
| `published` | `showUnpublished` (значение инвертируется) |
| `searchable` | `hideUnsearchable` (и `showUnsearchable` в 3.x) |
| `googleSchema` | `sitemapSchema` |
| `excludeResources` | `resources` (каждый id — с минусом) |
| `excludeChildrenOf` | `parents` (каждый id — с минусом) |
| `startId` | `parents` (добавляется в список) |
| `sortBy` | `sortby` |
| `sortDir` | `sortdir` |
| `priorityTV` | `includeTVs` (значение добавляется в список ТВ) |
| `itemSeparator` | `outputSeparator` |

Вызовы GoogleSiteMap с этими параметрами продолжают работать после замены имени сниппета на `pdoSitemap`. Список элементов дополнительно передаётся в обёртку (`&tplWrapper`) как плейсхолдер `[[+items]]`.

Алиас `searchable` записывается в `hideUnsearchable` (в 3.x также в `showUnsearchable` с обратной полярностью) и выигрывает у напрямую переданного `&hideUnsearchable`.

По умолчанию в карту не попадают документы, скрытые в меню (`hidemenu=1`), кроме ресурсов классов `Ticket` и `Article`. Параметр `&showHidden=`1`` снимает этот фильтр. Непоисковые документы тоже скрыты по умолчанию: параметр `&hideUnsearchable` включён в свойствах сниппета.

### Шаблоны

::: code-group

```modx [&tpl]
@INLINE <url>\n\t
<loc>[[+url]]</loc>\n\t
<lastmod>[[+date]]</lastmod>\n\t
<changefreq>[[+update]]</changefreq>\n\t
<priority>[[+priority]]</priority>\n
</url>
```

```modx [&tplWrapper]
@INLINE <?xml version=\"1.0\" encoding=\"[[++modx_charset]]\"?>\n<urlset xmlns=\"[[+schema]]\">\n[[+output]]\n</urlset>
```

:::

Начало готовой карты (синтетический пример по дефолтным шаблонам; даты и приоритеты условны):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
  <loc>https://example.com/news/</loc>
  <lastmod>2026-12-10T12:00:00+00:00</lastmod>
  <changefreq>daily</changefreq>
  <priority>1.0</priority>
</url>
<url>
  <loc>https://example.com/about/</loc>
  <lastmod>2026-01-15T09:30:00+00:00</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.25</priority>
</url>
</urlset>
```

Приоритет и [частота обновления](http://www.sitemaps.org/ru/protocol.html#changefreqdef) для поисковиков зависят от последней даты изменения документа:

| Время с последнего обновления документа | Приоритет | Частота обновления |
|-------------------------------------------|-----------|--------------------|
| Не более 1 дня назад (`datediff` ≤ 1)                         | 1.0       | daily              |
| 2–7 дней назад          | 0.75      | weekly             |
| 8–30 дней назад         | 0.5       | weekly             |
| Больше 30 дней назад                        | 0.25      | monthly            |

### Инструкция по созданию файла sitemap.xml

1. Создайте новый документ в корне сайта. На вкладке ***Документ*** выберите пустой шаблон, укажите заголовок и псевдоним ***sitemap***. Включите «Опубликован» и «Не показывать в меню».
2. Перейдите на вкладку ***Настройки*** и укажите «Тип содержимого»: «XML».
3. Снимите галочку «Использовать HTML-редактор» и сохраните документ.
4. В содержимом ресурса оставьте только вызов сниппета pdoSitemap (см. примеры ниже).

## Примеры

Карта сайта для текущего контекста:

::: code-group

```modx
[[pdoSitemap]]
```

```fenom
{'pdoSitemap' | snippet}
```

:::

Карта сайта только из определённых контейнеров:

::: code-group

```modx
[[pdoSitemap?
  &parents=`10`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'parents' => 10,
]}
```

:::

Исключение ресурсов с id = 15 и 25 вместе с потомками:

::: code-group

```modx
[[pdoSitemap?
  &parents=`10, -15,-25`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'parents' => '10, -15,-25',
]}
```

:::

Исключение id = 15 с потомками, а 25 без потомков:

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
]}
```

:::

Выбор контекстов (текущий контекст заменяется списком):

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
  &context=`web,catalog`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
  'context' => 'web,catalog',
]}
```

:::

Лог выборки карты (в 3.x — плейсхолдер `[[+pdoSitemapLog]]`, в 2.x дописывается в HTML):

::: code-group

```modx
[[pdoSitemap?
  &resources=`-25`
  &parents=`-15,10`
  &context=`web,catalog`
  &showLog=`1`
  &forceXML=`0`
]]
```

```fenom
{'pdoSitemap' | snippet : [
  'resources' => '-25',
  'parents' => '-15,10',
  'context' => 'web,catalog',
  'showLog' => 1,
  'forceXML' => 0,
]}
```

:::
