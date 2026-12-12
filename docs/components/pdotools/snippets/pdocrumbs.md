# pdoCrumbs

Сниппет для построения навигации в стиле хлебных крошек.

Заменяет [BreadCrumb](https://docs.modx.com/current/ru/extras/breadcrumb). Работает с документами из любых контекстов и принимает условия выборки ресурсов.

## Параметры

Принимает все параметры [pdoTools](/components/pdotools/general-properties) и собственные параметры:

| Параметр             | По умолчанию | Описание                                                                                                                                                 |
|----------------------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&showLog**         | `0`          | В 3.x лог попадает в плейсхолдер `[[+pdoCrumbsLog]]`, в 2.x дописывается в HTML (`<pre class="pdoCrumbsLog">`). Нужна сессия mgr. [Подробнее](../general-properties#showlog). |
| **&from**            | `0`          | ID ресурса, от которого строятся хлебные крошки. Обычно это корень сайта («0»).                                                                    |
| **&to**              |              | ID ресурса, для которого строятся хлебные крошки. По умолчанию — ID текущей страницы.                                                                   |
| **&parents**         |              | Явная цепочка предков через запятую; в отличие от общих параметров, это не фильтр выборки по родителям. В 3.x строка разбирается как есть, порядок не разворачивается (в отличие от **&customParents**); в 2.x строковая форма не разбирается. Без параметра цепочку строит `getParentIds()` по **&to**. |
| **&limit**           | `10`         | Глубина цепочки родителей в `getParentIds()` и ограничение числа строк выборки. `0`: в 3.x глубина локально становится 10, а SQL `LIMIT` не применяется; в 2.x отключает родителей. |
| **&exclude**         |              | ID ресурсов, исключаемых из выборки.                                                                                                  |
| **&toPlaceholder**   |              | Если не пусто, сниппет сохраняет все данные в плейсхолдер с этим именем вместо вывода на экран.                                                          |
| **&outputSeparator** | `\n`         | Разделитель между крошками.                                                                                                                              |
| **&tpl**             |              | Имя чанка для оформления ресурса. По умолчанию — чанк `@INLINE` из таблицы шаблонов ниже; при явно пустом значении поля ресурса выводятся обёрнутыми в `<pre>`.                                                |
| **&tplCurrent**      |              | Чанк оформления текущего документа в навигации.                                                                                                          |
| **&tplMax**          |              | Чанк-префикс, добавляемый к результатам, когда счётчик выборки (`idx`) достигает **&limit** (при `rtl` — в конец).                                                                           |
| **&tplHome**         |              | Чанк оформления ссылки на главную страницу.                                                                                                              |
| **&tplWrapper**      |              | Чанк-обёртка для всех результатов. Доступны плейсхолдеры `[[+output]]` и `[[+crumbs]]` — два имени одного значения. Не работает с **&toSeparatePlaceholders**. |
| **&wrapIfEmpty**     |              | Выводит чанк-обёртку **&tplWrapper**, даже если результатов нет.                                                                                  |
| **&showCurrent**     | `1`          | Выводить текущий документ в навигации.                                                                                                                   |
| **&showHome**        | `0`          | Выводить ссылку на главную в начале навигации.                                                                                                           |
| **&customParents**   |              | Явный список предков вместо цепочки родителей текущего ресурса. ID перечислены через запятую и разворачиваются в обратном порядке.                                       |
| **&showAtHome**      | `1`          | Показывать хлебные крошки на главной странице сайта.                                                                                                     |
| **&hideSingle**      | `0`          | Не выводить результат, если он единственный.                                                                                                        |
| **&direction**       | `ltr`        | Направление навигации: слева направо (`ltr`) или справа налево (`rtl`), например для арабского языка.                                                        |

## Плейсхолдеры строки {#row-placeholders}

::: tip Доступно в pdoTools 3.1.0+ (MODX 3)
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

Сниппет читает прежние параметры BreadCrumb как алиасы собственных: `maxCrumbs`, `containerTpl`, `currentCrumbTpl`, `linkCrumbTpl`, `maxCrumbTpl`, `showBreadCrumbsAtHome`, `showHomeCrumb`, `showCurrentCrumb`, `showUnPub`, `showContainer` и `siteStart`. Вызовы BreadCrumb с этими параметрами продолжают работать после замены имени сниппета на `pdoCrumbs`.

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

![Демо](/components/pdotools/screenshots/pdocrumbs-demo.jpg)
