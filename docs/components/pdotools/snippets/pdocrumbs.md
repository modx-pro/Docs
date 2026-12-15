---
title: Сниппет pdoCrumbs
description: 'Сниппет для построения навигации в стиле хлебных крошек.'
---

# pdoCrumbs

Сниппет для построения навигации в стиле хлебных крошек.

Заменяет [BreadCrumb](https://docs.modx.com/current/ru/extras/breadcrumb). Работает с документами из любых контекстов и принимает условия выборки ресурсов.

## Параметры

Принимает все параметры [pdoTools](/components/pdotools/general-properties) и собственные параметры:

| Параметр             | По умолчанию | Описание                                                                                                                                                 |
|----------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&showLog**         | `0`          | В 3.x лог попадает в плейсхолдер `[[+pdoCrumbsLog]]`, в 2.x дописывается в HTML (`<pre class="pdoCrumbsLog">`). Нужна сессия mgr. [Подробнее](/components/pdotools/general-properties#showlog). |
| **&from**            | `0`          | ID ресурса, от которого строятся хлебные крошки. Обычно это корень сайта («0»).                                                                    |
| **&to**              |              | ID ресурса, для которого строятся хлебные крошки. По умолчанию — ID текущей страницы.                                                                   |
| **&parents**         |              | Явная цепочка предков через запятую; в отличие от общих параметров, это не фильтр выборки по родителям. Строка разбирается в обеих линиях как есть, порядок не разворачивается (в отличие от **&customParents**). Без параметра цепочку строит `getParentIds()` по **&to**. |
| **&limit**           | `10`         | Глубина цепочки родителей в `getParentIds()`. `0` и пустое значение нормализуются к глубине `10`. В 3.x это ограничение в выборку не передаётся; в 2.x переданный `&limit` дополнительно ограничивает строки выборки. |
| **&exclude**         |              | ID ресурсов, исключаемых из выборки.                                                                                                  |
| **&toPlaceholder**   |              | Если не пусто, сниппет сохраняет все данные в плейсхолдер с этим именем вместо вывода на экран.                                                          |
| **&outputSeparator** | `\n`         | Разделитель между крошками.                                                                                                                              |
| **&tpl**             |              | Имя чанка для оформления ресурса. По умолчанию — чанк `@INLINE` из таблицы шаблонов ниже; при явно пустом значении поля ресурса выводятся обёрнутыми в `<pre>`.                                                |
| **&tplCurrent**      |              | Чанк оформления текущего документа в навигации.                                                                                                          |
| **&tplMax**          |              | Чанк-префикс, добавляемый к результатам, только если цепочка длиннее **&limit** (при `rtl` — в конец).                                                                           |
| **&tplHome**         |              | Чанк оформления ссылки на главную страницу.                                                                                                              |
| **&tplWrapper**      |              | Чанк-обёртка для всех результатов. Доступен плейсхолдер `[[+output]]`; `[[+crumbs]]` — устаревший алиас того же значения (в 3.x пишется предупреждение). Не работает с **&toSeparatePlaceholders**. |
| **&wrapIfEmpty**     |              | Выводит чанк-обёртку **&tplWrapper**, даже если результатов нет.                                                                                  |
| **&showCurrent**     | `1`          | Выводить текущий документ в навигации.                                                                                                                   |
| **&showHome**        | `0`          | Выводить ссылку на главную в начале навигации.                                                                                                           |
| **&customParents**   |              | Явный список предков вместо цепочки родителей текущего ресурса. ID перечислены через запятую и разворачиваются в обратном порядке.                                       |
| **&showAtHome**      | `1`          | Показывать хлебные крошки на главной странице сайта.                                                                                                     |
| **&hideSingle**      | `0`          | Не выводить результат, если он единственный.                                                                                                        |
| **&direction**       | `ltr`        | Направление навигации: слева направо (`ltr`) или справа налево (`rtl`), например для арабского языка.                                                        |

## Плейсхолдеры строки {#row-placeholders}

::: tip 3.1.0+ · MODX 3
У каждой крошки флаги `0` / `1`. Уже заданные **&tpl** / **&tplCurrent** / **&tplHome** по-прежнему работают.
:::

| Плейсхолдер | Смысл |
| --- | --- |
| `isFirst` | Первая крошка в списке |
| `isLast` | Последняя крошка в списке |
| `isActive` | Крошка указывает на текущую страницу |
| `isHome` | Крошка указывает на стартовый ресурс сайта |

### Шаблоны

| Шаблон          | По умолчанию                                              |
|-----------------|-----------------------------------------------------------|
| **&tpl**        | `@INLINE <li class="breadcrumb-item"><a href="[[+link]]">[[+menutitle]]</a></li>` |
| **&tplCurrent** | `@INLINE <li class="breadcrumb-item active">[[+menutitle]]</li>`          |
| **&tplMax**     | `@INLINE <li class="breadcrumb-item disabled">&nbsp;...&nbsp;</li>`       |
| **&tplHome**    |                                                           |
| **&tplWrapper** | `@INLINE <ol class="breadcrumb">[[+output]]</ol>`         |

## Совместимые алиасы BreadCrumb

Сниппет читает прежние параметры BreadCrumb как алиасы собственных: `maxCrumbs`, `containerTpl`, `currentCrumbTpl`, `linkCrumbTpl`, `maxCrumbTpl`, `showBreadCrumbsAtHome`, `showHomeCrumb`, `showCurrentCrumb`, `showUnPub`, `showContainer` и `siteStart`. Вызовы BreadCrumb с этими параметрами продолжают работать после замены имени сниппета на `pdoCrumbs`. Алиас `maxCrumbs` выигрывает у явно переданного `&limit` и дополнительно ограничивает явные цепочки родителей; в 3.x пишется предупреждение об устаревании.

## Примеры

Генерация хлебных крошек для текущей страницы:

::: code-group

```fenom
{'pdoCrumbs' | snippet}
```

```modx
[[pdoCrumbs]]
```

:::

Генерация с ограничением по количеству пунктов:

::: code-group

```fenom
{'pdoCrumbs' | snippet : [
  'limit' => 2,
]}
```

```modx
[[pdoCrumbs?
  &limit=`2`
]]
```

:::

Вызов из pdoResources в чанке:

::: code-group

```fenom
<h3>{$pagetitle}</h3>
<p>{$introtext}</p>
{'pdoCrumbs' | snippet : [
  'to' => $id,
  'showCurrent' => 0,
]}
```

```modx
<h3>[[+pagetitle]]</h3>
<p>[[+introtext]]</p>
[[pdoCrumbs?
  &to=`[[+id]]`
  &showCurrent=`0`
]]
```

:::

Генерация микроразметки [Schema.org](http://Schema.org) в формате JSON-LD.

Валидность JSON зависит от значений полей (`{$link}`, `{$menutitle}` в Fenom и `[[+link]]`, `[[+menutitle]]` в MODX), проверяйте на своих данных.

::: code-group

```fenom
{'!pdoCrumbs' | snippet : [
  'showHome' => 1,
  'tplWrapper' => '@INLINE
    <script type="application/ld+json">
      {
        "@context": "http://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [ {$output} ]
      }
    </script>
  ',
  'tplHome' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    },
  ',
  'tplCurrent' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    }
  ',
  'tpl' => '@INLINE
    {
      "@type": "ListItem",
      "position": {$idx},
      "item": {
        "@id": "{$link}",
        "name": "{$menutitle}"
      }
    },
  ',
]}
```

```modx
[[!pdoCrumbs?
  &showHome=`1`
  &tplWrapper=`@INLINE
    <script type="application/ld+json">
      {
        "@context": "http://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [ [[+output]] ]
      }
    </script>
  `
  &tplHome=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    },
  `
  &tplCurrent=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    }
  `
  &tpl=`@INLINE
    {
      "@type": "ListItem",
      "position": [[+idx]],
      "item": {
        "@id": "[[+link]]",
        "name": "[[+menutitle]]"
      }
    },
  `
]]
```

:::

## Демо

Рабочий пример [генерации хлебных крошек в результатах поиска](https://modx.pro/search?query=pdotools) mSearch2.

![Пример хлебных крошек на странице](/components/pdotools/screenshots/pdocrumbs-demo.jpg)
