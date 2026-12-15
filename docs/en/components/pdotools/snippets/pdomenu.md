---
title: Snippet pdoMenu
description: 'Menu generation snippet. Replaces Wayfinder with more flexible parameters.'
---

# pdoMenu

Menu generation snippet. Replaces Wayfinder with more flexible parameters.

Builds a menu from several parents at once, together or as separate branches.

## Parameters

pdoMenu accepts the [general pdoTools parameters](/en/components/pdotools/general-properties) plus its own parameters:

| Name                | Default         | Description                                                                                                                                                                                                                                                                       |
|-------------------------|----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&parents**            | Current resource       | List of parent ids for search, comma-separated. If you set `` &parents=`0` `` - the search is not limited. If a parent ID starts with a minus, it and its children are excluded from the results.                                                                            |
| **&level**              | `0` (unlimited) | Depth of the menu.                                                                                                                                                                                                                                                    |
| **&resources**          |                      | List of resources to output in results, comma-separated. If resource id starts with minus, resource is excluded from selection.                                                                                                                                              |
| **&templates**          |                      | List of template ids to filter results, comma-separated. If template id starts with minus, resources with it are excluded from selection.                                                                                                                                          |
| **&where**              |                      | JSON-encoded array of extra conditions.                                                                                                                                                                                                               |
| **&displayStart**       | `0`                  | Include top-level menu nodes. Useful when specifying more than one «parents».                                                                                                                                                                                              |
| **&context**            | Current resource | Limit results by resource context. Without the parameter, the current resource context is used; set it explicitly for cross-context menus.                                                                                                                                                                                                                                     |
| **&showHidden**         | `0`                  | Show resources hidden in menu.                                                                                                                                                                                                                                            |
| **&showUnpublished**    | `0`                  | Show unpublished resources.                                                                                                                                                                                                                                           |
| **&previewUnpublished** | `0`                  | Enable preview of unpublished resources, if the user has permission.                                                                                                                                                                                          |
| **&hideSubMenus**       | `0`                  | Hide inactive menu branches.                                                                                                                                                                                                                                                |
| **&select**             |                      | Comma-separated list of fields to select, or a JSON array string, e.g. `` &select=`{"modResource":"id,pagetitle,content"}` ``                                                                                                                                 |
| **&sortby**             | `menuindex`          | Any resource field for sort, including TV, if it is listed in the parameter **&includeTVs**, e.g. `` &sortby=`{"tvname":"ASC","pagetitle":"DESC"}` ``. For random sort specify `` &sortby=`RAND()` `` |
| **&sortdir**            | `ASC`                | Sort direction. If **&sortby** and **&sortdir** are empty, sorting follows the order of resources in **&resources**.                                                                                                     |
| **&limit**              | `0`                  | Max number of results.                                                                                                                                                                                                                                    |
| **&offset**             | `0`                  | Number of results to skip. Must be used together with explicit **&limit**.                                                                                                                                                                                      |
| **&checkPermissions**   |                      | Specify which permissions to check for user when outputting resources, e.g. `` &checkPermissions=`list` ``.                                                                                                                                                           |
| **&countChildren**      | `0`                  | Count of published, not deleted descendants in placeholder `[[+children]]`. Counted for every resource at any depth in 3.x (to a depth of 1000 in 2.x); makes extra database queries, so disabled by default.                                                                                                      |
| **&toPlaceholder**      |                      | If not empty, snippet saves data to placeholder with this name instead of outputting.                                                                                                                                                                                 |
| **&plPrefix**           | `wf.`                | Prefix for output placeholders.                                                                                                                                                                                                                                        |
| **&showLog**            | `0`                  | In 3.x the log goes to placeholder `[[+pdoMenuLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoMenuLog">`). Requires an mgr session. [Details](/en/components/pdotools/general-properties#showlog). |
| **&fastMode**           | `0`                  | Fast chunk processing mode. All unprocessed tags (conditions, snippets, etc.) will be stripped.                                                                                                                                                                             |
| **&cache**              | `0`                  | Snippet result caching.                                                                                                                                                                                                                                       |
| **&cacheTime**          | `3600`               | Cache lifetime in seconds.                                                                                                                                                                                                                                           |
| **&cacheAnonymous**     |                      | Cache the result for anonymous visitors even when **&cache** is off.                                                                                                                                                                                                  |
| **&scheme**             | | Empty means the `link_tag_scheme` system setting (default `-1`). URL scheme passed to `modX::makeUrl()`. For possible values, see [the modX::makeUrl() documentation](https://docs.modx.com/current/en/extending-modx/modx-class/reference/modx.makeurl). Special type `uri` substitutes the resource uri value without calling the function.            |
| **&useWeblinkUrl**      | `1`                  | Generate URL considering resource class.                                                                                                                                                                                                                                   |
| **&rowIdPrefix**        |                      | Prefix for `id=""` in the chunk.                                                                                                                                                                                                                           |
| **&hereId**             |                      | Id of the current resource for the generated menu. Set only if the script detects it incorrectly, e.g. when outputting the menu from a chunk of another snippet. |
| **&titleOfLinks**     |                      | Resource field for link text (`[[+title]]`). Default `pagetitle`. |
| **&includeTVs**         |                      | List of TV parameters for selection, comma-separated. For example `` &includeTVs=`action,time` `` yields placeholders `[[+action]]` and `[[+time]]`.                                                                                                                                        |
| **&prepareTVs**         |                      | List of TV names that use media source files, that need full paths generated. If set `` &prepareTVs=`1` ``, all TVs listed in **&includeTVs** will be prepared.                                                                                 |
| **&processTVs**         |                      | List of TV names to process and output per Manager settings. If set `` &processTVs=`1` ``, all TVs listed in **&includeTVs** will be processed. Slows execution.                                                                |
| **&tvPrefix**           |                      | Prefix for TV placeholders.                                                                                                                                                                                                                                                     |

### Parameters templates

| Name                | Description                                                                                                                                                                                                                     |
|-------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **&tplOuter**           | Chunk for the whole menu block. Default: `@INLINE <ul[[+classes]]>[[+wrapper]]</ul>`                                                                                                                                 |
| **&tpl**                | Chunk for each menu item. If not set, resource fields will be printed to screen. Default: `@INLINE <li[[+classes]]><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>`        |
| **&tplHere**            | Chunk for the current menu item.                                                                                                                                                                                        |
| **&tplStart**           | Chunk for the root item when **&displayStart** is enabled. Default: `@INLINE <h2[[+classes]]>[[+menutitle]]</h2>[[+wrapper]]`                                                                       |
| **&tplParentRow**       | Chunk for a parent with children, that does not match `&tplCategoryFolder`. For example: `@INLINE <li class="submenu_wrap [[+classnames]]"><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>` |
| **&tplParentRowHere**   | Chunk for the current document when it has children.                                                                                                                                                               |
| **&tplParentRowActive** | Chunk for parents with children in the active menu branch.                                                                                                                                                                 |
| **&tplCategoryFolder**  | Special chunk for category. Category is a parent with children that has an empty template or the `category` substring in the `link_attributes` field. The misspelled alias `&tplCategoryFolders` also works but is deprecated (current versions log a warning).                                                             |
| **&tplInner**           | Chunk for the whole submenu block. If empty, uses **&tplOuter**. For example: `@INLINE <ul class="submenu [[+classnames]]">[[+wrapper]]</ul>`. Also receives `[[+children]]` (child count) since **3.1.0+ (MODX 3)** and **2.14.0+ (MODX 2)**. |
| **&tplInnerRow**        | Chunk for submenu item. For example: `@INLINE <li class="submenu_item [[+classnames]]"><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a>[[+wrapper]]</li>`                                                         |
| **&tplInnerHere**       | Chunk for active submenu item.                                                                                                                                                                                    |

### Wayfinder compatible aliases

The snippet reads legacy Wayfinder parameters as aliases of its own.

| Wayfinder alias | pdoMenu parameter |
| --- | --- |
| `startId` | **&parents** |
| `includeDocs` | **&resources** |
| `excludeDocs` | **&resources** |
| `contexts` | **&context** |
| `ph` | **&toPlaceholder** |
| `sortOrder` | **&sortdir** |
| `sortBy` | **&sortby** |
| `permissions` | **&checkPermissions** |
| `cacheResults` | **&cache** |
| `ignoreHidden` | **&showHidden** |
| `outerTpl` | **&tplOuter** |
| `rowTpl` | **&tpl** |
| `parentRowTpl` | **&tplParentRow** |
| `parentRowHereTpl` | **&tplParentRowHere** |
| `hereTpl` | **&tplHere** |
| `innerTpl` | **&tplInner** |
| `innerRowTpl` | **&tplInnerRow** |
| `innerHereTpl` | **&tplInnerHere** |
| `activeParentRowTpl` | **&tplParentRowActive** |
| `categoryFoldersTpl` | **&tplCategoryFolder** |
| `startItemTpl` | **&tplStart** |

Wayfinder calls using these parameters keep working after renaming the snippet to `pdoMenu`.

### CSS class parameters

These parameters set placeholder values `[[+classnames]]` and `[[+classes]]` for various menu elements. Placeholder `[[+classnames]]` outputs only the class name without **class=""** attribute, unlike `[[+classes]]`. An empty class value renders no `class=""` attribute.

| Name          | Description                                                                             |
|-------------------|--------------------------------------------------------------------------------------|
| **&firstClass**   | Class for first menu item. Default: **first**                               |
| **&lastClass**    | Class for last menu item. Default: **last**                                 |
| **&hereClass**    | Class for active menu item. Default: **active**                            |
| **&parentClass**  | Menu category class.                                                                |
| **&rowClass**     | Menu item class.                                                                   |
| **&outerClass**   | Menu block wrapper class.                                                            |
| **&innerClass**   | Submenu block wrapper class.                                                 |
| **&levelClass**   | Menu level class. For example, `level` gives `level1`, `level2`, etc. |
| **&selfClass**    | Current resource class in menu.                                                       |
| **&webLinkClass** | Web link resource class.                                                                |

## Row placeholders {#row-placeholders}

::: tip 3.1.0+ · MODX 3
Boolean flags as `0` / `1` in menu item chunks. Existing `tpl*` chunks still apply when set. Branch on these placeholders instead of or together with CSS classes.
:::

| Placeholder | Meaning |
| --- | --- |
| `isFirst` | First item in the current level (with `&offset` taken into account) |
| `isLast` | Last item in the current level |
| `isActive` | This row is the current resource (`hereId`) |
| `hasChildren` / `hasChilds` | Row has nested children (alias spelling for older templates) |
| `isHere` | Row lies on the path to the current resource |
| `isStart` | Top-level start node when **&displayStart** is on |
| `isCategory` | Parent with children and empty template or `category` in `link_attributes` |
| `isInner` | Nested level (`level > 1`) |

Example:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 1,
  'tpl' => '@INLINE <li {$classes} data-first="{$isFirst}" data-active="{$isActive}"><a href="{$link}">{$menutitle}</a></li>',
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`1`
  &tpl=`@INLINE <li [[+classes]] data-first="[[+isFirst]]" data-active="[[+isActive]]"><a href="[[+link]]">[[+menutitle]]</a></li>`
]]
```

:::

## Examples

Menu from the site root, one level:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 1
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`1`
]]
```

:::

Menu with excluded parents and a permission check:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => '-10,-15',
  'level' => 2,
  'checkPermissions' => 'load,list,view',
]}
```

```modx
[[pdoMenu?
  &parents=`-10,-15`
  &level=`2`
  &checkPermissions=`load,list,view`
]]
```

:::

Menu from two parents with root nodes:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => '10,15',
  'displayStart' => 1,
]}
```

```modx
[[pdoMenu?
  &parents=`10,15`
  &displayStart=`1`
]]
```

:::

Two menu levels with child counts:

::: code-group

```fenom
{'pdoMenu' | snippet : [
  'parents' => 0,
  'level' => 2,
  'tplInner' => '@INLINE {$wrapper}',
  'tplParentRow' => '@INLINE <li {$classes}><a href="{$link}" {$attributes}>{$menutitle}</a> ({$children})</li>{$wrapper}',
  'countChildren' => 1,
]}
```

```modx
[[pdoMenu?
  &parents=`0`
  &level=`2`
  &tplInner=`@INLINE [[+wrapper]]`
  &tplParentRow=`@INLINE <li [[+classes]]><a href="[[+link]]" [[+attributes]]>[[+menutitle]]</a> ([[+children]])</li>[[+wrapper]]`
  &countChildren=`1`
]]
```

:::
