---
title: Сниппет pdoCalendar
description: 'Сниппет группирует ресурсы по дням события и выводит дни с событиями для трёх режимов: месяц с навигацией, ближайшие события и явный диапазон.'
---

# pdoCalendar <Badge type="tip" text="MODX 3 · 3.2.0+" />

Сниппет группирует ресурсы по дням события и выводит дни с событиями для трёх режимов: месяц с навигацией, ближайшие события и явный диапазон. Дата события берётся из ТВ **&dateTv**; если ТВ пусто или не существует, дата читается из поля ресурса **&dateField** для всех строк. Многодневное событие задаётся ТВ конца **&endDateTv** и показывается в каждый день диапазона. Строки с нечитаемой датой пропускаются. В режиме месяца сниппет читает год и месяц из URL, поэтому вызывайте его без кэширования (`[[!pdoCalendar]]`) или ставьте на некэшируемом ресурсе.

## Параметры периода

| Параметр | По умолчанию | Описание |
|---|---|---|
| **&dateTv** | `event_date` | ТВ с датой события (timestamp или читаемая дата и время). |
| **&dateField** | `publishedon` | Поле ресурса с датой, когда ТВ не используется: `createdon`, `publishedon` или `editedon`. |
| **&endDateTv** | | ТВ с датой окончания события. Пустое или неверное значение, а также дата раньше начала означают событие на один день. |
| **&mode** | `month` | Режим: `month` — один месяц с навигацией, `upcoming` — ближайшие события, `range` — явный диапазон **&dateFrom**/**&dateTo**. |
| **&year** | | Год для режима `month`. `0` или пусто — из URL (**&yearKey**) или текущий период. |
| **&month** | | Месяц (1–12) для режима `month`. `0` или пусто — из URL (**&monthKey**) или текущий период. |
| **&yearKey** | `year` | Имя параметра URL с годом для навигации по месяцам. |
| **&monthKey** | `month` | Имя параметра URL с месяцем для навигации по месяцам. |
| **&dateFrom** | | Явное начало периода для `range` и нижняя граница для `upcoming`. |
| **&dateTo** | | Явный конец периода для `range` и верхняя граница для `upcoming`. |
| **&daysAhead** | `30` | Для `upcoming`: события от сегодня на столько дней вперёд. Перекрывается явными **&dateFrom**/**&dateTo**. |
| **&includePast** | `0` | Для `upcoming`: не отбрасывать прошедшие события. |
| **&showEmptyDays** | `0` | Выводить дни без событий через **&tplEmptyDay** (для сетки календаря). |

## Параметры вывода

| Параметр | По умолчанию | Описание |
|---|---|---|
| **&tplDay** | | Шаблон дня с событиями. Если пуст, в вывод дня идут только отрендеренные события. |
| **&tplEvent** | `@INLINE [[+pagetitle]]` | Шаблон события внутри дня. |
| **&tplEmptyDay** | | Шаблон дня без событий, работает при `&showEmptyDays=1`. |
| **&tplOuter** | | Обёртка всего блока; выигрывает у **&tplWrapper**. |
| **&tplWrapper** | | Обёртка всего блока, если **&tplOuter** пуст. |
| **&wrapIfEmpty** | `0` | Выводить обёртку, даже если событий нет. |
| **&toPlaceholder** | | Сохранить результат в плейсхолдер с этим именем вместо вывода. |
| **&return** | `chunks` | `chunks` — оформленные дни; `data` — массив `[дата => строки]` (см. ниже). |

Остальные параметры выборки и результатов — общие [pdoTools](/components/pdotools/general-properties): **&parents**, **&resources**, **&where**, **&context**, **&depth** (по умолчанию `10`), **&showUnpublished**, **&showDeleted**, **&showHidden** (по умолчанию `1`), **&includeContent**, **&includeTVs**, **&prepareTVs** (по умолчанию `1`), **&processTVs**, **&tvPrefix** (по умолчанию `tv.`), **&useWeblinkUrl**, **&outputSeparator**, **&toSeparatePlaceholders**, **&showLog**, **&fastMode**.

## Плейсхолдеры

Глобальные (ставятся всегда при вызове):

| Плейсхолдер | Смысл |
|---|---|
| `calTitle` | Заголовок периода, например «декабрь 2026» (локаль контекста ресурса). |
| `calYear` / `calMonth` | Год и месяц начала периода. |
| `calPrev` / `calNext` | Ссылки на предыдущий и следующий месяц. Пусты вне режима `month` и без базового URL. |

В **&tplOuter** дополнительно доступны `output` (дни), `title`, `year`, `month`, `prev`, `next` и параметры вызова сниппета, не входящие в его свойства. В **&tplWrapper** — только `output` и те же дополнительные параметры.

В **&tplDay** и **&tplEmptyDay**:

| Плейсхолдер | Смысл |
|---|---|
| `date` | Дата дня в формате `Y-m-d`. |
| `day` / `month` / `year` | Число, месяц и год дня. |
| `weekday` | День недели, `1` (понедельник) — `7` (воскресенье). |
| `isWeekend` | `1` в субботу и воскресенье, иначе `0`. |
| `events` | События дня, оформленные **&tplEvent**. |
| `count` | Число событий в дне. |

В **&tplEvent** доступны поля ресурса (ТВ — с префиксом **&tvPrefix**) и дополнительно `eventDate` (дата этого дня), `eventTime` (время начала события), `day`, `month`, `year`, `weekday`, `isWeekend`, `idx` (номер события внутри дня) и `link`.

При `&return=data` сниппет возвращает массив `[Y-m-d => строки]`: строки — массивы полей ресурса с теми же дополнительными ключами, что в **&tplEvent**. Режимы `data` и `chunks` учитывают `&toPlaceholder` и `&toSeparatePlaceholders`.

## Примеры

Месячный календарь с навигацией:

::: code-group

```modx
[[!pdoCalendar?
  &parents=`0`
  &dateTv=`event_date`
  &tplOuter=`@INLINE <div class="calendar"><nav><a href="[[+prev]]">&larr;</a> [[+title]] <a href="[[+next]]">&rarr;</a></nav>[[+output]]</div>`
  &tplDay=`@INLINE <div class="day"><h4>[[+day]].[[+month]]</h4><ul>[[+events]]</ul></div>`
  &tplEvent=`@INLINE <li><a href="[[+link]]">[[+pagetitle]]</a> [[+eventTime]]</li>`
]]
```

```fenom
{'!pdoCalendar' | snippet : [
  'parents' => 0,
  'dateTv' => 'event_date',
  'tplOuter' => '@INLINE <div class="calendar"><nav><a href="{$prev}">&larr;</a> {$title} <a href="{$next}">&rarr;</a></nav>{$output}</div>',
  'tplDay' => '@INLINE <div class="day"><h4>{$day}.{$month}</h4><ul>{$events}</ul></div>',
  'tplEvent' => '@INLINE <li><a href="{$link}">{$pagetitle}</a> {$eventTime}</li>',
]}
```

:::

Ближайшие события на две недели вперёд:

::: code-group

```modx
[[!pdoCalendar?
  &mode=`upcoming`
  &daysAhead=`14`
  &tplEvent=`@INLINE <li>[[+eventDate]] — <a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoCalendar' | snippet : [
  'mode' => 'upcoming',
  'daysAhead' => 14,
  'tplEvent' => '@INLINE <li>{$eventDate} — <a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

Явный диапазон дат:

::: code-group

```modx
[[!pdoCalendar?
  &mode=`range`
  &dateFrom=`2026-12-01`
  &dateTo=`2026-12-31`
  &dateTv=`event_date`
  &tplEvent=`@INLINE <li>[[+eventDate]] — <a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoCalendar' | snippet : [
  'mode' => 'range',
  'dateFrom' => '2026-12-01',
  'dateTo' => '2026-12-31',
  'dateTv' => 'event_date',
  'tplEvent' => '@INLINE <li>{$eventDate} — <a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::

Сетка месяца с пустыми днями:

::: code-group

```modx
[[!pdoCalendar?
  &parents=`0`
  &dateTv=`event_date`
  &showEmptyDays=`1`
  &tplDay=`@INLINE <td class="day">[[+day]][[+events]]</td>`
  &tplEmptyDay=`@INLINE <td class="day empty">[[+day]]</td>`
  &tplEvent=`@INLINE <div><a href="[[+link]]">[[+pagetitle]]</a></div>`
]]
```

```fenom
{'!pdoCalendar' | snippet : [
  'parents' => 0,
  'dateTv' => 'event_date',
  'showEmptyDays' => 1,
  'tplDay' => '@INLINE <td class="day">{$day}{$events}</td>',
  'tplEmptyDay' => '@INLINE <td class="day empty">{$day}</td>',
  'tplEvent' => '@INLINE <div><a href="{$link}">{$pagetitle}</a></div>',
]}
```

:::

Многодневное событие по ТВ окончания:

::: code-group

```modx
[[!pdoCalendar?
  &parents=`0`
  &dateTv=`event_date`
  &endDateTv=`event_end`
  &tplEvent=`@INLINE <li>[[+eventDate]] — <a href="[[+link]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoCalendar' | snippet : [
  'parents' => 0,
  'dateTv' => 'event_date',
  'endDateTv' => 'event_end',
  'tplEvent' => '@INLINE <li>{$eventDate} — <a href="{$link}">{$pagetitle}</a></li>',
]}
```

:::
