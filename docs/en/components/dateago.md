---
title: dateAgo
description: 'Relative dates for MODX 2 and 3: "5 minutes ago", "Yesterday at 22:13", full date for older dates'
categories: utilities
logo: https://modstore.pro/assets/extras/dateago/logo.jpg
author: bezumkin
modstore: https://modstore.pro/packages/utilities/dateago
repository: https://github.com/modx-pro/dateAgo
compatibility:
  - modx2
  - modx3
---

# dateAgo

The dateAgo snippet turns a date into a relative label: "5 minutes ago", "2 hours ago", "Yesterday at 22:10". For dates outside the configured windows it returns a full date with a localized month name: "11 november 2023, 22:13".

The snippet works as a placeholder output filter and as a direct snippet call. It has no system settings. It takes label language from the `cultureKey` of the current context: Russian, Ukrainian, English, German, French, Italian and Kazakh. It checks the context culture first, then the global one. For phrases, a regional variant (`ru-RU`, `uk_UA`) collapses to the base language.

## Requirements

- MODX Revolution 2.8.x or 3.x.
- PHP 7.4-8.5.

One package covers MODX 2 and MODX 3. The build runs on MODX 2.8.9 and installs on both versions.

## Installation

Install the package through the Package Manager with the modstore.pro repository ([how to connect the repository](https://modstore.pro/faq)):

1. Open **Extras → Installer**.
2. Find **dateAgo** in the package list.
3. Install the package.

After installation the `dateAgo` snippet appears in **Elements → Snippets**. No configuration is needed. Call the snippet as a filter or directly right away.

::: warning Current version
Current package: 1.2.2-pl in the [modstore.pro repository](https://modstore.pro/packages/utilities/dateago).
:::

Uninstalling the package removes the component files and the snippet record from the database. An empty `dateago` namespace record may remain, but it does not affect your site.

## Quick start

### Output filter

The main way: the date already sits in a resource or TV placeholder, you only add the filter.

::: code-group

```modx
[[+publishedon:dateAgo]]
[[+createdon:dateAgo]]
```

```fenom
{$publishedon | dateago}
{$createdon | dateago}
```

:::

In pdoTools Fenom templates, use the filter as a modifier. The variable already holds the current resource value. [More about pdoTools modifiers](/en/components/pdotools/parser#modifiers).

In a template, call resource fields with a star: `[[*publishedon:dateAgo]]`. The plus variant, `[[+publishedon:dateAgo]]`, works in a chunk where a list snippet such as pdoResources passes the placeholder. In the template itself the `[[+publishedon]]` placeholder is empty and the filter returns an empty string.

The output filter accepts parameters as an object: a JSON string in MODX and an array in Fenom:

::: code-group

```modx
[[+publishedon:dateAgo=`{"dateNow":60,"dateHours":24}`]]
```

```fenom
{$publishedon | dateago : ['dateNow' => 60, 'dateHours' => 24]}
```

:::

### Direct call

You pass the input yourself: a Unix timestamp or a string `strtotime()` understands. The snippet treats a numeric string as a timestamp.

::: code-group

```modx
[[!dateAgo? &input=`2023-11-14 22:08:20`]]
[[!dateAgo? &input=`1700000000`]]
```

```fenom
{'!dateAgo' | snippet : ['input' => '2023-11-14 22:08:20']}
{'!dateAgo' | snippet : ['input' => 1700000000]}
```

:::

A call with `!` recomputes the label on every request. The label depends on the current time, so use the uncached variant for direct calls.

### Tuning windows and formats

Each call can set the "just now", minutes and hours windows, the full-date format and the day label:

::: code-group

```modx
[[!dateAgo? &input=`[[+publishedon]]`
    &dateFormat=`d F Y, H:i`
    &dateNow=`60`
    &dateMinutes=`120`
    &dateHours=`48`
    &dateDay=`day, H:i`]]
```

```fenom
{'!dateAgo' | snippet : [
  'input' => $publishedon,
  'dateFormat' => 'd F Y, H:i',
  'dateNow' => 60,
  'dateMinutes' => 120,
  'dateHours' => 48,
  'dateDay' => 'day, H:i',
]}
```

:::

Several properties in one `options` block: a JSON string in MODX and a PHP array in Fenom:

::: code-group

```modx
[[!dateAgo? &input=`[[+publishedon]]` &options=`{"dateNow":60,"dateHours":24}`]]
```

```fenom
{'!dateAgo' | snippet : ['input' => $publishedon, 'options' => ['dateNow' => 60, 'dateHours' => 24]]}
```

:::

The `current` property pins the reference "now". Use it for previews and tests: output for a given input stays reproducible.

::: code-group

```modx
[[!dateAgo? &input=`2023-11-14 22:08:20` &current=`1700000000`]]
```

```fenom
{'!dateAgo' | snippet : ['input' => '2023-11-14 22:08:20', 'current' => 1700000000]}
```

:::

## Parameters

| Property | Default | Description |
|---|---|---|
| `input` | | Date to format: a Unix timestamp or a string for `strtotime()`. A numeric string counts as a timestamp. As an output filter this is the placeholder value. Empty and non-scalar input returns an empty string. Timestamp `0` counts as a valid date |
| `dateFormat` | `d F Y, H:i` | Full-date format used when the date falls outside every window and is not today, yesterday or tomorrow. Code `F` is replaced with the localized month name |
| `dateNow` | `10` | Window in seconds for the "Just now" label. `0` disables it |
| `dateDay` | `day H:i` | Format for today, yesterday and tomorrow. The word `day` is replaced with "Today at", "Yesterday at" or "Tomorrow at". An empty string disables it |
| `dateMinutes` | `59` | Minutes window: a rounded minute count below the threshold renders as "N minutes ago". `0` disables it |
| `dateHours` | `10` | Hours window: a rounded hour count below the threshold renders as "N hours ago". `0` disables it |
| `current` | current time | Reference timestamp for all calculations: a number, a numeric string or a string for `strtotime()`. An empty value means real now. Value `0` counts as a valid epoch. An unparseable string falls back to real now and logs an ERROR entry |
| `dateDays` | `0` | Days window: below the threshold renders as "N days ago". `0` disables it |
| `dateWeeks` | `0` | Weeks window: below the threshold renders as "N weeks ago". `0` disables it |
| `future` | `0` | `1` renders future dates symmetrically through the same windows: "in 5 minutes", rounding to zero gives "in less than a minute". `0` handles the future only as today and tomorrow |
| `timezone` | server timezone | IANA timezone, e.g. `Europe/Moscow`: day boundaries and the absolute format follow it. An empty or invalid value means the server timezone |
| `wrapTime` | `0` | `1` wraps the label in `<time datetime="...">` with an RFC3339 machine-readable date |
| `intl` | `0` | `1` takes month names from `IntlDateFormatter` by `cultureKey` when the intl extension is present. MODX codes `kz` and `ua` map to the ICU locales `kk` and `uk`. Otherwise month names come from the lexicon |
| `onInvalid` | | `input` returns an unparseable string as is. Any other value returns an empty string |
| `options` | | Snippet properties in one block: a JSON string in MODX calls or a PHP array in Fenom calls. It wins over same-name call properties. Invalid JSON and scalars are ignored |

Property names also work in snake_case: `date_format`, `date_now`, `date_day`, `date_minutes`, `date_hours`, `date_days`, `date_weeks`. When both variants are passed, the snake_case alias wins: it always beats the snippet defaults saved in the Manager.

## How the snippet picks a label

For a parsed date and the reference time `current` the snippet computes `delta = current - input` and checks the windows in order:

1. `delta` is non-negative and below `dateNow` seconds: "Just now".
2. Rounded minutes below `dateMinutes`: "N minutes ago". Minutes rounded to zero: "Less than a minute ago".
3. Rounded hours below `dateHours`: "N hours ago". Rounded to zero: "Less than an hour ago".
4. Enabled `dateDays` and `dateWeeks`: "N days ago" and "N weeks ago".
5. Calendar day equals today, yesterday or tomorrow relative to `current`: the `dateDay` format.
6. Otherwise: the full date through `dateFormat`.

With `future=1` future dates run through the same windows in reverse until the day step. Rounding to zero renders "in less than a minute", "in less than an hour", "in less than a day" or "in less than a week". With `future=1` a date inside the `dateNow` seconds window also renders as "Just now". Day boundaries and the absolute format follow the `timezone` property.

::: warning Rounded boundaries
Windows compare against the rounded value, not the exact one. With `dateHours=10`, 89 minutes render as "1 hour ago" and 90 minutes as "2 hours ago". 59 minutes with `dateMinutes=59` also leaves the minutes window and renders as "1 hour ago".
:::

The examples below use `current=1700000000` (2023-11-14 22:13:20 UTC), the UTC server timezone and default property values. Label language is English:

| Input | Result |
|---|---|
| 5 seconds ago | Just now |
| 20 seconds ago | Less than a minute ago |
| 5 minutes ago | 5 minutes ago |
| 89 minutes ago | 1 hour ago |
| 3 hours ago | 3 hours ago |
| A day ago | Yesterday at 22:13 |
| 3 days ago | 11 november 2023, 22:13 |
| In 5 minutes | Today at 22:18 |
| Empty or not a date | empty string |

The "in 5 minutes" input with `future=1` renders as "in 5 minutes". With `dateDays=7`, three days ago renders as "3 days ago" instead of the full date.

## Date formats

`dateFormat` and `dateDay` use PHP `date()` codes, like the built-in `date` filter. Two differences: code `F` gives the localized month name, and the built-in filter has no relative labels. [Output filter reference](/en/system/basics/modifiers/).

| Goal | Built-in `date` filter | dateAgo |
|---|---|---|
| Absolute date | `[[+publishedon:date=`d.m.Y, H:i`]]` | `&dateFormat=`d.m.Y, H:i`` |
| Month name in the site language | no, `F` gives an English month | `F` gives the lexicon month, with `intl=1` from `IntlDateFormatter` |
| "5 minutes ago" | no | `[[+publishedon:dateAgo]]` |
| "Yesterday at 22:13" | no | `dateDay` with the `day` word: `&dateDay=`day H:i`` |
| "Just now" window in seconds | no | `&dateNow=`60`` |
| Day and week labels | no | `&dateDays=`, `&dateWeeks=` |
| Machine-readable date in `<time>` | no | `&wrapTime=`1`` |

Common codes: `d` (01-31), `j` (1-31), `F` (full month, localized), `m` (01-12), `Y` (year), `H` (00-23), `i` (minutes), `s` (seconds). Escape a literal letter with a backslash: `\F` prints "F". Only `F` is localized: code `M` still prints the short English month name from `date()`.

## Languages

Labels and month names live in the `dateago:default` lexicon. Keys `da_now`, `da_today`, `da_yesterday`, `da_tomorrow`, `da_minutes`, `da_hours`, `da_days`, `da_weeks` hold phrases. "Less than" variants carry the `_less` suffix (`da_minutes_less` and so on). Future variants carry the `_future` suffix (`da_minutes_future`). Future "less than" variants carry the combined `_less_future` suffix (`da_minutes_less_future`, `da_hours_less_future`, `da_days_less_future`, `da_weeks_less_future`). Key `da_months` holds month names. Edit the texts in the Manager lexicon editor.

Pluralization: Russian and Ukrainian use three forms ("1 минута", "2 минуты", "5 минут"), the other languages use two forms ("1 minute", "2 minutes"). "5 minutes ago" in the package languages:

| Language | Result |
|---|---|
| Russian | 5 минут назад |
| Ukrainian | 5 хвилин тому |
| English | 5 minutes ago |
| German | vor 5 Minuten |
| French | il y a 5 minutes |
| Italian | 5 minuti fa |
| Kazakh | 5 минутқа жетпей |

## Edge cases

- Empty input always returns an empty string. An unparseable string also returns an empty string unless `onInvalid` equals `input`. Timestamp `0` still counts as a valid date.
- A date exactly equal to `current` renders as "Just now" with `dateNow` enabled. With `dateNow=0` a zero difference renders as "Less than a minute ago".
- Future dates without `future=1` get only "Today at" and "Tomorrow at" through `dateDay`. Farther future falls back to the full date through `dateFormat`.
- `dateDays` and `dateWeeks` default to `0`. Without them "3 days ago" never renders: the snippet shows the full date right away.
- `wrapTime=1` wraps any label, including "Just now". Example for an input 5 minutes before the reference time in UTC:

```html
<time datetime="2023-11-14T22:08:20+00:00">5 minutes ago</time>
```

- Licensed under GPL-2.0. The relative-date algorithm comes from the LiveStreet CMS project.
