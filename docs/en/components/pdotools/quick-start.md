---
title: Quick start
description: 'Choosing a pdoTools line, installing the package, verifying the parser, and your first pdoResources call.'
---

# Quick start

A four-step route: pick the line for your MODX version, install the package, verify the parser, and make your first call.

## 1. Choose your line

| MODX | Package | Requirements |
|---|---|---|
| MODX Revolution 3 | pdoTools 3.2.0-pl ([modx-pro/pdoTools3](https://github.com/modx-pro/pdoTools3)) | PHP 8.2+ (8.1+ before 3.2.0) |
| MODX Revolution 2 | pdoTools 2.14.1-pl ([modx-pro/pdoTools](https://github.com/modx-pro/pdoTools)) | MODX 2 |

For a detailed comparison see [MODX 2 and MODX 3: differences](/en/components/pdotools/differences).

## 2. Install the package

Open the MODX package manager and install pdoTools from [modstore.pro](https://modstore.pro/packages/utilities/pdotools) or [extras.modx.com](https://extras.modx.com/package/pdotools). Take the 3.x package for MODX 3 and the 2.x package for MODX 2: the installer will not swap one line for the other.

## 3. Verify the parser

- **MODX 2**: the `parser_class` and `parser_class_path` settings are set automatically on install.
- **MODX 3**: the build ships no dedicated parser resolver. Verify that the `modParser.class` system setting holds `\ModxPro\PdoTools\Parsing\Parser`.

Fenom in chunks is on by default (`pdotools_fenom_default`). For Fenom in document content and page templates, additionally enable `pdotools_fenom_parser`. See [Parser](/en/components/pdotools/parser) for details.

## 4. Make your first call

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &limit=`5`
  &tpl=`@INLINE <li><a href="/[[+uri]]">[[+pagetitle]]</a></li>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'limit' => 5,
  'tpl' => '@INLINE <li><a href="/{$uri}">{$pagetitle}</a></li>',
]}
```

:::

The snippet lists the first five root resources. Next, tune the selection with [General properties](/en/components/pdotools/general-properties) and the output with chunks or Fenom from [Parser](/en/components/pdotools/parser).

## Next steps

- Snippets pdoMenu, pdoPage, pdoCrumbs, and the rest — in the sidebar.
- [File elements](/en/components/pdotools/file-elements) — chunks and snippets from files (`@FILE`).
- [Classes](/en/components/pdotools/classes/) — pdoTools and pdoFetch from your own snippets.
