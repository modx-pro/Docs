---
title: Events
description: Localizator3 events for saving localizations, finding a language, and building tabs
---

# Events

## Resource localizations

| Event | When | Parameters |
| --- | --- | --- |
| `OnBeforeSaveLocalization` | Before create and update | `mode`, `id`, `data`, `localizatorContent` (object), `object` |
| `OnSaveLocalization` | After create and update | `mode` (`new` / `upd`), `id`, `localizatorContent` (object), `object`.<br>No `data` or `objectType` keys. |
| `OnBeforeRemoveLocalization` | Before remove | `id`, `localizatorContent`, `object` |
| `OnRemoveLocalization` | After remove | `id`, `localizatorContent`, `object` |
| `OnLocalizatorContentDuplicate` | After a localization is duplicated | `mode` (`duplicate`), `id`, `resource_id`, `source_key`, `key`.<br>Not registered in `_build/elements/events.php`. |

## Languages

| Event | When | Parameters |
| --- | --- | --- |
| `OnBeforeSaveLocalizatorLanguage` | Before create and update | `mode`, `id`, `data`, `localizatorLanguage` (object), `object` |
| `OnSaveLocalizatorLanguage` | After create and update | `mode` (`new` / `upd`), `id`, `localizatorLanguage` (object), `object`.<br>No `data` or `objectType` keys. |

## Language and resource resolution

| Event | When | Parameters |
| --- | --- | --- |
| `OnBeforeFindLocalization` | Before language lookup by host and URL | `language`, `http_host`, `request`.<br>A non-empty string from the plugin aborts the lookup.<br>`return false` does not stop it.<br>Nothing is printed to the page. |
| `OnFindLocalization` | After a lookup attempt, including when no language was found | `language`, `http_host`, `request`.<br>Not fired when `OnBeforeFindLocalization` aborted or on auto-detect 302 redirect. |
| `OnToggleLocalizatorLanguage` | After the current language is applied | `language`, `language_key`, `http_host`, `request`.<br>On a full page and via the connector (Referer) it fires for every found language.<br>Skip when key and `cultureKey` are unchanged only for a repeated set via the `language` parameter or cookie. |
| `OnFindLocalizatorResource` | When resolving a resource | `resource` (starts `false`), `request`.<br>If the plugin set `resource`, the built-in `findResource()` is not called. |
| `OnHasLocalizatorError404` | Before a 404 when localization is missing | `resource`, `language_key`.<br>Only when `localizator3_404_if_no_localization` is on, the language key is non-empty, and fields are not taken from the base-language resource. |

::: warning
Return `false` from an `OnHasLocalizatorError404` handler to skip the error page. The core may still log that the plugin failed.
:::

```mermaid
flowchart TD
  A[OnBeforeFindLocalization] --> B[findLocalization]
  B --> C[applyLanguage]
  C --> D[OnToggleLocalizatorLanguage]
  B --> E[OnFindLocalization]
  F[findResource] --> G[OnFindLocalizatorResource]
```

## Integrations

| Event | When | Behavior |
| --- | --- | --- |
| `OnSaveLocalization` | After a localization is saved | If mSearch (`\MSearch\MSearch`) is installed and the resource is published, not deleted, and searchable, the plugin reindexes the resource via `$msearch->index()`. Indexing errors are logged and do not abort the save. |
| `OnMFilterInit` | mFilter initialization | Registers the `localizator` filter type and the number type with `"localizator": true`, replaces the URL builder and slug manager, and loads the lexicon topic from `localizator3_mfilter_lexicon`. The handler returns when mFilter is not installed. |
| `mseOnBeforeIndex` | Before indexing in mSearch | Adds localized fields to the index. |
| `mseOnGetWorkFields` | Collecting fields for indexing | Adds localized fields to the `mse_index_fields` list. |

## Localization form

| Event | When | Parameters |
| --- | --- | --- |
| `OnBuildLocalizationTabs` | Building form tabs | Depends on the calling processor |

### Active path: `mgr/content/getformconfig`

- `localizatorContent` — always `null`.
- `tabs` — by reference.
- `resource`, `user`.
- `customization` — by reference, keys `user_id`, `resource_id`, `context_key`, `class_key`.

You can add fields via `tabs` and `customization` if the change lands in `$modx->event->returnedValues` and the plugin output is empty.

### Legacy processor: `mgr/fields`

- `localizatorContent` — by reference.
- `tabs`, `customization` — not by reference.
- `customization` — only `user_id`, `resource_id`.

After the event, the form reads only `tabs` via `$modx->event->returnedValues['tabs']` when plugin output is empty. `customization` is not applied to the form.

A plugin can add a tab with a custom field:

```php
<?php
if ($modx->event->name !== 'OnBuildLocalizationTabs') {
    return;
}

$tabs = $modx->event->params['tabs'] ?? [];
$tabs['mine'] = [
    'id' => 'mine',
    'caption' => 'My fields',
    'fields' => ['myfield'],
];
$modx->event->returnedValues['tabs'] = $tabs;
```

The plugin must print nothing: the form uses `$modx->event->returnedValues['tabs']` only when its output is empty.
