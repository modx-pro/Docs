---
title: Snippet pdoCalendar
description: 'The snippet groups resources by event day and outputs days with events for three modes: a month with navigation, upcoming events, and an explicit range.'
---

# pdoCalendar <Badge type="tip" text="MODX 3 · 3.2.0+" />

The snippet groups resources by event day and outputs days with events for three modes: a month with navigation, upcoming events, and an explicit range. The event date comes from the **&dateTv** TV; when the TV is empty or does not exist, the date is read from the **&dateField** resource field for all rows. A multi-day event is set with the **&endDateTv** end-date TV and shown on every day of its range. Rows with unreadable dates are skipped. In month mode the snippet reads the year and month from the URL, so call it uncached (`[[!pdoCalendar]]`) or place it on an uncacheable resource.

## Period parameters

| Parameter | Default | Description |
|---|---|---|
| **&dateTv** | `event_date` | TV with the event date (timestamp or readable date/time). |
| **&dateField** | `publishedon` | Resource field with the date when the TV is not used: `createdon`, `publishedon`, or `editedon`. |
| **&endDateTv** | | TV with the event end date. An empty or invalid value, or a date before the start, means a single-day event. |
| **&mode** | `month` | Mode: `month` — one month with navigation, `upcoming` — the nearest events, `range` — an explicit **&dateFrom**/**&dateTo** range. |
| **&year** | | Year for `month` mode. `0` or empty — from the URL (**&yearKey**) or the current period. |
| **&month** | | Month (1–12) for `month` mode. `0` or empty — from the URL (**&monthKey**) or the current period. |
| **&yearKey** | `year` | URL parameter name carrying the year for month navigation. |
| **&monthKey** | `month` | URL parameter name carrying the month for month navigation. |
| **&dateFrom** | | Explicit period start for `range` and the lower bound for `upcoming`. |
| **&dateTo** | | Explicit period end for `range` and the upper bound for `upcoming`. |
| **&daysAhead** | `30` | For `upcoming`: events from today this many days ahead. Overridden by explicit **&dateFrom**/**&dateTo**. |
| **&includePast** | `0` | For `upcoming`: do not drop past events. |
| **&showEmptyDays** | `0` | Render days without events through **&tplEmptyDay** (calendar grids). |

## Output parameters

| Parameter | Default | Description |
|---|---|---|
| **&tplDay** | | Template for a day with events. When empty, only the rendered events go into the day output. |
| **&tplEvent** | `@INLINE [[+pagetitle]]` | Event template inside a day. |
| **&tplEmptyDay** | | Template for a day without events, used with `&showEmptyDays=1`. |
| **&tplOuter** | | Outer wrapper; wins over **&tplWrapper**. |
| **&tplWrapper** | | Outer wrapper when **&tplOuter** is empty. |
| **&wrapIfEmpty** | `0` | Render the wrapper even when there are no events. |
| **&toPlaceholder** | | Store the result in this placeholder instead of outputting it. |
| **&return** | `chunks` | `chunks` — formatted days; `data` — a `[date => rows]` array (see below). |

All other selection and result parameters are the common [pdoTools](/en/components/pdotools/general-properties) ones: **&parents**, **&resources**, **&where**, **&context**, **&depth** (default `10`), **&showUnpublished**, **&showDeleted**, **&showHidden** (default `1`), **&includeContent**, **&includeTVs**, **&prepareTVs** (default `1`), **&processTVs**, **&tvPrefix** (default `tv.`), **&useWeblinkUrl**, **&outputSeparator**, **&toSeparatePlaceholders**, **&showLog**, **&fastMode**.

## Placeholders

Global (set on every call):

| Placeholder | Meaning |
|---|---|
| `calTitle` | Period title, e.g. "December 2026" (locale of the resource context). |
| `calYear` / `calMonth` | Year and month of the period start. |
| `calPrev` / `calNext` | Previous- and next-month links. Empty outside `month` mode and without a base URL. |

**&tplOuter** additionally receives `output` (the days), `title`, `year`, `month`, `prev`, `next`, and call parameters that are not snippet properties. **&tplWrapper** receives `output` and the same extra parameters.

In **&tplDay** and **&tplEmptyDay**:

| Placeholder | Meaning |
|---|---|
| `date` | Day date in `Y-m-d` format. |
| `day` / `month` / `year` | Day number, month, and year. |
| `weekday` | Weekday, `1` (Monday) to `7` (Sunday). |
| `isWeekend` | `1` on Saturday and Sunday, otherwise `0`. |
| `events` | The day events rendered through **&tplEvent**. |
| `count` | Number of events in the day. |

**&tplEvent** receives the resource fields (TVs with the **&tvPrefix** prefix) plus `eventDate` (this day), `eventTime` (event start time), `day`, `month`, `year`, `weekday`, `isWeekend`, `idx` (event number within the day), and `link`.

With `&return=data` the snippet returns a `[Y-m-d => rows]` array: rows are resource field arrays with the same extra keys as in **&tplEvent**. Both `data` and `chunks` modes honor `&toPlaceholder` and `&toSeparatePlaceholders`.

## Examples

Monthly calendar with navigation:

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

Upcoming events for the next two weeks:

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

Explicit date range:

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

Month grid with empty days:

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

Multi-day event by end-date TV:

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
