---
title: pdoTools
description: Fast retrieval of site pages and users
categories: utilities
popular: true
compatibility:
  - modx2
  - modx3
logo: https://modstore.pro/assets/extras/pdotools/logo-lg.jpg
author: sergant210
modstore: https://modstore.pro/packages/utilities/pdotools
modx: https://extras.modx.com/package/pdotools
repository:
  - https://github.com/modx-pro/pdoTools
  - https://github.com/modx-pro/pdoTools3

items: [
  { text: 'Quick start', link: 'quick-start' },
  {
    text: 'Snippets',
    items: [
      { text: 'pdoResources', link: 'snippets/pdoresources' },
      { text: 'pdoMenu', link: 'snippets/pdomenu' },
      { text: 'pdoPage', link: 'snippets/pdopage' },
      { text: 'pdoCrumbs', link: 'snippets/pdocrumbs' },
      { text: 'pdoUsers', link: 'snippets/pdousers' },
      { text: 'pdoSitemap', link: 'snippets/pdositemap' },
      { text: 'pdoNeighbors', link: 'snippets/pdoneighbors' },
      { text: 'pdoField', link: 'snippets/pdofield' },
      { text: 'pdoTitle', link: 'snippets/pdotitle' },
      { text: 'pdoArchive', link: 'snippets/pdoarchive' },
      { text: 'pdoCalendar', link: 'snippets/pdocalendar' },
      { text: 'pdoRelated', link: 'snippets/pdorelated' },
      { text: 'pdoSeo', link: 'snippets/pdoseo' },
    ],
  },
  { text: 'General properties', link: 'general-properties' },
  { text: 'Parser', link: 'parser' },
  { text: 'File elements', link: 'file-elements' },
  { text: 'MODX 2 and MODX 3: differences', link: 'differences' },
  {
    text: 'Classes',
    link: 'classes/',
    items: [
      { text: 'pdoTools', link: 'classes/pdotools' },
      { text: 'pdoFetch', link: 'classes/pdofetch' },
      { text: 'pdoParser', link: 'classes/pdoparser' },
    ],
  },
]
---
# pdoTools

pdoTools is a set of snippets for retrieving site pages and users on a shared library.

::: tip MODX 3 line
**pdoTools 3.x** (current: [3.2.0-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.2.0-pl)) needs **MODX Revolution 3** and **PHP 8.2+** (8.1+ before 3.2.0). Source: [modx-pro/pdoTools3](https://github.com/modx-pro/pdoTools3). For MODX 2 use [pdoTools 2.x](https://github.com/modx-pro/pdoTools) (current: [2.14.1-pl](https://github.com/modx-pro/pdoTools/releases/tag/v2.14.1)).
:::

Thanks to the shared library, all pdoTools snippets share the same minimal feature set:

- Queries are built with xPDO (`newQuery`), and result rows are fetched through PDO (`fetchAll`) as arrays, without xPDO objects for each row.
- Simple placeholders in chunks are processed upfront. The MODX parser handles the remaining calls.
- Built-in [Fenom](/en/components/pdotools/parser) template engine.
- Chunk code can be specified right in the snippet call, loaded the usual way, or taken from static files.
- "Fast placeholders" in chunks that replace filters like "isempty" and wrap values in tags only when non-empty. Available in **pdoTools 2.x (MODX 2)** and **3.2.0+ (MODX 3)**. The mechanism was removed in 3.0–3.1, where the `<!--pdotools_…-->` comment stayed in the output as is.
- Timestamped snippet log for debugging (`&showLog`). In 3.x the log is a placeholder: [general parameters](/en/components/pdotools/general-properties#showlog).

The package includes:

- [pdoResources](/en/components/pdotools/snippets/pdoresources) — Replacement for getResources with compatible parameters.
- [pdoMenu](/en/components/pdotools/snippets/pdomenu) — Replacement for Wayfinder, builds menus.
- [pdoUsers](/en/components/pdotools/snippets/pdousers) — Select and output site users, filtered by roles and groups.
- [pdoCrumbs](/en/components/pdotools/snippets/pdocrumbs) — Breadcrumbs, replacement for BreadCrumb.
- [pdoSitemap](/en/components/pdotools/snippets/pdositemap) — Sitemap generation, replacement for GoogleSiteMap.
- [pdoNeighbors](/en/components/pdotools/snippets/pdoneighbors) — Output links to neighboring documents.
- [pdoField](/en/components/pdotools/snippets/pdofield) — Output any document field, replacement for getResourceField and UltimateParent.
- [pdoPage](/en/components/pdotools/snippets/pdopage) — Paginated output, replacement for getPage.
- [pdoTitle](/en/components/pdotools/snippets/pdotitle) — Outputs a `title` tag built from the page name and its parents.
- [pdoArchive](/en/components/pdotools/snippets/pdoarchive) — Outputs a document archive grouped by year, month and day.
- [pdoCalendar](/en/components/pdotools/snippets/pdocalendar) — Groups events by day: month with navigation, upcoming, or an explicit date range. **MODX 3 only.**
- [pdoRelated](/en/components/pdotools/snippets/pdorelated) — Finds resources that share TV values. **MODX 3 only.**
- [pdoSeo](/en/components/pdotools/snippets/pdoseo) — Composes `<head>` metadata: title, description, canonical, robots, Open Graph, JSON-LD. **MODX 3 only.**

## What is new in 3.1.0 (MODX 3)

::: tip Versions
Items are marked with the version that introduced them. MODX 3 line: the [3.2.0-pl](https://github.com/modx-pro/pdoTools3/releases/tag/v3.2.0-pl) package or newer. MODX 2 line: the [2.14.1-pl](https://github.com/modx-pro/pdoTools/releases/tag/v2.14.1) package or newer, all [releases](https://github.com/modx-pro/pdoTools/releases). A by-area comparison of the two lines is in [MODX 2 and MODX 3: differences](/en/components/pdotools/differences); below are version-by-version changes only.
:::

- Row flags in chunks: `isFirst`, `isLast`, `isActive` (pdoMenu, pdoPage, pdoCrumbs). Menu also has `hasChildren` / `hasChilds`, `isHere`, `isStart`, `isCategory`, `isInner`. Page has `isSkip`. Crumbs have `isHome`. Existing `tpl*` chunks still work when set. **3.1.0+ (MODX 3) only.**
- pdoMenu: `[[+children]]` in **&tplInner** (3.1.0+ and 2.14.0+).
- Fenom type casts: `boolval`, `doubleval`, `floatval`, `intval`, `strval`: 3.1.0+ (MODX 3) only. `array_merge` is allowed by default in 3.1.0+ and 2.14.0+.
- Option key `pdotools_cache_path` for the Fenom/pdoTools cache directory (3.1.0+ and 2.14.0+). Default in 3.x is `{core_path}cache/pdotools`; in 2.x it is `{core_path}cache/default/pdotools`.
- pdoPage: snippet call properties are available as placeholders inside pagination templates (3.1.0+ and 2.14.0+).
- pdoFetch: extra categories use MiniShop3 (`msCategoryMember`). Pass **&disableMS3**=`1` to skip. miniShop2 / `&disableMS2` are removed.
- Fenom compile/runtime errors name the chunk or resource and include a source excerpt (cache key stays a content hash).
- Snippet result cache keys include the current context.

### 3.1.1 (MODX 3): Fenom and pdoFetch hardening

- Safe input escapes Fenom accessors `$.get`, `$.post`, `$.request`, `$.cookie`, `$.server`, and `$.files` at template compile time. Separately, the pdoTools plugin sanitizes only one source from the `pdotools_sanitize_request` setting (default: `$_GET` only): it strips `{` and `}` from values of the chosen array. The plugin processes only front-end requests outside the manager context. Settings: `pdotools_fenom_safe_input`, `pdotools_sanitize_request`, `pdotools_sanitize_skip_keys`, `pdotools_allow_subqueries`, `pdotools_denied_classes`. See [Parser](/en/components/pdotools/parser).
- pdoFetch rejects queries with subqueries in `select` / `groupby`, denied tables, and sensitive columns. Passwords, hashes, sessions, and similar fields are excluded from `*` selects and are not selected explicitly. A rejected query returns an empty result: an empty string from snippets and an empty array from `getCollection()`. The reason is written to the MODX error log. When a snippet runs the query, it also lands in the timings and the `&showLog` log. For `getCollection()` no log placeholder is set on a rejected query.
- Compiled Fenom templates are cleared on package install and upgrade.
- In 2.14.1 (MODX 2) the query as a whole is not rejected, but sensitive `modUser` columns are removed from `select` (including via aliases, joins, and subqueries) and from rows in every return mode. The `pdotools_remove_user_sensitive_data` setting disables this protection. See [pdoFetch](/en/components/pdotools/classes/pdofetch).

### 3.2.0 (MODX 3) and 2.14.1 (MODX 2)

- The Fenom `{cache 'name' lifetime=N}…{/cache}` block memoizes fragment output in the MODX cache. The name must be a string literal, `lifetime` is in seconds, `0` means no expiry. Cache keys and name rules differ between lines. See [Parser](/en/components/pdotools/parser#the-cache-block). **3.2.0+ (MODX 3) and 2.14.1 (MODX 2).**
- Fenom is upgraded to 3.1.1; 3.x now requires **PHP 8.2+**. **3.2.0+ (MODX 3).**
- New snippets [pdoCalendar](/en/components/pdotools/snippets/pdocalendar), [pdoRelated](/en/components/pdotools/snippets/pdorelated), and [pdoSeo](/en/components/pdotools/snippets/pdoseo). **3.2.0+ (MODX 3) only.**
- pdoPage: the `&limitOnPage` parameter; BEM classes `pagination__item` and `pagination__link` added next to the legacy classes in default templates (legacy classes are deprecated and will be removed in the next major); ajax runs on vanilla `pdopage.js` without jQuery, with a `pdopage:load` CustomEvent, and sticky navigation via CSS `position: sticky`. **3.2.0+ (MODX 3).**
- Per-call `elementsPath`, `cachePath`, and `filterPath` values now win over system settings. Passed paths were ignored in 3.0–3.1. **3.2.0+ (MODX 3).**
- Fast `<!--pdotools_…-->` placeholders are restored: `&nestedChunkPrefix` works again. **3.2.0+ (MODX 3).**
- `{$pdoTools}` in Fenom templates is the pdoTools object (`CoreTools`) again, not the Fenom storage; `pdotools_fetch_class` is honored in `getCollection()` too. **3.2.0+ (MODX 3).**
- The package registers `pdotools_cache_path`, `pdotools_fenom_syntax`, `pdotools_file_chunk_extensions`, and `pdotools_remove_user_sensitive_data` on install (previously only the code read them). **3.2.0+ (MODX 3) and 2.14.1 (MODX 2).** The five `pdotools_*_class` settings in 3.x are also registered and validated.
- A Fenom compile error returns the raw template instead of an empty result; compile and runtime error log entries are one-liners (template, line, reason) with grouped detail below. **3.2.0+ (MODX 3).**
- Bundled Fenom 2.x in 2.14.1 carries the CVE-2021-46433 backport. No PHP floor or API changes. **2.14.1 (MODX 2).**
