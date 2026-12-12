# pdoParser

In 2.x this is the `pdoParser` class, in 3.x `ModxPro\PdoTools\Parsing\Parser` (there is no `pdoParser` alias); in both lines it replaces `modParser`.

## Placeholder processing

Its job is to parse simple MODX tags quickly, without creating objects for every tag as the original parser does. It handles simple tags without conditions (no `?`); output filters are handled by the fast path itself:

| Tag | What it substitutes |
| --- | --- |
| `[[%tag]]` | lexicon string |
| `[[~id]]` | link |
| `[[+tag]]` | placeholders |
| `[[++tag]]` | system placeholders |
| `[[*tag]]` | resource placeholders |
| `[[#tag]]` | FastField placeholders |

FastField tags [were proposed by Vitaly Kireev](http://habrahabr.ru/post/161843/) in the fastField addon. [With author consent](https://github.com/argnist/fastField/issues/5), pdoParser supports them.

It can:

- Output resource fields: `[[#15.pagetitle]]`, `[[#20.content]]`
- Output resource TVs: `[[#15.date]]`, `[[#20.some_tv]]`
- Output product fields (a miniShop2 example for MODX 2; the FastField mechanism is common to `modResource`): `[[#21.price]]`, `[[#22.article]]`
- Output resource/product arrays: `[[#12.properties.somefield]]`, `[[#15.size.1]]` (a nested index works only for an array-valued resource field)
- Output global arrays: `[[#POST.key]]`, `[[#SESSION.another_key]]`
- Dump arrays for debug: `[[#15.colors]]`, `[[#GET]]`, `[[#12.properties]]`

The number after # is the resource id to pull data from. Simple tags are processed without creating objects for every tag (FastField `[[#…]]` tags and tags with filters still create objects). If a placeholder is called with parameters, it is passed to native modParser.

## Fenom templating engine

**Since 2.0** pdoTools includes the [Fenom templating engine](https://github.com/fenom-template/fenom/tree/master/docs/ru#readme). Inside chunks, Fenom runs through `getChunk()` based on the Fenom usage setting, regardless of whether pdoParser is the system parser. On site pages Fenom is enabled by the `pdotools_fenom_default` setting but additionally requires `pdotools_fenom_parser` on.

### Features

- Compiles to native PHP code
- Works in chunks and pages
- Fenom and MODX tags coexist
- MODX parser skipped if no MODX placeholders in chunk
- Fenom skipped if no Fenom tags in chunk
- Supports @INLINE chunks
- No need to change snippets - works via `pdoTools::getChunk()` and `parseChunk()` automatically
- Compile errors logged

### Settings

![Settings](https://file.modx.pro/files/0/9/0/0902b411c53ef2417f09a03828820b69.png)

<!-- MEDIA: screenshot-admin | must | System settings screen of the pdotools namespace with pdotools_fenom_default, pdotools_fenom_parser, pdotools_fenom_php, pdotools_fenom_modx, pdotools_fenom_cache, pdotools_fenom_options; replace the external image with a local file, caption describes the visible keys | test stand manager on the current build: the list below names 3.1.1 keys the old screenshot does not have -->

- **pdotools_fenom_default** — enables Fenom syntax in all site chunks. Site pages additionally require **pdotools_fenom_parser**.
- **pdotools_fenom_parser** — enables Fenom on site pages (resource content, templates). Off by default.
- **pdotools_fenom_php** — allows arbitrary PHP in templates via `{$.php.function()}`. Dangerous; off by default.
- **pdotools_fenom_modx** — less dangerous but often needed: access to the modX object via `{$modx}`; `{$pdoTools}` is the pdoTools object in 2.x and the Fenom object itself in 3.x. If you don't trust managers, turn it off: modX allows wiping the site.
- **pdotools_fenom_cache** — caches the compiled template via the MODX cache (including for pages; the processing result on pages is not cached). Use on production for large or complex chunks.
- **pdotools_fenom_options** — JSON string with Fenom option array, for example `{"auto_escape":true,"force_include":true}`.
- **pdotools_fenom_save_on_errors** — save the chunk source code on a compilation error, for debugging in the MODX cache.
- **pdotools_cache_path** — file cache directory for pdoTools/Fenom. Default in 3.x is `{core_path}cache/pdotools`; in 2.x it is `{core_path}cache/default/pdotools`. Available in 3.1.0+ and 2.14.0+. The package does not create this setting: create it manually in the manager to change the directory.

**pdoTools 3.x only**, added in **3.1.1**: `pdotools_fenom_safe_input`, `pdotools_sanitize_request`, `pdotools_sanitize_skip_keys`, `pdotools_allow_subqueries`, `pdotools_denied_classes`. The full Fenom settings list for both lines is in [Parser](../parser#shablonizator-fenom).

::: tip Available in pdoTools 3.1.0+ (MODX 3)
Fenom compile and runtime errors name the chunk or resource, include a short source excerpt, and the cache key is unchanged: chunk name or id for named chunks, content hash for INLINE chunks and pages.
:::

### Fenom execution order

When pdoParser and **pdotools_fenom_parser** are enabled, the templating engine runs during MODX response handling (in 3.x from `modResource`; the exact 2.x file is not specified). By then cached chunks and snippets on the page are already processed (or loaded from cache) — at least as designed; verify on a live request. You can use Fenom to choose which snippet runs:

```fenom
{if $.get.test == 1}
  [[!pdoResources?parents=`0`]]
{else}
  [[!pdoMenu?parents=`0`]]
{/if}
```

Depending on `$_GET['test']`, either one snippet or the other runs. Without Fenom, MODX would process both calls and both results would end up in the output. So you can implement more complex logic even with `pdotools_fenom_php` and `pdotools_fenom_modx` off. **The processing result on pages is not cached** (the compiled template is — see `pdotools_fenom_cache` above).

Inside chunks, Fenom **always** runs first, so you can split content for MODX based on conditions.

### Fenom chunk caching

This Fenom feature is off by default: in tests on small simple chunks there was no benefit. You may have larger chunks, so you can enable **pdotools_fenom_cache**: the compiled template code is stored in the MODX cache under the key `pdotools/<binding>/<chunk name or id>` (content hash for INLINE chunks and pages), and the Fenom file cache goes to the **pdotools_cache_path** directory (`file` subdirectory).

Chunks from the DB are cached by their id; INLINE chunks by a hash of their content. DB chunks are cached until system cache is cleared; INLINE chunks get a new key when content changes, so you don't have to clear the whole cache.

Flow: on first run with empty cache, pdoTools gets the chunk, detects its type and passes it to Fenom. Fenom compiles and stores the result in pdoTools' in-memory cache via `setStore()` (RAM only, for the request — so the same chunk isn't compiled 10 times in one pdoResources call). If **pdotools_fenom_cache** is on, the compiled PHP is also written to disk; on the next request the MODX cache returns that code, Fenom builds a `Fenom\Render` from it and puts it in `setStore()`. Whether loading from disk or compiling again is faster depends on your chunks; use `&showLog=1` to see compile and cache times.

```mermaid
flowchart TD
  A[First run: empty cache] --> B[Get the chunk, detect its type]
  B --> C[Fenom compiles the template]
  C --> D[setStore: template in memory for the request]
  D --> E{pdotools_fenom_cache on?}
  E -->|yes| F[Compiled code on disk]
  E -->|no| G[Memory only]
  F --> H[Next run: MODX cache returns the code]
  H --> I[Template back in setStore, no compilation]
  G --> J[Next run: compiled again]
```

### Examples

Standard chunk `tpl.Tickets.comments.wrapper` from Tickets (not part of pdoTools):

```modx
<div class="comments">
  [[+modx.user.id:isloggedin:is=`1`:then=`
  <span class="comments-subscribe pull-right">
    <label for="comments-subscribe" class="checkbox">
      <input type="checkbox" name="" id="comments-subscribe" value="1" [[+subscribed:notempty=`checked`]] />
      [[%ticket_comment_notify]]
    </label>
  </span>
  `:else=``]]

  <h4 class="title">[[%comments]] (<span id="comment-total">[[+total]]</span>)</h4>

  <div id="comments-wrapper">
    <ol class="comment-list" id="comments">[[+comments]]</ol>
  </div>

  <div id="comments-tpanel">
    <div id="tpanel-refresh"></div>
    <div id="tpanel-new"></div>
  </div>
</div>
```

Same chunk rewritten for Fenom (requires `pdotools_fenom_modx` on):

```fenom
<div class="comments">
  {if $modx->user->isAuthenticated($modx->context->key)}
    <span class="comments-subscribe pull-right">
      <label for="comments-subscribe" class="checkbox">
        <input type="checkbox" name="" id="comments-subscribe" value="1" {$subscribed != '' ? 'checked' : ''} />
        {$modx->lexicon('ticket_comment_notify')}
      </label>
    </span>
  {/if}

  <h4 class="title">{$modx->lexicon('comments')} (<span id="comment-total">{$total}</span>)</h4>

  <div id="comments-wrapper">
    <ol class="comment-list" id="comments">{$comments}</ol>
  </div>

  <div id="comments-tpanel">
    <div id="tpanel-refresh"></div>
    <div id="tpanel-new"></div>
  </div>
</div>
```
