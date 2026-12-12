# pdoPage

Snippet **pdoPage** paginates the output of other snippets.

![pdoPage - 1](/components/pdotools/screenshots/pdopage-1.jpg)

It differs from *getPage* in several ways:

- Two pagination modes: with page gaps and classic (controlled by **&pageLimit**).
- No more page links than **&pageLimit**. If there are fewer pages, all pages are shown.
- Set chunks for missing first/last/prev/next links.
- **&maxLimit** caps requested results.
- Redirect to the first page when there are no results or the **&page** value is invalid — only with **&strictMode** on (default on).
- Works with *pdoResources* by default.
- Ajax support.

![pdoPage - 2](/components/pdotools/screenshots/pdopage-2.jpg)

## Parameters

When calling *pdoPage*, pass the parameters of the snippet being paginated. The wrapped snippet receives all pdoPage call properties plus `page`, `limit`, `offset`, `totalVar`, `setTotal` and `request`. pdoPage accepts all [pdoTools](/en/components/pdotools/general-properties) parameters plus:

| Name               | Default                        | Description                                                                                                     |
|------------------------|-------------------------------------|--------------------------------------------------------------------------------------------------------------|
| **&plPrefix**          |                                     | Prefix for pagination placeholders                                                                       |
| **&limit**             | `10`                                | Maximum results per page. Must be greater than 0. |
| **&maxLimit**          | `100`                               | Maximum allowed limit. Overrides the limit from the URL.                   |
| **&offset**            | `0`                                 | Number of results to skip.                                                                               |
| **&page**              | `1`                                 | Current page number. Overridden by the URL.                         |
| **&pageVarKey**        | `page`                              | URL parameter name for the page number.                                                             |
| **&totalVar**          | `page.total`                        | Placeholder name for total result count.                                               |
| **&pageLimit**         | `5`                                 | Number of page links to show. Advanced mode applies when **&pageLimit** is at least 7 and the page count exceeds `pageLimit`.           |
| **&element**           | `pdoResources`                      | Name of the snippet to run.                                                                                    |
| **&pageNavVar**        | `page.nav`                          | Placeholder name for the pagination block.                                                                       |
| **&pageCountVar**      | `pageCount`                         | Placeholder name for total page count.                                                              |
| **&pageLinkScheme**    |                                     | Template for page URLs. Enables SEO-friendly pagination. See below.                          |
| **&tplPage**           | См. таблицу шаблонов ниже | Chunk for a regular page link.                                                                  |
| **&tplPageWrapper**    | См. таблицу шаблонов ниже | Chunk for the whole pagination block.                                        |
| **&tplPageActive**     | См. таблицу шаблонов ниже | Chunk for the current page link.                                                                  |
| **&tplPageFirst**      | См. таблицу шаблонов ниже | Chunk for the first page link.                                                                   |
| **&tplPageLast**       | См. таблицу шаблонов ниже | Chunk for the last page link.                                                                |
| **&tplPagePrev**       | См. таблицу шаблонов ниже | Chunk for the previous page link.                                                               |
| **&tplPageNext**       | См. таблицу шаблонов ниже | Chunk for the next page link.                                                                |
| **&tplPageSkip**       | См. таблицу шаблонов ниже | Chunk for skipped pages in advanced mode (**&pageLimit** >= 7).                |
| **&tplPageFirstEmpty** | См. таблицу шаблонов ниже | Chunk when no link to first page.                                                  |
| **&tplPageLastEmpty**  | См. таблицу шаблонов ниже | Chunk when no link to last page.                                               |
| **&tplPagePrevEmpty**  | См. таблицу шаблонов ниже | Chunk when no link to previous page.                                              |
| **&tplPageNextEmpty**  | См. таблицу шаблонов ниже | Chunk when no link to next page.                                               |
| **&cache**             | `0`                                 | Snippet result caching.                                                                     |
| **&cacheTime**         | `3600`                              | Cache lifetime in seconds.                                                                         |
| **&cacheAnonymous**    |                                     | Cache the result for anonymous visitors even when **&cache** is off.                                 |
| **&cache_user**        |                                     | Force the visitor ID for caching. By default, caching includes the visitor ID.      |
| **&toPlaceholder**     |                                     | If set, the snippet stores the final output in a placeholder with this name instead of outputting it. Pagination service data stays in its own placeholders.              |
| **&showLog**             | `0`                                 | In 3.x the log goes to placeholder `[[+pdoPageLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoPageLog">`). Requires an mgr session. [Details](../general-properties#showlog). |
| **ajax**               |                                     | Enable ajax support.                                                                            |
| **ajaxMode**           |                                     | Ajax pagination. 3 modes: "default", "button", "scroll".                              |
| **ajaxElemWrapper**    | `#pdopage`                          | jQuery wrapper selector with results and pagination.                                                |
| **ajaxElemRows**       | `#pdopage .rows`                    | jQuery results selector.                                                                     |
| **ajaxElemPagination** | `#pdopage .pagination`              | jQuery pagination selector.                                                                       |
| **ajaxElemLink**       | `#pdopage .pagination a`            | jQuery page link selector.                                                                          |
| **ajaxElemMore**       | `#pdopage .btn-more`                | jQuery load-more button selector when ajaxMode = button.                                           |
| **ajaxHistory**        |                                     | Save page number in URL when using ajax mode.                                                     |
| **frontend_js**        | `[[+assetsUrl]]js/pdopage.min.js`   | JS file URL for snippet.                                                              |
| **frontend_css**       | `[[+assetsUrl]]css/pdopage.min.css` | CSS file URL for snippet styling.                                                    |
| **setMeta**            | `1`                                 | Register the `canonical` meta tag and prev/next page link tags.                                       |
| **strictMode**         | `1`                                 | Strict mode. pdoPage redirects on load to non-existent pages.                          |

| Template                 | Default                                                                                                        |
|------------------------|---------------------------------------------------------------------------------------------------------------------|
| **&tplPage**           | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[+pageNo]]</a></li>`                                                              |
| **&tplPageWrapper**    | `@INLINE <ul class="pagination">[[+first]][[+prev]][[+pages]][[+next]][[+last]]</ul>` |
| **&tplPageActive**     | `@INLINE <li class="page-item active"><a class="page-link" href="[[+href]]">[[+pageNo]]</a></li>`                                               |
| **&tplPageFirst**      | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[%pdopage_first]]</a></li>`                                       |
| **&tplPageLast**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">[[%pdopage_last]]</a></li>`                                        |
| **&tplPagePrev**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">&laquo;</a></li>`                                                  |
| **&tplPageNext**       | `@INLINE <li class="page-item"><a class="page-link" href="[[+href]]">&raquo;</a></li>`                                                  |
| **&tplPageSkip**       | `@INLINE <li class="page-item disabled"><span class="page-link">...</span></li>`                                                                |
| **&tplPageFirstEmpty** | `@INLINE <li class="page-item disabled"><span class="page-link">[[%pdopage_first]]</span></li>`                                                  |
| **&tplPageLastEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link">[[%pdopage_last]]</span></li>`                                                   |
| **&tplPagePrevEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link">&laquo;</span></li>`                                                            |
| **&tplPageNextEmpty**  | `@INLINE <li class="page-item disabled"><span class="page-link" >&raquo;</span></li>`                                                            |
| **ajaxTplMore**        | `@INLINE <button class="btn btn-primary btn-more">[[%pdopage_more]]</button>`                                       |

When the config has no `ajaxTplMore` key, the class substitutes a `btn-default` button instead of `btn-primary`. Through the snippet the property value (`btn-primary`) is always present.

## Row placeholders {#row-placeholders}

::: tip Available in pdoTools 3.1.0+ (MODX 3)
Each pagination slot (`tplPage`, `tplPageActive`, `tplPageSkip`, …) gets these flags as `0` / `1`. Dedicated `tpl*` chunks still win when set.
:::

| Placeholder | Meaning |
| --- | --- |
| `isFirst` | Page number is 1 |
| `isLast` | Page number equals total pages |
| `isActive` | This is the current page (not a skip slot) |
| `isSkip` | Ellipsis / skip slot in advanced mode |

### Snippet properties in pagination templates

::: tip Available in pdoTools 3.1.0+ (MODX 3) and 2.14.0+ (MODX 2)
When rendering **&tplPageWrapper**, pdoPage merges the snippet call properties into the placeholders. You can read your own `&limit`, `&element`, custom keys, etc. inside this template. Individual page-link chunks (`&tplPage` etc.) only receive `page`, `pageNo`, `href` and row flags.
:::

## getPage compatible aliases

The snippet reads legacy getPage parameters as aliases of its own: `namespace`, `pageNavTpl` … `pageSkipTpl`, `pageNavScheme`, and `cache_expires`. getPage calls using these parameters keep working after renaming the snippet to `pdoPage`.

Extra Ajax parameters: `assetsUrl` — base URL for `&frontend_css` and `&frontend_js` (`[[+assetsUrl]]` substitution); `frontend_startup_js` and `frontend_init_js` — chunk names for custom startup and init code (empty means the built-in logic); `scrollTop` — scroll to top on page change (on by default); `disableModernPagination` — turn off modern pagination for long page lists.

## Support for Ajax

pdoPage can output JSON and stop processing when request matches three conditions:

- Snippet has param &ajax.
- Request via XMLHttpRequest (ajax).
- Request contains variable from &pageVarKey. Default `page`.

Set `` &ajax=`1` `` and send a GET request to the page:

```js
$.get('document.html?page=5', function (response) {
  console.log(response);
}, 'json');
```

```json
{
  "output": "<p>...</p>",
  "page": 5,
  "pagination": "...",
  "pages": 10,
  "total": 95
}
```

The response is JSON with results, pagination, and metadata: page number, total pages, total results. pdoPage wraps another snippet, so you can run many other snippets via ajax. Inside a connector the snippet terminates the script after the response (`exit` with JSON): the connector is built on exactly this termination. The snippet never checks the `MODX_CONNECTOR_INCLUDED` flag.

```mermaid
flowchart TD
  A[Page request with page] --> B{ajax, XMLHttpRequest and pageVarKey}
  B -->|no| C[Regular page render]
  B -->|yes| D[JSON response and script stop]
  D --> E[Rows and navigation block replaced]
  E --> F[default: link navigation]
  E --> G[button: button loads more items]
  E --> H[scroll: load on scroll]
```

## Built-in Ajax pagination

Since **1.10** pdoPage loads pages via ajax. Wrap the call in this markup:

::: code-group

```fenom
<div id="pdopage">
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'default',
    ]}
  </div>

  {$_modx->getPlaceholder('page.nav')}
</div>
```

```modx
<div id="pdopage">
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`default`
    ]]
  </div>

  [[!+page.nav]]
</div>
```

:::

By default, `[[+page.nav]]` contains a `<ul class="pagination">` block.

The identifiers of this markup are set by **ajaxElemWrapper**, **ajaxElemRows**, **ajaxElemPagination** and **ajaxElemLink**; defaults are in the parameter table.

The last two selectors assume the default **&tplPageWrapper** layout. JS comes from **&frontend_js**. ``&ajax=`1` `` is optional. A non-empty `&ajaxMode` enables ajax.

### Load more button

In button mode, the user scrolls down and loads more items. The pagination block moves. Place it at the top:

::: code-group

```fenom
<div id="pdopage">
  {$_modx->getPlaceholder('page.nav')}
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'button',
      'limit' => 5,
    ]}
  </div>
</div>
```

```modx
<div id="pdopage">
  [[!+page.nav]]
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`button`
      &limit=`5`
    ]]
  </div>
</div>
```

:::

Same selectors apply, plus:

The same selectors are used, plus **ajaxElemMore** (default `#pdopage .btn-more`). The button template is set by **ajaxTplMore**: it must include the selector from **&ajaxElemMore**.

A click loads &limit items into the results. If none remain, the button hides. The floating block shows the current page and works without ajax. It stays on the page only when **&ajaxHistory** is on; by default it is hidden in `button` and `scroll` modes. If you do not need it, set `display:none` in your CSS.

### Load on scroll

Like button mode, but without a button. Pages load automatically on scroll.

::: code-group

```fenom
<div id="pdopage">
  {$_modx->getPlaceholder('page.nav')}
  <div class="rows">
    {'!pdoPage' | snippet : [
      'parents' => 0,
      'ajaxMode' => 'scroll',
    ]}
  </div>
</div>
```

```modx
<div id="pdopage">
  [[!+page.nav]]
  <div class="rows">
    [[!pdoPage?
      &parents=`0`
      &ajaxMode=`scroll`
    ]]
  </div>
</div>
```

:::

### History API

With **&ajaxMode** on, pdoPage stores the page number in the URL via the History API. Reloading keeps the state. Back/Forward work. **&ajaxHistory** enables or disables this. By default:

| `&ajaxMode` mode | History API |
| --- | --- |
| `default` | used, page number is kept |
| `button` | not used |
| `scroll` | not used |

With **&ajaxHistory** off, the pagination block is hidden in `scroll` and `button` modes; in `default` mode the links keep working without history entries.

### Callbacks

Call functions before and after the ajax load:

```js
pdoPage.callbacks.before = function (config) {
  console.log('Config before load!', config);
};

pdoPage.callbacks.after = function (config, response) {
  console.log('Config after load!', config);
  console.log('Server response!', response);
}
```

Since 1.11.0-pl1 you can listen for **pdopage_load**:

```js
$(document).on('pdopage_load', function (e, config, response) {
  console.log(e, config, response);
});
```

Use config data to distinguish pdoPage calls on one page.

## Human-readable navigation

Since 2.2.2, **&pageLinkScheme** sets the page URL pattern with 2 placeholders:

- `[[+pageVarKey]]` - page var name. Default `page`.
- `[[+page]]` - page number

Example:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'parents' => 0,
  'pageLinkScheme' => '/[[+pageVarKey]]-[[+page]]',
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &parents=`0`
  &pageLinkScheme=`/[[+pageVarKey]]-[[+page]]`
]]

[[!+page.nav]]
```

:::

Links will look like:

```
/res/news/
/res/news/page-2
/res/news/page-3
```

Except for the first page, these URLs point to addresses like `/page-2` that may not exist without handling (whether a 404 is returned depends on site routing). Add a plugin to handle them:

```php
<?php
// OnPageNotFound only
if ($modx->event->name == 'OnPageNotFound') {
  // Request key from settings
  $req = $modx->getOption('request_param_alias');
  // Page var key
  $pageVarKey = 'page';
  // If request matches "pageVarKey-page" pattern
  if (preg_match("#.*?({$pageVarKey}-(\d+))#", $_REQUEST[$req], $matches)) {
    // Extract URI
    $uri = str_replace($matches[1], '', $matches[0]);

    // Find resource by URI
    $id = 0;
    // Try with trailing slash
    if (!$id = $modx->findResource($uri)) {
      // If not found, try without slash
      $id = $modx->findResource(rtrim($uri, '/'));
    }

    // If found
    if ($id) {
      // Add page number to globals for pdoPage
      $_GET[$pageVarKey] = $_REQUEST[$pageVarKey] = $matches[2];
      // Load page
      $modx->sendForward($id);
    }
    // If not found - let another plugin handle
  }
}
```

Plugin handles friendly URL pagination.

## Examples

By default, pdoPage calls pdoResources and outputs child resources:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>'
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
]]

[[!+page.nav]]
```

:::

Output all published, not deleted site documents:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
]]

[[!+page.nav]]
```

:::

Pagination with page gaps. Advanced mode applies only while the page count exceeds `pageLimit`; otherwise standard pagination applies.

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
]]

[[!+page.nav]]
```

:::

Cache for 30 minutes:

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
  'cache' => 1,
  'cacheTime' => 1800,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
  &cache=`1`
  &cacheTime=`1800`
]]

[[!+page.nav]]
```

:::

Maximum limit. Any user-set URL limit caps the page at 10 results.

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'tpl' => '@INLINE <p>{$idx} <a href="/{$uri}">{$pagetitle}</a></p>',
  'parents' => 0,
  'pageLimit' => 7,
  'cache' => 1,
  'cacheTime' => 1800,
  'maxLimit' => 10,
]}

{$_modx->getPlaceholder('page.nav')}
```

```modx
[[!pdoPage?
  &tpl=`@INLINE <p>[[+idx]] <a href="/[[+uri]]">[[+pagetitle]]</a></p>`
  &parents=`0`
  &pageLimit=`7`
  &cache=`1`
  &cacheTime=`1800`
  &maxLimit=`10`
]]

[[!+page.nav]]
```

:::
