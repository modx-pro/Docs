---
title: Сниппет pdoNeighbors
description: 'Выводит предыдущие и следующие документы относительно указанного.'
---

# pdoNeighbors

Выводит предыдущие и следующие документы относительно указанного.

Можно показать несколько соседей в каждую сторону. Сниппет проверяет статус документов (удалён, опубликован) и поддерживает сортировку. По умолчанию соседями считаются дочерние ресурсы того же родителя, что и указанный документ (а `up` — сам родитель).

Соседей можно выбирать по `menuindex`, дате публикации или другому полю ресурса.

## Параметры

Принимает все параметры [pdoTools](/components/pdotools/general-properties) (за исключением чанков-шаблонов) и некоторые свои:

| Параметр           | По умолчанию     | Описание                                                                                                                                                                             |
|--------------------|------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&id**            | Текущий документ | Идентификатор ресурса, относительно которого выводятся соседи.                                                                                                                       |
| **&loop**          | Да               | Наполняет пустую сторону по кругу до **&limit** со противоположного конца: сам ресурс соседом не становится, повторов нет. |
| **&limit**         | `1`              | Количество соседей в каждую сторону. `0` — без ограничения с обеих сторон; пустое значение по умолчанию `1`, отрицательные значения приводятся к `1`. |
| **&tplPrev**       | см. ниже         | Чанк ссылки на предыдущий документ.                                                                                                                                                  |
| **&tplUp**         | см. ниже         | Чанк ссылки на родительский документ.                                                                                                                                                |
| **&tplNext**       | см. ниже         | Чанк ссылки на следующий документ.                                                                                                                                                   |
| **&tplWrapper**    | см. ниже         | Чанк-обёртка результатов. Понимает `[[+prev]]`, `[[+up]]` и `[[+next]]`. Не работает вместе с **&toSeparatePlaceholders**. Лог (`&showLog`) в обёртку не передаётся: дописывается после неё, а при **&toSeparatePlaceholders** уходит в отдельный плейсхолдер.  |
| **&wrapIfEmpty**   |              | Выводит **&tplWrapper**, даже если результатов нет. |
| **&toPlaceholder** |                  | Если не пусто, все данные сниппета сохраняются в плейсхолдер с этим именем вместо вывода на экран. Применяется и вместе с **&toSeparatePlaceholders**. |
| **&showLog**       | `0`              | Дописывает лог к HTML (исключение в 3.x). Нужна сессия mgr. [Подробнее](/components/pdotools/general-properties#showlog). |

Строковую форму `&parents` разбирает сам сниппет: родитель текущего ресурса добавляется в список принудительно, а его отрицательное значение (если было) снимается. В финальный запрос `parents` при этом не передаётся.

### Шаблоны

| Шаблон          | По умолчанию                                                                           |
|-----------------|----------------------------------------------------------------------------------------|
| **&tplPrev**    | `@INLINE <span class="link-prev"><a href="[[+link]]" class="btn btn-light">&larr; [[+menutitle]]</a></span>` |
| **&tplUp**      | `@INLINE <span class="link-up"><a href="[[+link]]" class="btn btn-light">&uarr; [[+menutitle]]</a></span>`   |
| **&tplNext**    | `@INLINE <span class="link-next"><a href="[[+link]]" class="btn btn-light">[[+menutitle]] &rarr;</a></span>` |
| **&tplWrapper** | `@INLINE <div class="neighbors d-flex justify-content-between">[[+prev]][[+up]][[+next]]</div>`                       |

## Примеры

По умолчанию сниппет выводит соседей в порядке дерева ресурсов, то есть по `menuindex`:

::: code-group

```modx
[[pdoNeighbors]]
```

```fenom
{'pdoNeighbors' | snippet}
```

:::

![Блок ссылок на соседние документы](/components/pdotools/screenshots/pdoneighbors.jpg)

По умолчанию соседи выбираются от текущего документа, но можно указать другой id:

::: code-group

```modx
[[pdoNeighbors?
  &id=`55`
]]
```

```fenom
{'pdoNeighbors' | snippet : [
  'id' => 55,
]}
```

:::

Ссылки на соседние новости (сортировка по дате публикации):

::: code-group

```modx
[[pdoNeighbors?
  &sortby=`publishedon`
  &sortdir=`asc`
]]
```

```fenom
{'pdoNeighbors' | snippet : [
  'sortby' => 'publishedon',
  'sortdir' => 'asc',
]}
```

:::

Соседние товары с превью. Сниппет всегда работает с `modResource`: ключ `'snippet' => 'msProducts'` в примере игнорируется. Выборку настраивает присоединение через `leftJoin`, а фильтры и порядок — общие `&where`, `&parents`, `&sortby` и `&sortdir`. Пример иллюстративный: чанка `chunks/product/item_prev.tpl` в пакете нет, превью `small` появится только с данными MiniShop3 на работающем сайте. В Fenom-варианте обёртка использует `{$prev}`, в MODX — `[[+prev]]`.

::: code-group

```modx
[[!pdoNeighbors?
  &snippet=`msProducts`
  &sortby=`publishedon`
  &sortdir=`ASC`
  &leftJoin=`{ "thumbs": { "class":"msProductData","alias":"thumbs", "on": "thumbs.id = modResource.id" }}`
  &select=`{ "thumbs":"thumbs.thumb as small" }`
  &tplWrapper=`@INLINE [[+prev]]`
  &tplPrev=`@FILE chunks/product/item_prev.tpl`
]]
```

```fenom
{'!pdoNeighbors' | snippet : [
  'snippet' => 'msProducts',
  'sortby' => 'publishedon',
  'sortdir' => 'ASC',
  'leftJoin' => '{ "thumbs": { "class":"msProductData","alias":"thumbs", "on": "thumbs.id = modResource.id" }}',
  'select' => '{ "thumbs":"thumbs.thumb as small" }',
  'tplWrapper' => '@INLINE {$prev}',
  'tplPrev' => '@FILE chunks/product/item_prev.tpl',
]}

```

:::
