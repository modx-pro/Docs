---
title: Quick start
description: 'Install Localizator3, languages, pdoTools, and first front-end output'
---

# Quick start

## Requirements

| Requirement | Description |
| --- | --- |
| MODX Revolution | 3.0+ |
| PHP | 8.2+ |
| VueTools | 1.1.2-pl+ |
| pdoTools | 2.11.3-pl or newer |
| Friendly URLs | enabled |

## Step 1: Install

1. Connect the [modstore.pro](https://modstore.pro/info/connection) provider.
2. Install **VueTools**, then **Localizator3**.
3. **Manage → Clear Cache**.

## Step 2: Default language

In system settings, set `localizator3_default_language` to one of your language keys, for example `en`. An empty value falls back to the first active language by rank. Without the setting and without an active language, manager auto-translation and the `translate_resources.php` CLI stop with an error.

## Step 3: Languages and localizations

1. Open the **Localizator3** menu (Localization page) and create languages:
   - Key localization (`ru`, `en`)
   - Name
   - HTTP HOST
   - Language key
   - Active
2. On the TV form, enable «TV is available in localizations» for the fields you need.
3. On a resource, open the **Localization** tab, pick a language, and save the localization. The **Automatic translation** button is enabled for an already saved record. Then fill fields or run auto-translation.

The **Localization** tab offers: a compact **translation overview** (active state and the share of filled fields), **duplicate** a localization from another language, and **batch translation** of several languages. Switching language with unsaved changes opens a dialog: save and switch, discard and switch, or stay. A page-unload warning also appears with unsaved changes.

The **Dictionary** tab on the **Localizator3** page lists `localizator3:site` lexicon keys with search, a `cultureKey` filter, and pagination. Listing, create, and edit go through `Workspace/Lexicon/*` processors; auto-translation goes through `mgr/lexicon/translate`. Requires the `lexicons` permission.

URLs like `site.example/en/`: [System settings](settings#localizations-like-siteexampleen).

## Step 4: Front-end output

The `content` field goes to `localizator3_content`. In Fenom: `{$_modx->resource.localizator3_content}`. Resource fields are replaced with localized values.

Output resource lists with **getLocalizedResources**: it localizes resource fields on its own.

The resolver sets `pdotools_fetch_class` = `ModxPro\PdoTools\FetchLocalizator`. The class is loaded via `bootstrap.php` / Composer PSR-4 and the plugin on `OnMODXInit`.

`FetchLocalizator` is for direct `pdoResources` and `pdoMenu` calls. It gives the same fields, localized TVs, and the language prefix in links.

```mermaid
flowchart TD
  A[getLocalizedResources] --> B[getListingQuery]
  B --> C[pdoResources or pdoMenu or msProducts]
  D[pdotools_fetch_class] --> E[FetchLocalizator]
  E --> C
```

::: code-group

```fenom
{'!getLocalizedResources' | snippet : [
  'snippet' => 'pdoMenu',
  'parents' => 0,
  'level' => 1,
]}
```

```modx
[[!getLocalizedResources?
  &snippet=`pdoMenu`
  &parents=`0`
  &level=`1`
]]
```

:::

Language switcher: [Language switching](switch-languages).

## Next steps

- [System settings](settings): translators, 404, CLI
- [getLocalizedResources snippet](snippet-localizator): pdoMenu, products, mSearch, Fenom
- [hreflang attribute](hreflang-attribute) and [sitemap](sitemap-formation)
