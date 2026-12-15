---
title: Jevix
description: HTML filtering and typography by tag whitelist — XSS protection, autolink, YouTube embeds
categories: utilities
logo: https://modstore.pro/assets/extras/jevix/logo-md.png
author: bezumkin
modstore: https://modstore.pro/packages/users/jevix
repository: https://github.com/modx-pro/modx-jevix
compatibility:
  - modx2
  - modx3
---

# Jevix

Jevix brings HTML down to a whitelist of allowed tags and attributes. You use it for comments, forms, and fields without an editor: the snippet cuts `script`, event handlers, and `javascript:` links, applies typography, replaces newlines with `<br>`, turns bare URLs into links, and converts YouTube links inside `<video>` into iframes.

The filtering core is the [modx-pro/jevix](https://github.com/modx-pro/jevix) library. It ships inside the package, so there is nothing extra to install.

## Requirements

- MODX Revolution 2.8+ or 3.2+ (tested on 2.8.8 and 3.2.4)
- PHP 7.4+; on MODX 3 the MODX 3 requirements apply (PHP 8.1+, 8.2+ recommended)
- the `mbstring` extension

One and the same transport package installs on both MODX lines. The release package is built on MODX 2; a package built locally on MODX 3 does not carry over to MODX 2.

## Installation

Install the extra from [modstore.pro](https://modstore.pro/packages/users/jevix), or upload the `.transport.zip` from [GitHub releases](https://github.com/modx-pro/modx-jevix/releases) through the package installer in the MODX manager.

## Usage

::: code-group

```modx
[[Jevix? &input=`[[*content]]` &preset=`comments`]]
```

```fenom
{'!Jevix' | snippet : [
  'input' => $_modx->resource.content,
  'preset' => 'comments',
]}
```

:::

As an output filter for a placeholder (MODX syntax only):

```modx
[[+content:jevix]]
[[+content:jevix=`{"preset":"comments"}`]]
```

In Fenom, call the snippet directly as shown above and pass the value via the `input` parameter.

Example result (input and output):

```html
<!-- Before -->
<p onclick="alert(1)">Привет! <script>alert(1)</script> Ссылка: https://modx.pro</p>

<!-- After -->
<p>Привет! Ссылка: <a href="https://modx.pro" rel="noopener noreferrer">modx.pro</a></p>
```

## Snippet parameters

| Name | Default | Description |
| --- | --- | --- |
| **&input** | `''` | Text to filter. When called as an output filter, the placeholder value arrives here. |
| **&preset** | `''` | Configuration preset: `comments`, `strict`, or `article`. Empty uses the `jevix_preset` system setting. |
| **&escapeTags** | `false` | Escape `[`, `]`, `` ` ``, `{`, `}` in the output so MODX and Fenom tags are not executed. |
| **&debug** | `false` | Turn on `display_errors` and full `error_reporting` while processing. Development only. |
| **&logErrors** | `false` | Write parser errors to the MODX system log. |

All other parameters with the `cfg` prefix pass straight through to the filtering core. The full list with default values lives in the snippet properties in the MODX manager and in the [properties.jevix.php](https://github.com/modx-pro/modx-jevix/blob/modx2/_build/properties/properties.jevix.php) file in the sources. Values that are JSON must be valid JSON: a broken value is logged to the system log and skipped, the remaining parameters keep working.

Parameters passed via output filter `options` (JSON) intentionally override snippet properties: that is trusted configuration written by the template author. Invalid JSON in `options` is logged to the system log and ignored: the snippet works with the element properties. If the component class fails to load, the snippet returns the "Could not load Jevix class!" message and logs the error.

## Presets

| Preset | What it allows |
| --- | --- |
| **comments** | Comment text and formatting: `p`, `a`, `br`, `blockquote`, `code`, `pre`, lists. No tables, headings, images, or video embeds. |
| **strict** | Basic formatting only: `p`, `br`, `b`, `i`, `em`, `strong`, `u`, and links with `href` only. |
| **article** | The package defaults as shipped (same as no preset). |

Explicitly set properties always win over a preset. A preset only governs values you left at the package default.

## JevixFilter plugin

The plugin filters resource fields and TVs on save — the `OnBeforeDocFormSave` and `OnDocFormSave` events fired by the MODX save processors. A bare `$resource->save()` call does not fire them: filtering applies to saves through the manager or API processors, not to direct model saves in code.

| Property | Default | Description |
| --- | --- | --- |
| **fields** | `content` | Comma-separated resource fields and TVs to filter. |
| **preset** | `''` | Filtering preset. Empty uses the `jevix_preset` system setting, and `article` when the setting is also empty. |

TVs are filtered by their stored value, not the rendered output. The plugin does not loop on the follow-up save: filtering is idempotent, already-clean values do not change. Generated YouTube embeds survive later saves of the same resource.

## System settings

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `jevix_preset` | `textfield` | `''` | Default preset (`comments`, `strict`, or `article`) for calls without an explicit `preset`. Empty means no preset for the snippet; the plugin falls back to `article`. |

## Sources

- Snippet and plugin calls: [modx-pro/modx-jevix](https://github.com/modx-pro/modx-jevix)
- Filtering core: [modx-pro/jevix](https://github.com/modx-pro/jevix)
- Change history: [CHANGELOG.md](https://github.com/modx-pro/modx-jevix/blob/modx2/CHANGELOG.md) at the root of the extras repository
