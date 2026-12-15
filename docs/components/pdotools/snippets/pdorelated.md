---
title: Сниппет pdoRelated
description: 'Сниппет находит ресурсы, которые делят значения ТВ с исходным ресурсом (&id, по умолчанию текущий), и сортирует их по числу совпадений по убыванию.'
---

# pdoRelated <Badge type="tip" text="MODX 3 · 3.2.0+" />

Сниппет находит ресурсы, которые делят значения ТВ с исходным ресурсом (**&id**, по умолчанию текущий), и сортирует их по числу совпадений по убыванию. При равенстве совпадений работает обычная сортировка **&sortby**/**&sortdir**. Кандидаты сначала отбираются пулом запросов по значениям источника, затем точный подсчёт совпадений выполняется в PHP. Исходный ресурс в результат не попадает.

## Параметры

| Параметр | По умолчанию | Описание |
|---|---|---|
| **&id** | `0` | Ресурс-источник. `0` или пусто — текущий ресурс. |
| **&tvs** | | ТВ для сравнения через запятую. Без **&tvs** и при выключенном **&byParent** результат пуст. |
| **&byParent** | `0` | Считать общего родителя одним совпадением. |
| **&minMatches** | `1` | Минимум совпадений для попадания в выборку. |
| **&limit** | `10` | Число строк результата. |
| **&offset** | `0` | Смещение в отсортированном по совпадениям списке. |
| **&poolLimit** | `500` | Максимум кандидатов до подсчёта и сортировки (на каждый пул: по ТВ и по родителю). `0` — без ограничения. |
| **&sameClass** | `1` | Ограничивать кандидатов классом ресурса-источника. |
| **&sortby** | `publishedon` | Поле сортировки при равном числе совпадений. |
| **&sortdir** | `DESC` | Направление сортировки при равном числе совпадений. |
| **&textMode** | `off` | Сравнение текстовых ТВ: `off` — значениями целиком, `words` — пословно, `stem` — пословно с лёгким стеммингом RU/EN по скрипту токена. |
| **&textMinLength** | `3` | Минимальная длина слова в режимах `words` и `stem`. Короткие слова игнорируются. |
| **&textStopWords** | | Дополнительные стоп-слова через запятую поверх встроенных списков RU/EN. |
| **&tpl** | | Чанк оформления строки. Семейство `tplFirst`/`tplOdd`/условные шаблоны не поддерживается. |
| **&tplWrapper** | | Обёртка результата; доступен `[[+output]]` и параметры вызова вне свойств сниппета. |
| **&wrapIfEmpty** | `0` | Выводить обёртку, даже если результатов нет. |
| **&toPlaceholder** | | Сохранить результат в плейсхолдер с этим именем вместо вывода. |
| **&return** | `chunks` | `chunks`, `data` (массив строк) или `json` (строка JSON). Режимы `data` и `json` учитывают `&toPlaceholder` и `&toSeparatePlaceholders`. |

Параметры выборки **&where**, **&tvFilters**, **&includeTVs**, **&prepareTVs**, **&processTVs**, **&tvPrefix**, **&showUnpublished**, **&showDeleted**, **&showHidden**, **&includeContent**, **&useWeblinkUrl**, **&outputSeparator**, **&toSeparatePlaceholders**, **&showLog** и **&fastMode** — общие [pdoTools](/components/pdotools/general-properties). Пользовательские **&where** и **&tvFilters** применяются поверх условий сниппета: `tvFilters` объединяется с группами сниппета через `AND`.

## Как сравниваются значения

По умолчанию значения сравниваются целиком после нормализации: обрезка пробелов, для строк — без учёта регистра, для числовых ТВ — численно (`100` и `100.00` совпадают). Элементы мультиселекта (разделитель `@@`) сравниваются по отдельности. Каждое общее значение даёт одно совпадение; при **&byParent** общий родитель добавляет ещё одно. Неизвестные имена ТВ пропускаются с записью в лог.

В режимах `words` и `stem` пословно сравниваются только текстовые ТВ (`textfield`, `textarea`, `richtext`): каждое общее слово (или его стемма) даёт одно совпадение. В пул запросов по текстовому ТВ попадает не больше 100 самых длинных токенов источника. Неизвестный **&textMode** откатывается к `off` с записью в лог.

## Плейсхолдеры строки

В **&tpl** доступны поля ресурса (ТВ — с префиксом **&tvPrefix**) и дополнительно:

| Плейсхолдер | Смысл |
|---|---|
| `matches` | Число совпадений с источником. |
| `matchedTvs` | ТВ источника, давшие совпадения, через запятую. |
| `idx` | Порядковый номер в результате с учётом **&offset**. |
| `link` | URL ресурса. |

## Примеры

Похожие статьи по общему тегу:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &limit=`5`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a> ([[+matches]])</li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'limit' => 5,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a> ({$matches})</li>',
]}
```

:::

Похожие тексты по словам в ТВ `keywords` без учёта класса источника:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`keywords`
  &textMode=`words`
  &sameClass=`0`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'keywords',
  'textMode' => 'words',
  'sameClass' => 0,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

Общий родитель как совпадение и минимум два совпадения:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &byParent=`1`
  &minMatches=`2`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a> ([[+matches]])</li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'byParent' => 1,
  'minMatches' => 2,
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a> ({$matches})</li>',
]}
```

:::

Сравнение слов с лёгким стеммингом:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`keywords`
  &textMode=`stem`
  &tpl=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'keywords',
  'textMode' => 'stem',
  'tpl' => '@INLINE <li><a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

Результат в JSON в плейсхолдере:

::: code-group

```modx
[[!pdoRelated?
  &tvs=`tags`
  &return=`json`
  &toPlaceholder=`relatedJson`
]]
[[+relatedJson]]
```

```fenom
{'!pdoRelated' | snippet : [
  'tvs' => 'tags',
  'return' => 'json',
  'toPlaceholder' => 'relatedJson',
]}
{$_modx->getPlaceholder('relatedJson')}
```

:::
