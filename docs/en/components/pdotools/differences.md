---
title: 'MODX 2 and MODX 3: differences'
description: 'How the pdoTools lines for MODX 2 and MODX 3 differ: classes, settings, parser, snippets, and selection behavior.'
outline: [2, 3]
---

# MODX 2 and MODX 3: differences

pdoTools ships in two lines: 2.x for MODX 2 and 3.x for MODX 3. Snippets and selection parameters mostly match; behavior differs in the areas below. Open the linked section page for details on each row.

## Package and snippets

| Area | 2.x (MODX 2) | 3.x (MODX 3) | Details |
|---|---|---|---|
| Package | 2.14.1-pl. Bundles Fenom 2.12.1 (with the CVE-2021-46433 backport in 2.14.1) | 3.2.0-pl, MODX Revolution 3, PHP 8.2+ (8.1+ before 3.2.0). Fenom 3.1.1 since 3.2.0 | [Overview](/en/components/pdotools/) |
| 3.x-only snippets | No pdoCalendar, pdoRelated, or pdoSeo | Added in 3.2.0 | [pdoCalendar](/en/components/pdotools/snippets/pdocalendar), [pdoRelated](/en/components/pdotools/snippets/pdorelated), [pdoSeo](/en/components/pdotools/snippets/pdoseo) |

## Classes and settings

| Area | 2.x (MODX 2) | 3.x (MODX 3) | Details |
|---|---|---|---|
| Core classes | Global `pdoTools`/`pdoFetch`/`pdoParser` in `model/`, instances created by `getService` | `ModxPro\PdoTools\CoreTools`/`Fetch`/`Parsing\Parser` in `src/`; no `pdoParser` alias (the parser is the `parser` service); config is read from the `pdotools_config` service | [Classes](/en/components/pdotools/classes/) |
| Class settings | `pdoTools.class`, `pdoFetch.class`, `pdotools_class_path`, `pdofetch_class_path` | Five `pdotools_*_class` keys; registered by the package and validated as subclasses since 3.2.0 | [Classes](/en/components/pdotools/classes/) |
| Page parser | `parser_class` and `parser_class_path` settings, set automatically on install | Assign `\ModxPro\PdoTools\Parsing\Parser` to `modParser.class`; verify the value after install | [Parser](/en/components/pdotools/parser) |

## Parser and Fenom

| Area | 2.x (MODX 2) | 3.x (MODX 3) | Details |
|---|---|---|---|
| Elements directory | `elementsPath` and the deprecated `tplPath` alias with priority (a deprecation entry is logged) | Since 3.2.0 a non-empty per-call `elementsPath` wins over the `pdotools_elements_path` setting; ignored in 3.0–3.1. Per-call `filterPath` also wins over the setting | [File elements](/en/components/pdotools/file-elements) |
| Fenom cache | `pdotools_cache_path` defaults to `{core_path}cache/default/pdotools` | `pdotools_cache_path` defaults to `{core_path}cache/pdotools` | [Parser](/en/components/pdotools/parser) |
| The `{cache}` block | Added in 2.14.1. Key `fenomcache/<context>/<name>`; an internal `/` is allowed in the name | Added in 3.2.0. The key is the name itself (global across contexts); `/`, `\`, and `..` are rejected in the name | [Parser](/en/components/pdotools/parser#the-cache-block) |
| Fast placeholders | Work (`&nestedChunkPrefix`, `&fastMode`) | Restored in 3.2.0; removed in 3.0–3.1 | [General properties](/en/components/pdotools/general-properties) |
| Fenom modifiers | `array_merge` since 2.14.0 | `boolval`, `doubleval`, `floatval`, `intval`, `strval` casts since 3.1.0; the `fnmatch` name next to `match` since 3.2.0 | [Parser](/en/components/pdotools/parser) |
| `{$pdoTools}` in Fenom | The pdoTools object | `CoreTools` again since 3.2.0; the Fenom object in 3.0–3.1 | [pdoParser](/en/components/pdotools/classes/pdoparser) |

## Selection and general parameters

| Area | 2.x (MODX 2) | 3.x (MODX 3) | Details |
|---|---|---|---|
| Operator-less `&tvFilters` | The value is searched in any TV of the resource (`EXISTS`) | The value is searched in TVs from `&includeTVs`; without it the part is skipped with a log entry | [pdoResources](/en/components/pdotools/snippets/pdoresources), [General properties](/en/components/pdotools/general-properties) |
| Default `&setTotal` | Enabled automatically in standalone pdoResources/pdoArchive calls unless `&setTotal=0` is set explicitly | Off (`0`), enabled explicitly | [pdoResources](/en/components/pdotools/snippets/pdoresources), [pdoArchive](/en/components/pdotools/snippets/pdoarchive) |
| List sorting | JSON field lists and `{property, direction}` objects | JSON field lists; objects in a list log a warning per element | [pdoFetch](/en/components/pdotools/classes/pdofetch) |
| Sensitive `modUser` fields | Since 2.14.1: expressions are removed from `select`, fields from rows. Disabled by `pdotools_remove_user_sensitive_data` | Since 3.1.1: the query as a whole is rejected; `pdotools_allow_subqueries` and `pdotools_denied_classes` settings, safe-input, and plugin request sanitization live here too | [pdoFetch](/en/components/pdotools/classes/pdofetch) |
| Shop categories | miniShop2, disabled by `&disableMS2`; `supportsCategoryMemberExists()` probes miniShop2 | MiniShop3 (`msCategoryMember`), disabled by `&disableMS3`; the method probes MiniShop3 | [General properties](/en/components/pdotools/general-properties), [pdoFetch](/en/components/pdotools/classes/pdofetch) |
| `&showLog` | The log is appended to the HTML | The log goes to a `pdo*Log` placeholder. Exception in both lines: pdoNeighbors appends the log to HTML | [General properties](/en/components/pdotools/general-properties#showlog) |

## Snippet by snippet

| Area | 2.x (MODX 2) | 3.x (MODX 3) | Details |
|---|---|---|---|
| Row flags | None | Since 3.1.0: `isFirst`, `isLast`, `isActive`, and snippet-specific flags in pdoMenu, pdoPage, and pdoCrumbs | [pdoMenu](/en/components/pdotools/snippets/pdomenu#row-placeholders), [pdoPage](/en/components/pdotools/snippets/pdopage#row-placeholders), [pdoCrumbs](/en/components/pdotools/snippets/pdocrumbs#row-placeholders) |
| pdoField | With `&ultimate`, `&top` is a climb count unless the value matches a real ancestor ID; TV names are matched case-insensitively | Since 3.2.0: `&topId` sets the ancestor ID, `&top` is its deprecated alias; TV names are passed as given (case matters on binary collations) | [pdoField](/en/components/pdotools/snippets/pdofield) |
| pdoTitle | The default `tplPages` template carries `[[%pdopage_from]] [[+pageCount]]`; the snippet passes `pageCount` from the placeholder (`0` by default) | The default `tplPages` template has no page count; `pageCount` reaches a custom template only when already set. The default `tplSearch` uses `[[+query]]` | [pdoTitle](/en/components/pdotools/snippets/pdotitle) |
| pdoCrumbs `&limit` | A passed `&limit` additionally limits result rows | Not forwarded to the query: chain depth only (`0` and empty mean `10` in both lines). `maxCrumbs` also bounds explicit chains | [pdoCrumbs](/en/components/pdotools/snippets/pdocrumbs) |
| pdoPage ajax | The frontend requires jQuery: the `pdopage_load` event, sticky loaded from `jquery.sticky.js` | Since 3.2.0: vanilla `pdopage.js` without jQuery, `pdopage:load` CustomEvent, CSS sticky. With jQuery on the page, `pdopage_load` additionally fires | [pdoPage](/en/components/pdotools/snippets/pdopage) |
| pdoPage templates | Legacy classes only: `page-item`/`page-link`/`active`/`disabled` | Since 3.2.0: BEM classes `pagination__item`/`pagination__link` (`_active`/`_disabled`) next to the legacy ones, which are deprecated. `&limitOnPage` exists in 3.x only | [pdoPage](/en/components/pdotools/snippets/pdopage) |
| pdoSitemap `searchable` | The alias is written to `hideUnsearchable` | The alias is written to `hideUnsearchable` and `showUnsearchable` and wins over direct parameters; the cache key includes the `&return` mode | [pdoSitemap](/en/components/pdotools/snippets/pdositemap) |
| pdoArchive `dateFormat` | Formatted via `formatDate()` without `strftime()` on PHP 8.1+ | Via `formatDateTime()` (`IntlDateFormatter`); `H:i`-style formats work | [pdoArchive](/en/components/pdotools/snippets/pdoarchive) |

::: tip Upgrading 2.x → 3.x
After upgrading, verify in the manager: the `modParser.class` value, the `pdotools_elements_path` and `pdotools_cache_path` directories, and the pdoPage ajax markup (selector ids and classes stay the same, but the frontend no longer needs jQuery and the load event is `pdopage:load`).
:::
