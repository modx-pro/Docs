---
title: System settings
description: All 35 keys of the htmloptimizer namespace — HTML processing, images, cache and diagnostics
author: Ibochkarev
categories: utilities
repository: https://github.com/Ibochkarev/HTMLOptimizer
compatibility:
  - modx3
  - php82
---

# System settings

Namespace: **`htmloptimizer`**. Key in the DB: `htmloptimizer_<name>`. The package creates **35** settings in three areas: **Main**, **Images**, **Cache**.

Path in the manager: **System Settings** → namespace `htmloptimizer`.

The package ships no snippets or chunks: processing works through the plugin on `OnWebPagePrerender`.

## Main

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `htmloptimizer_enabled` | combo-boolean | `true` | Enable or disable HTML processing before the page is sent to the visitor. |
| `htmloptimizer_debug` | combo-boolean | `false` | Log processing errors to the MODX log. Recommended only during development. |
| `htmloptimizer_excluded_resources` | textfield | _(empty)_ | Comma-separated resource IDs that should not be processed. |
| `htmloptimizer_excluded_templates` | textfield | _(empty)_ | Comma-separated template IDs whose resources should not be processed. |
| `htmloptimizer_excluded_contexts` | textfield | _(empty)_ | Comma-separated context keys (e.g. `mgr`, `ru`) that should not be processed. |
| `htmloptimizer_dry_run` | combo-boolean | `false` | Analyze the HTML and collect diagnostics without changing the final HTML. |
| `htmloptimizer_diagnostics_enabled` | combo-boolean | `false` | Collect processing metrics. Detailed mode is off by default. |
| `htmloptimizer_resource_hints_enabled` | combo-boolean | `false` | Enable managed generation of `preconnect` / `dns-prefetch` / `preload` / `prefetch`. |
| `htmloptimizer_resource_hints` | textarea | _(empty)_ | JSON array of objects: `rel`, `href`, `as`, `type`, `crossorigin` and others. Allowed `rel`: `preconnect`, `dns-prefetch`, `preload`, `prefetch`, `modulepreload`. |
| `htmloptimizer_dynamic_enabled` | combo-boolean | `false` | Attach a `MutationObserver` to process dynamically added elements. The script uses a hardcoded base set of selectors (`.content img, .article-body img, .gallery img`) and `iframe`; the `lazyload_selector`/`lazyload_exclude` settings are not read. |
| `htmloptimizer_content_visibility_enabled` | combo-boolean | `false` | Generate CSS `content-visibility` for the specified sections. |
| `htmloptimizer_content_visibility_selector` | textfield | _(empty)_ | CSS selectors of sections for `content-visibility: auto`. |
| `htmloptimizer_content_visibility_intrinsic_size` | textfield | `0 500px` | Value of `contain-intrinsic-size` (e.g. `0 500px`). Specify a string like `0 500px`. |
| `htmloptimizer_speculation_rules_enabled` | combo-boolean | `false` | Enable the Speculation Rules API module (safe URLs only). |
| `htmloptimizer_speculation_rules` | textarea | _(empty)_ | JSON rules for `<script type="speculationrules">`. |

## Images

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `htmloptimizer_images_enabled` | combo-boolean | `true` | Enable processing of `img` tags: dimensions, lazy load and SVG placeholders. |
| `htmloptimizer_dimensions_enabled` | combo-boolean | `true` | Add `width` and `height` for local images with known dimensions. |
| `htmloptimizer_lazyload_enabled` | combo-boolean | `true` | Add `loading="lazy"` to images matching the include selector. |
| `htmloptimizer_lazyload_selector` | textfield | `.content img, .article-body img, .gallery img` | CSS selectors of `img` to add `loading="lazy"` to. An empty value disables lazy load. |
| `htmloptimizer_lazyload_exclude` | textfield | `.no-lazy, .hero img` | Comma-separated CSS selectors of images that must not be deferred (e.g. `.no-lazy`, `.hero img`). |
| `htmloptimizer_placeholder_enabled` | combo-boolean | `false` | Replace `src` with a lightweight SVG placeholder and load the original via `IntersectionObserver`. Excludes native lazy load for processed images. |
| `htmloptimizer_placeholder_color` | textfield | `#eeeeee` | Fill color of the SVG placeholder in `#rrggbb` or a CSS color name. |
| `htmloptimizer_priority_enabled` | combo-boolean | `false` | Enable control of image loading priorities. |
| `htmloptimizer_priority_selector` | textfield | _(empty)_ | CSS selectors of `img` to add `fetchpriority="high"` to. |
| `htmloptimizer_eager_selector` | textfield | _(empty)_ | CSS selectors of `img` to add `loading="eager"` to. |
| `htmloptimizer_low_priority_selector` | textfield | _(empty)_ | CSS selectors of `img` to add `fetchpriority="low"` to (only explicitly). |
| `htmloptimizer_iframe_enabled` | combo-boolean | `false` | Enable processing of `iframe`: native lazy load. Dimension checks are not performed. |
| `htmloptimizer_iframe_lazyload_enabled` | combo-boolean | `true` | Add `loading="lazy"` to suitable `iframe`. |
| `htmloptimizer_iframe_lazyload_selector` | textfield | `iframe` | CSS selectors of `iframe` for lazy load. |
| `htmloptimizer_iframe_lazyload_exclude` | textfield | _(empty)_ | CSS selectors of `iframe` that must not be deferred. |
| `htmloptimizer_media_enabled` | combo-boolean | `false` | Enable checks of `width`/`height` and `poster` for `video`. |
| `htmloptimizer_blur_placeholder_enabled` | combo-boolean | `false` | Generate a small blurred image placeholder (requires GD). Processed images get the `data-ho-blur="1"` attribute. |
| `htmloptimizer_blur_placeholder_size` | numberfield | `16` | Size (px) of the generated blurred placeholder. |

## Cache

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `htmloptimizer_cache_enabled` | combo-boolean | `true` | Cache metadata of local images through the native MODX cache. |
| `htmloptimizer_cache_ttl` | numberfield | `86400` | TTL of image metadata cache entries (seconds). The cache key also accounts for file size and modification time. Failed and unsupported images are also cached (negative result). |

## Notes on settings

- Native Lazy Load is applied only to images with `width` and `height` set; without dimensions `loading="lazy"` is not added.
- Image order on the page does not determine the "first viewport": `fetchpriority="high"` is never added automatically.
- Existing valid `width` and `height` are never overwritten; if only one dimension is present, the other is never guessed.
- `htmloptimizer_dry_run` analyzes the HTML and collects metrics but does not change the final HTML — convenient for checking before enabling.
- `htmloptimizer_diagnostics_enabled` enables collection of metrics into the MODX log (off by default).
- `htmloptimizer_placeholder_enabled` replaces `src` with an inline SVG and disables native lazy load for processed images, so the modes do not conflict.
- `htmloptimizer_resource_hints` expects a JSON array of objects with fields `rel`, `href`, `as`, `type`, `crossorigin`, `media`.
- `htmloptimizer_speculation_rules` expects JSON rules for `<script type="speculationrules">`; only safe URLs are enabled.
- `htmloptimizer_content_visibility_intrinsic_size`: specify a string like `0 500px`.

## Before and after

Examples of HTML and enabling handlers — see the [Overview](index#do-i-posle).

<!-- MEDIA: screenshot-admin | must | MODX system settings: htmloptimizer namespace, all keys | Test stand, MODX → System → System Settings, filter htmloptimizer -->