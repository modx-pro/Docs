---
title: Integration
description: The OnFrontendManagerPanelItems event, the frontendManager.open JS method, a custom panel chunk and the cache clearing connector
---

# Integration

## Add a panel item: OnFrontendManagerPanelItems

The event fires while the panel menu is built. The core passes the array of items added so far, and a plugin returns its own.

```php
<?php
if ($modx->event->name !== 'OnFrontendManagerPanelItems') {
    return;
}

return [[
    'url' => $modx->getOption('site_url') . 'my-section',
    'icon' => 'user',
    'label' => 'my_custom_item',
    'action' => 'iframe',
]];
```

The `items` event parameter contains the current array of items.

Item keys:

| Key | Required | Default | Value |
| --- | --- | --- | --- |
| `url` | Yes | — | Page URL |
| `label` | Yes | — | Lexicon key or label text |
| `icon` | No | `edit` | Icon name: the `fm-icon-{icon}` CSS class |
| `action` | No | `iframe` | `iframe` opens the URL in the modal window, `cache` starts cache clearing |

An item without `url` or `label` is dropped.

## Open a manager section from page code

```html
<a href="/manager/?a=resource/update&id=111"
   onclick="event.preventDefault();frontendManager.open(this.href)">Edit</a>
```

`frontendManager.open(url)` opens the URL in the modal iframe. The `frame=1` parameter is added to URLs with or without a query string (`?frame=1` or `&frame=1`), before the hash.

## Custom panel chunk

The `frontendmanager_frontend_tpl` setting points to the panel chunk. Fenom renders the chunk regardless of `pdotools_fenom_default`. The chunk receives these variables:

| Variable | Contents |
| --- | --- |
| `items` | Array of menu items (`url`, `icon`, `label`, `action`) |
| `orders_url` | Orders link or an empty string. Kept for chunks written for earlier versions. |
| `can_clear_cache` | `true` when the user has the `empty_cache` permission |

The standard chunk loops over `items`:

```html
{foreach $items as $item}
    <a href="{$item.url|escape}" data-action="{$item.action}" aria-label="{$item.label | lexicon}">
        <span class="fm-icon-{$item.icon}"></span>
        <span class="fm-link-text">{$item.label | lexicon}</span>
    </a>
{/foreach}
```

If your chunk renders the orders link separately, wrap it in `{if $orders_url}`.

If the `frontendmanager_frontend_tpl` setting is missing, the `tpl.frontendmanager` chunk is used (the `DEFAULT_CHUNK` constant).

## JavaScript API

| Method | Purpose |
| --- | --- |
| `frontendManager.open(url)` | Opens the URL in the modal iframe (adds `frame=1` to a URL with or without a query string). |
| `frontendManager.close()` | Closes the window, removes `inert` from the background and restores focus. |
| `frontendManager.clearCache()` | Clears the cache through the connector and reloads the page. |

The other methods (`setCookie`, `getCookie`, `updatePanelHeight`, `initHoverReveal`) serve the panel itself and are not meant for external calls.

## PHP class methods

| Method | Purpose |
| --- | --- |
| `frontendManager::parseList($value)` | Parses a comma-separated list: trims values and drops empty items. |
| `frontendManager::normalizePosition($position)` | Returns `top` or `bottom`, other values become `top`. |
| `frontendManager::normalizeIndex($index)` | An integer greater than zero, otherwise `1040`. |
| `frontendManager::versionAssetUrl($url, $path)` | Appends `?v=filemtime` to the URL when the file exists. |

## Cache clearing connector

`assets/components/frontendmanager/connector.php` accepts POST `action=clearCache`.

Checks:

- the method is POST, otherwise `405`;
- the `X-Requested-With: XMLHttpRequest` header is present, otherwise `403`;
- a manager session and the `empty_cache` permission, otherwise `403`;
- the action is known, otherwise `400`.

On success the connector invokes `OnBeforeCacheUpdate`, clears the cache and invokes `OnSiteRefresh`, then returns `{success: true, message: ''}`.

## Iframe mode in the manager

Manager pages inside the panel open with the `&frame=1` parameter. The plugin uses it to load `manager.css` and `manager.js` from the `frontendmanager_manager_css` and `frontendmanager_manager_js` settings. These files hide unnecessary manager blocks and reload the top page after saving.
