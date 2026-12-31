---
title: HtmlOptimizer
description: Automatic width/height, native lazy load and SVG placeholders for images in MODX 3 — fight CLS without editing templates
author: Ibochkarev
categories: utilities
repository: https://github.com/Ibochkarev/HTMLOptimizer
compatibility:
  - modx3
  - php82
items: [
  {
    text: 'Getting started',
    link: 'index',
    items: [
      { text: 'Overview', link: 'index' },
      { text: 'System settings', link: 'settings' },
    ],
  },
]
---

# HtmlOptimizer

**HtmlOptimizer** is a free plugin for [MODX 3](https://modx.com/). It processes the finished HTML on the `OnWebPagePrerender` event and automatically adds `width` and `height` to images, enables native `loading="lazy"` and can replace `src` with a lightweight inline SVG placeholder. No need to change templates, chunks or markup.

- Namespace: **`htmloptimizer`**. Setting keys: `htmloptimizer_<name>`.
- Plugin: **`HtmlOptimizer`**, event `OnWebPagePrerender`, priority `0`.
- No database: the package creates no tables.

## Quick links

| Need | Document |
| --- | --- |
| All 35 `htmloptimizer_*` keys | [System settings](settings) |
| Requirements, installation | below on this page |

## Features

- **Automatic `width` and `height`** — for local JPEG, PNG, GIF, WebP, BMP and AVIF (if supported by PHP) via `getimagesize()`. Reserves the exact aspect ratio and removes CLS.
- **Native Lazy Load** — `loading="lazy"` by CSS selectors. Applied only to images with `width` and `height` set; existing `loading` attributes are not overwritten.
- **Protect important images** — `.no-lazy`, `.hero img`, `img[data-no-optimize]`, `img[fetchpriority="high"]` and the user `lazyload_exclude` are excluded.
- **SVG placeholders** — inline SVG ~100 bytes with the same aspect ratio, the original `src` moves to `data-src`, loading via `IntersectionObserver`. Mutually exclusive with lazy load: an image gets either `loading="lazy"` or a placeholder. The `placeholder.js` file is injected only if at least one image was processed; on load failure of the original the placeholder stays and the element gets the `data-ho-placeholder-error` attribute.
- **Metadata cache** — native MODX cache; the key includes path, size and file `mtime`, so stale dimensions are never served.
- **Safe path resolution** — `base_url`, relative and absolute same-site URLs, query strings and URL-encoded names. `realpath()` check against the site root, protection against traversal and symlink escape.
- **CSS-selector control** — built-in handlers (images, iframe, media, resource hints, content visibility, speculation rules, dynamic content) are enabled and tuned with selectors.
- **Dry run and diagnostics** — analyze without changing HTML, collect metrics on demand.

## How it works

1. MODX fires `OnWebPagePrerender` after the resource output is rendered (including cached pages).
2. The thin plugin passes the output to the `HtmlOptimizer` service registered in the MODX container by `bootstrap.php`.
3. The service checks `enabled`, context, content type, excluded resources/templates/contexts and the presence of `<img>` in the HTML. Processing runs only if at least one image handler is enabled: `dimensions_enabled`, `lazyload_enabled` or `placeholder_enabled`. The other handlers (iframe, media, resource hints, content visibility, speculation rules, dynamic content) work only together with them.
4. `HtmlParser` (wrapper over `voku/simple_html_dom`) parses the HTML once and provides CSS-selector queries.
5. `ImageOptimizer` processes images using `ImageDimensions`, `CacheManager` and `PlaceholderGenerator`. `IframeHandler`, `MediaHandler`, `ResourceHintsHandler`, `ContentVisibilityHandler` and `SpeculationRulesHandler` run separately.
6. The modified HTML is written back to `$modx->resource->_output`. On any error the original HTML is returned unchanged.

## Requirements

| Requirement | Version |
| --- | --- |
| MODX Revolution | 3.0+ |
| PHP | 8.2+ |
| PHP extensions | `dom`, `libxml`, `simplexml`, `fileinfo` |
| Composer dependencies | `voku/simple_html_dom` ^5.1, `symfony/css-selector` ^7.4 (bundled, `composer.lock`) |
| Browser (placeholder mode) | `IntersectionObserver` support |

## Installation

### From Manager (recommended)

1. Download the transport package ZIP from the [Releases](https://github.com/Ibochkarev/HTMLOptimizer/releases) page (or build locally — see below).
2. In **Manager → Packages → Install Package**, upload `htmloptimizer-1.1.0-pl.transport.zip`.
3. After installation open **System Settings → HTML Optimizer** and enable the needed features.

### Verification after installation

1. Open any page of the site and view the source (Ctrl+U): local images in the content should have `width` and `height`.
2. Set `htmloptimizer_dry_run = true` and reload the page: the HTML should not change, and the MODX log should contain entries about the planned changes (if `htmloptimizer_diagnostics_enabled` is on).
3. Check that Manager and connector requests are not processed: the plugin exits early if `REQUEST_URI` points to `/manager/` or `/connectors/`, if `SCRIPT_FILENAME` contains `manager`/`connectors`, or if the content type is not HTML.

### Build from source

Place the checkout in `MODX_BASE_PATH/Extras/HTMLOptimizer/` (next to `core/`, `assets/`, `manager/`), then:

```bash
cd Extras/HTMLOptimizer
php _build/build.php
```

`php _build/build.php?download=1` builds the ZIP and downloads it. The build uses the standard ModExtra3 generator from `_build/build.php`; with `'install' => false` in `_build/config.inc.php` the package builds without auto-installing on the site.

Production Composer dependencies are shipped: `core/components/htmloptimizer/vendor/` is connected automatically by the ModExtra3 file resolver.

## Before and after {#do-i-posle}

### Dimensions and native lazy load

```html
<!-- Before -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Photo">
</div>

<!-- After -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Photo" width="1920" height="1280" loading="lazy">
</div>
```

### SVG placeholder

```html
<!-- Before -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Photo">
</div>

<!-- After -->
<div class="content">
    <img src="data:image/svg+xml,%3Csvg..." data-src="/assets/images/photo.jpg"
         data-ho-placeholder="1" width="1920" height="1280" alt="Photo">
</div>
```

<!-- MEDIA: screenshot-front | nice | Site page before and after processing: Lighthouse CLS before enabling (images without dimensions) and after (CLS ≈ 0) | Test stand, page with a large image without width/height: capture Lighthouse before and after enabling htmloptimizer_dimensions_enabled -->

## Compatibility and limits {#compatibility}

- Tested on MODX 3.2 and PHP 8.2+. Designed for Fenom templates, MiniShop3 and pThumb output; verify on your own theme before production rollout.
- The full HTML document is preserved (whitespace, comments, scripts, styles), but broken or fragmented markup is normalized by the parser into a valid DOM.
- External images, CDN, SVG sources and `data:` URIs are not downloaded or measured.
- Existing valid `width` and `height` are never overwritten; if only one dimension is present, the other is never guessed.
- For `srcset` and `<picture>` all candidates are checked for the same aspect ratio; on mismatch dimensions are not assigned.
- Image order on the page does not determine the "first viewport": `fetchpriority="high"` is never added automatically.
- Non-HTML responses are skipped: if the first bytes of the output start with `{`, `[`, `<?xml`, `<rss`, `<feed` or `<svg`, processing is not applied.
- In placeholder mode the package intentionally skips `<picture>`, `srcset`/`sizes`, images with unknown dimensions, an existing `loading` and custom `data-src` lazy-load attributes.
- Safe path resolution: `base_url`, relative and absolute same-site URLs, query strings and URL-encoded names. Relative paths are resolved by the resource `uri` or `REQUEST_URI`; `realpath()` check against the site root, protection against traversal and symlink escape. MIME is checked via Fileinfo and cross-checked with `getimagesize()`.
- Failed and unsupported images are also cached (negative result), so the checks are not repeated.
- Manager and connector requests are not processed by the plugin.

The full user guide: [core/components/htmloptimizer/docs/readme.txt](https://github.com/Ibochkarev/HTMLOptimizer/blob/main/core/components/htmloptimizer/docs/readme.txt).

<!-- MEDIA: screenshot-admin | nice | MODX log with dry run entries: planned width/height/loading changes with htmloptimizer_dry_run = true | Test stand, enable dry_run and diagnostics, reload the page, open the MODX error log -->

## Support

- Repository: [github.com/Ibochkarev/HTMLOptimizer](https://github.com/Ibochkarev/HTMLOptimizer)
- Releases: [Releases](https://github.com/Ibochkarev/HTMLOptimizer/releases)
- Author: [Ibochkarev](https://modstore.pro/authors/ibochkarev)
