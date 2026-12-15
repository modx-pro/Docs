---
title: The pdoTools parser
description: 'The pdoTools parser intercepts tag processing on the page: chunks, whole pages, and the Fenom template engine.'
outline: [2, 3]
---

# Parser pdoTools

Parser pdoTools is a separate class. You set it in MODX system settings, and it intercepts page tag processing.

The setting differs per component line:

- **pdoTools 2.x (MODX 2)**: the parser is enabled by the `parser_class` (parser class name) and `parser_class_path` (path to the parser class) system settings. Since version 2.1.1-pl they are set automatically on install. To disable the parser, remove these settings or set `parser_class` to `modParser`.
- **pdoTools 3.x (MODX 3)**: the parser is assigned to the `modParser.class` system setting with the value `\ModxPro\PdoTools\Parsing\Parser`. The 3.x build ships no separate parser resolver, so check the setting value after install.

In a stock MODX its own parser works; after installing pdoTools its parser is active until the setting is overridden (see per line above).

## How it works

pdoParser is used in two cases:

- when rendering a chunk by a snippet. pdoTools' own processing always happens in all snippets that use pdoTools, regardless of system settings; the remainder is handled by the parser from the settings.
- when rendering a page. Only if the parser is enabled in system settings.

## Chunk processing

pdoTools has 2 methods for this, similar to the ones in modX:

- `getChunk`: full chunk processing, may use the native MODX parser
- `parseChunk`: only replaces placeholders with values, modParser is not called

Both methods load chunks through the protected `_loadElement` method. It can load a chunk from the database and also turn an arbitrary string into a chunk.

```mermaid
flowchart TD
  load[Chunk loading] --> fenom["Fenom inside the chunk, if enabled"]
  fenom --> simple[pdoParser: simple placeholders and tags]
  simple --> remain{Any MODX tags left?}
  remain -->|no| output[Output]
  remain -->|yes| modparser[modParser]
  modparser --> output
```

### Chunk variants

Both pdoTools methods support these chunk name types:

> @INLINE or @CODE

You can specify the chunk body directly on the page. For example:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle]]</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@INLINE <p>[[+id]] - [[+pagetitle]]</p>',
]}
```

:::

This has a nuance: the parser processes all placeholders inside the chunk **before** the snippet call.

If you call a snippet like this:

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle]]</p>`
]]
```

and the system memory already has `[[+id]]` or `[[+pagetitle]]` set, the snippet receives an already processed chunk. You get identical lines on the page:

```
15 - test
15 - test
15 - test
```

::: v-pre
These are values set by another snippet earlier. That is why the example uses `{{+}}` instead of `[[+]]`. The system parser leaves them alone, and pdoTools replaces them with normal `[[+]]` during processing.
:::

You can use curly braces as placeholder wrappers in all pdoTools chunks. On load, pdoTools converts them to `[[+]]`.

For the same reason, snippet and filter calls do not work in INLINE chunks. **This will not work**:

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>[[+id]] - [[+pagetitle:default=`page title`]]</p>`
]]
```

But this works fine

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>{{+id}} - {{+pagetitle:default=`page title`}}</p>`
]]
```

Keep this in mind when using INLINE chunks.

> @FILE

MODX does not store regular chunks in files and requires database access. This is inconvenient for version control and slower.

Since version 2.2 MODX [offers static elements for this](https://docs.modx.com/current/en/building-sites/elements/static-elements), but in some cases direct file work is more convenient.

pdoTools enables this with @FILE:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@FILE resources/mychunk.tpl`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@FILE resources/mychunk.tpl',
]}
```

:::

For security, you can use only `html` and `tpl` files, and only from a predefined directory set in `pdotools_elements_path`.

You can specify a custom directory with the `&elementsPath` parameter. In **3.2.0+ (MODX 3)** a non-empty value wins over the `pdotools_elements_path` system setting (passed values were ignored in 3.0–3.1). In **2.x (MODX 2)** the parameter is deprecated and the `tplPath` alias works next to it with priority:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@FILE resources/mychunk.tpl`
  &elementsPath=`/core/elements`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@FILE resources/mychunk.tpl',
  'elementsPath' => '/core/elements',
]}
```

:::

File will be loaded from `/core/elements/resources/mychunk.tpl` from site root. The full file-elements reference is in [File elements](/en/components/pdotools/file-elements).

> @TEMPLATE

This chunk type allows using system templates (i.e. modTemplate objects) for output display.

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE Base Template`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE Base Template',
]}
```

:::

If empty template and selected records have field `template` with id or template name, record will be wrapped in this template:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE',
]}
```

:::

This is analogous to snippet [renderResources](https://docs.modx.com/current/en/extras/renderresources/index).

When outputting template you can specify param set (as with snippets):

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@TEMPLATE Base Template@MyPropertySet`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@TEMPLATE Base Template@MyPropertySet',
]}
```

:::

Then values from this set will be inserted into template.

#### Regular chunks

Default mode loads chunk from DB:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`MyChunk`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => 'MyChunk',
]}
```

:::

Param sets are also supported:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`MyChunk@MyPropertySet`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => 'MyChunk@MyPropertySet',
]}
```

:::

These chunk loading methods work in **all pdoTools snippets** and others that use `getChunk` and `parseChunk`.

### Method getChunk

Method signature:

```php
getChunk($name = '', array $properties = [], $fastMode = false)
```

Method loads chunk (following @BINDING if any) and processes it, replacing placeholders with values ($properties).

Third param `fastMode` strips unprocessed placeholders to avoid stray tags on page. Otherwise parser recursively parses (up to 10 iterations by default), slowing execution. Recursive parser is MODX default; leftover tags are common. So `fastMode` off by default. pdoTools parser will not call system parser if it can parse all placeholders. If chunk has filter/snippet calls, processing passes to modParser.

### Method parseChunk

Method signature:

```php
parseChunk($name = '', array $properties = [], $prefix = '[[+', $suffix = ']]')
```

It also creates chunk from given name, parsing @BINDING if any, then replaces placeholders with values, without extra processing.

The method does not call `modParser`: it only loads the chunk and substitutes placeholder values.

## Page processing

If pdoParser is enabled, it is called for whole page output to user.

Simple tags without conditions (`?`) are handled by pdoParser's fast path itself, including output filters via `Tag`; tags with parameters go to the parser from the settings.

Besides speed, you get extra options for outputting data from different resources.

### Tags fastField

In late 2012 [a small plugin](http://habrahabr.ru/post/161843/) added new tags to MODX parser, which grew into [fastField component](http://modx.com/extras/package/fastfield).

It adds extra placeholder handling like `[[#15.pagetitle]]`. [With author permission](https://github.com/argnist/fastField/issues/5), this is included in pdoParser and extended.

All fastField tags start with `#` and then contain either **resource id** or **global array name**.

Output resource fields:

```modx
[[#15.pagetitle]]
[[#20.content]]
```

Resource TVs:

```modx
[[#15.date]]
[[#20.some_tv]]
```

Product fields (a miniShop2 example for MODX 2; the FastField mechanism is common to `modResource`):

```modx
[[#21.price]]
[[#22.article]]
```

Resource and product arrays:

```modx
[[#12.properties.somefield]]
[[#15.size.1]]
```

A nested index (`[[#15.size.1]]`) works only for an array-valued resource field.

Superglobal arrays:

```modx
[[#POST.key]]
[[#SESSION.another_key]]
[[#GET.key3]]
[[#REQUEST.key]]
[[#SERVER.key]]
[[#FILES.key]]
[[#COOKIE.some_key]]
```

A FastField string result passes through `strip_tags`: HTML in values is not output. Values `0` and the empty string are not lost: `0` renders as "0", while an empty string and `false` render empty.

You can specify any fields in arrays:

```modx
[[#15.properties.key1.key2]]
```

If you don't know array contents - specify it and it will be printed in full:

```modx
[[#GET]]
[[#15.colors]]
[[#12.properties]]
```

fastField tags can be combined with MODX tags:

```modx
[[#[[++site_start]].pagetitle]]

[[#[[++site_start]]]]
```

### Fenom templating engine {#shablonizator-fenom}

Fenom support [added in pdoTools 2.0](https://modx.pro/components/5598-pdotools-2-0-0-beta-c-templating-fenom/), since then it required PHP 5.3+ (historically; see the package for current requirements).

If you rewrite your chunk so it has no MODX tags, modParser will not run at all. Of course, simultaneous use of old and new tags in one chunk **is allowed**.

Templating engine is controlled by these system settings:

| Setting | What it enables | Default | Line |
|---|---|---|---|
| `pdotools_fenom_default` | Processing pdoTools chunks through Fenom | On | both |
| `pdotools_fenom_parser` | Processing site pages (content and templates) through Fenom | Off | both |
| `pdotools_fenom_php` | Executing PHP functions in templates (`{$.php.function()}`) — dangerous | Off | both |
| `pdotools_fenom_modx` | `{$modx}` and `{$pdoTools}` variables in templates — dangerous | Off | both |
| `pdotools_fenom_options` | JSON string of Fenom options | Empty | both |
| `pdotools_fenom_cache` | Caching the compiled template (including for pages; the page processing result is not cached) | Off | both |
| `pdotools_cache_path` | pdoTools/Fenom file cache directory | 3.x: `{core_path}cache/pdotools`; 2.x: `{core_path}cache/default/pdotools` | both (since 3.1.0+/2.14.0+) |
| `pdotools_filter_path` | Confine `@FILE` to the elements directory: paths outside `pdotools_elements_path` are refused. A per-call value (including `0`) wins over the setting | On; always in 2.x | 3.x only |
| `pdotools_fenom_save_on_errors` | Save the chunk source code on a compilation error, for debugging in the MODX cache | Off | both |
| `pdotools_file_chunk_extensions` | `@FILE` extensions: `html,tpl` for chunks, `php` for snippets | `html,tpl` | both |
| `pdotools_fenom_syntax` | Fenom syntax (tag detection regex) | Value shipped with the package | both |
| `pdotools_remove_user_sensitive_data` | Remove sensitive user data from selections | On | both |
| `pdotools_fenom_safe_input` | Safe input for `$.get`, `$.post` and similar Fenom calls | On | 3.x only (3.1.1+) |
| `pdotools_sanitize_request` | Request sanitization sources: `get`, `post`, `cookie` (an unknown name is ignored with a log warning, once per source) | `get` | 3.x only (3.1.1+) |
| `pdotools_sanitize_skip_keys` | Request keys excluded from sanitization | Empty | 3.x only (3.1.1+) |
| `pdotools_allow_subqueries` | Allow subqueries in `select` / `groupby` in pdoFetch | Off | 3.x only (3.1.1+) |
| `pdotools_denied_classes` | xPDO classes denied for selections | `modSession`, `modSystemSetting`, `modUserSetting` and similar service classes | 3.x only (3.1.1+) |

By default Fenom is on only for chunks processed by pdoTools. Safe; managers get no extra powers except better syntax and speed.

Enabling **pdotools_fenom_parser** allows Fenom in document/template content, but curly braces in MODX can confuse Fenom.

Often on first Fenom use you see raw code instead of result; usually because JavaScript has curly braces. Wrap scripts in `{ignore}` `{/ignore}` - {[ignore](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/ignore.md)}.

If enabling Fenom globally, verify it works on all pages.

On a template compile error in **3.2.0+ (MODX 3)** the raw template reaches the page instead of an empty result, and the log entry names the template, line, and reason. Fenom runtime errors in 3.x are also logged as one line with grouped detail below.

#### Syntax

Start with [official Fenom docs](https://github.com/fenom-template/fenom/blob/master/docs/ru/syntax.md), then we cover MODX usage.

All snippet variables pass to chunk as-is; rewriting chunks to Fenom syntax is straightforward.

| MODX                                                  | Fenom                               |
|-------------------------------------------------------|-------------------------------------|
| `[[+id]]`                                             | `{$id}`                             |
| ``[[+id:default=`test`]]``                            | `{$id ?: 'test'}`                   |
| ```[[+id:is=``:then=`test`:else=`[[+pagetitle]]`]]``` | `{$id == '' ? 'test' : $pagetitle}` |

For more complex usage, pdoParser provides `{$_modx}`, giving safe access to some system variables and methods.

| MODX                    | Fenom                                          | Short form                                                    |
|-------------------------|------------------------------------------------|-------------------------------------------------------------------|
| `[[*pagetitle]]`        | `{$_modx->resource.pagetitle}`                 | `{'pagetitle' \| resource}`                                       |
| `[[*tv_name]]`          | `{$_modx->resource.tv_name}`                   | `{'tv.tv_name' \| resource}`                                      |
| `[[$chunk_name]]`       | `{$_modx->getChunk('chunk_name')}`             | `{'chunk_name' \| chunk}` or `{include 'chunk_name'}`            |
| `[[!snippet_name]]`     | `{$_modx->runSnippet('!snippet_name')}`        | `{'!snippet_name' \| snippet}`                                    |
| `[[++system_setting]]`  | `{$_modx->config.system_setting}`              | `{'system_setting' \| config}` or `{'system_setting' \| option}` |
| `[[%lexicon_name]]`     | `{$_modx->lexicon('lexicon_name')}`            | `{'lexicon_name' \| lexicon}`                                     |
| `[[~15]]`               | `{$_modx->makeUrl(15)}`                        | `{15 \| url}`                                                     |
| `[[~[[*id]]]]`          | `{$_modx->makeUrl($_modx->resource.id)}`       | `{('id' \| resource) \| url}`                                     |
| `[[+placeholder_name]]` | `{$_modx->getPlaceholder('placeholder_name')}` | `{'placeholder_name' \| placeholder}`                             |

::: warning
Don't confuse snippet-returned placeholders, e.g. `{'page.nav' | placeholder}` for **pdoPage**, with snippet-passed variables in chunk, e.g. `{$pagetitle}`. MODX parser uses `[[+...]]` for both: `[[+page.nav]]` and `[[+pagetitle]]`.
:::

Available variables:
`{$_modx->config}` - system settings

```fenom
{$_modx->config.site_name}
{$_modx->config.emailsender}
{$_modx->config['site_url']}
{$_modx->config['any_system_setting']}
```

`{$_modx->user}` - current user array. If authenticated, profile data added:

```fenom
{if $_modx->user.id > 0}
  Hello, {$_modx->user.fullname}!
{else}
  You need to log in.
{/if}
```

`{$_modx->context}` - current context array

```fenom
You are in context {$_modx->context.key}
```

`{$_modx->resource}` - current resource array, seen in examples above

```fenom
{$_modx->resource.id}
{$_modx->resource.pagetitle}
{$_modx->makeUrl($_modx->resource.id)}
```

`{$_modx->lexicon}` - a wrapper over the MODX lexicon (not an array) for loading lexicons:

```fenom
{$_modx->lexicon->load('ms2gallery:default')}
ms2Gallery lexicon: {$_modx->lexicon('ms2gallery_err_gallery_exists')}
```

Lexicon output uses `{$_modx->lexicon()}`.

#### fastField in Fenom

The same fields in Fenom use the `resource` modifier:

`{27 | resource : 'pagetitle'}`

Where `27` is the **resource id** and `pagetitle` is the field to output. The `[[#...]]` tag syntax is covered in [Tags fastField](#tags-fastfield) above.

#### System variables

Anonymous system variable starts with `$.` and gives access to globals and system info:

- `$.env`: `$_ENV`
- `$.get`: `$_GET`
- `$.post`: `$_POST`
- `$.files`: `$_FILES`
- `$.cookie`: `$_COOKIE`
- `$.server`: `$_SERVER`
- `$.session`: `$_SESSION`
- `$.globals`: `$GLOBALS`
- `$.request`: `$_REQUEST`
- `$.tpl.name`: current template name
- `$.tpl.basename`: template name without scheme
- `$.tpl.scm`: template scheme
- `$.tpl.options` returns template parameters as integer.
- `$.tpl.depends` returns array of templates the current template depends on.
- `$.tpl.time` returns timestamp when template was last modified
- `$.version` returns version Fenom.
- `$.const` access to PHP constant: `$.const.PHP_EOL` access to `PHP_EOL`. Supports namespaced names with dot: `$.const.Storage.FS::DIR_SEPARATOR` access to `Storage\FS::DIR_SEPARATOR`; if not found, `Storage\FS\DIR_SEPARATOR` is used.
- `$.call` access to static method. `$.call.Storage.FS::put($filename, $data)` calls `Storage\FS::put($filename, $data)`. Setting `disable_call` disables `$.call`. You can also restrict the list of callable classes and functions.

In 3.1.1 the `$.get`, `$.post`, `$.request`, `$.cookie`, `$.server`, and `$.files` accessors are escaped by safe input when `pdotools_fenom_safe_input` is enabled: templates receive escaped values instead of raw input.

- `$.block` check existence of blocks defined before accessor. Example: `{$.blocks.BLOCK_NAME}`. You can also add your own or remove existing system variables and functions.

#### Operators

Like any programming/templating language, Fenom supports many operators:

- Arithmetic: `+, -, *, /, %`
- Logical: `||, &&, !$var, and, or, xor`
- Comparison: `>, >=,<, <=, ==, !=, !==, <>`
- Bitwise: `|, &, ^, ~$var, >>, <<`
- Assignment: `=, +=, -=, *=, /=, %=, &=, |=, ^=, >>=, <<=`
- String: `$str1 ~ $str2`
- Ternary: `$a ? $b : $c, $a ! $b : $c, $a ?: $c, $a !: $c`
- Checking: `$var?, $var!`
- Testing: `is, is not`
- Containment: `in, not in`

#### Placeholders with dot or hyphen

MODX uses placeholders that cannot be used in Fenom, as they don't match [PHP variable naming rules](http://php.net/manual/ru/language.variables.basics.php).
E.g. placeholders with dot (MODX often outputs array data that way) or hyphen (TV parameters).

Use the **{$\_pls}** variable to access these placeholders:

```fenom
<!-- Output directly -->
{$_pls['tag.subtag']}

<!-- Or via variable -->
{var $tv_name = $_pls['tv-name']}
{$tv_name}
```

If placeholder was set in `modX::placeholders`, get it like this:

```fenom
{var $tag_sub_tag = $_modx->getPlaceholder('tag.sub_tag')}
{$tag_sub_tag}

{$_modx->getPlaceholder('tv_name')}
```

Invalid variables will prevent template compilation; error will be logged.

#### Filling placeholders

Fenom works in a single pass; it is not recursive like native MODX parser.

Single-pass templating is very fast, but **placeholders** are available **only after** the corresponding snippet runs.

Example: need value of `{$mse2_query}` (search query) in form, but form above search results.
Run the search snippet through pdoPage (`element => mSearch2`) and pass results to a placeholder, e.g. `searchResults`:

```fenom
{'!pdoPage' | snippet: [
  'element' => 'mSearch2',
  'toPlaceholder' => 'searchResults'
]}
```

Then call search form snippet; Fenom will substitute `{$mse2_query}`:

```fenom
{'!mSearchForm' | snippet}
```

Then output mSearch2 results:

```fenom
{'searchResults' | placeholder}
```

If snippet doesn't save results to placeholder, assign to Fenom variable:

```fenom
{var $date = 'dateAgo' | snippet: ['input' => '2016-09-10 12:55:35']}

...

Your date: {$date}.
```

Similar to ordinary script logic.

Read a placeholder that a snippet set in the same template with `$_modx->getPlaceholder()` or the `placeholder` modifier, not with `{$_pls}`. `{$_pls}` is a copy of the placeholders taken when the template starts being parsed: whatever snippets set along the way does not get into it.

```fenom
{set $list = 'pdoResources' | snippet: ['parents' => 0, 'setTotal' => 1]}

{$_pls['total']}                    {* empty *}
{$_modx->getPlaceholder('total')}   {* number of resources found *}
{'total' | placeholder}             {* the same *}
```

```mermaid
flowchart LR
  A[A snippet runs] --> B[Sets a placeholder]
  B --> C["getPlaceholder / the placeholder modifier sees the value"]
  D["$_pls — a snapshot taken at parse start"] -.->|"does not see"| C
```

#### Output snippets and chunks

Variable `{$_modx}` is a small, safe MODX adapter: the `microMODX` class in 2.x ([source](https://github.com/modx-pro/pdoTools/blob/master/core/components/pdotools/model/pdotools/_micromodx.php)), and the `App` class (`ModxPro\PdoTools\Parsing\Fenom\Support\App`) in 3.x.

So snippets and chunks are called like this:

```fenom
{$_modx->runSnippet('!pdoPage@PropertySet', [
  'parents' => 0,
  'element' => 'pdoResources',
  'where' => ['isfolder' => 1],
  'showLog' => 1,
])}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

As you see, syntax closely matches PHP, enabling new options. E.g. you can use arrays instead of JSON strings.

By default snippets are cached; add `!` before name to disable - as in MODX tags.

If snippet is called via native MODX method, chunk output uses pdoTools and its features:

```fenom
{$_modx->getChunk('MyChunk@PropertySet')}

{$_modx->parseChunk('MyChunk', [
  'pl1' => 'placeholder1',
  'pl2' => 'placeholder2',
])}

{$_modx->getChunk('@TEMPLATE Base Template')}

{$_modx->getChunk('@INLINE
  Site name: {$_modx->config.site_name}
')}

{$_modx->getChunk(
  '@INLINE Pass variable to chunk: {$var}',
  ['var' => 'Test']
)}

{$_modx->getChunk('
  @INLINE Pass variable to snippet call:
  {$_modx->runSnippet("pdoResources", [
    "parents" => $parents
  ])}
  Total results: {$_modx->getPlaceholder("total")}
  ',
  ['parents' => 0]
)}
```

Examples above are a bit crazy but work fine.

#### Cache management {#cache-management}

`{$_modx}` has `modX::cacheManager` for custom caching of snippet calls:

```fenom
{if !$snippet = $_modx->cacheManager->get('cache_key')}
  {set $snippet = $_modx->runSnippet('!pdoResources', [
    'parents' => 0,
    'tpl' => '@INLINE {$id} - {$pagetitle}',
    'showLog' => 1,
  ])}
  {set $null = $_modx->cacheManager->set('cache_key', $snippet, 1800)}
{/if}

{$snippet}
```

Check cache in `/core/cache/default/`; in example it is saved for 30 minutes.

`set $null = ...` prevents `cacheManager->set` from outputting 1 (true).

#### The {cache} block {#the-cache-block}

Added in **2.14.1 (MODX 2)** and **3.2.0 (MODX 3)**. The block memoizes the Fenom-stage fragment in the MODX cache; on a name hit the stored output is returned without re-running the body:

```fenom
{cache 'news-list' lifetime=3600}
  {'!pdoResources' | snippet : ['parents' => 0, 'limit' => 5]}
{/cache}
```

The name must be a string literal. `lifetime` is in seconds and defaults to `0` (no expiry); it can also be given as the second positional argument. Empty output and the string `0` are cached like any other content.

Cache keys differ between lines:

- **2.x (MODX 2)**: `fenomcache/<context hash>/<name>`. An internal `/` is allowed in the name; a leading `/`, `..` segments, and backslashes are rejected.
- **3.x (MODX 3)**: the name itself as a global MODX cache key. `/`, `\`, and `..` anywhere in the name are rejected.

::: warning One key for every visitor
The cached fragment is served to everyone until `lifetime` expires or the cache is cleared. In 3.x the key is shared across all contexts. Do not put per-user, session, or context data in the block, especially with `lifetime=0`.
:::

You can also run system processors (if you have permission):

```fenom
{$_modx->runProcessor('resource/update', [
  'id' => 10,
  'alias' => 'test',
  'context_key' => 'web',
])}
```

#### Authentication check

As there is no user object in `{$_modx}`, auth and permission methods are in the class:

```fenom
{$_modx->isAuthenticated()}
{$_modx->hasSessionContext('web')}
{$_modx->hasPermission('load')}
```

#### Performance info output

**Since version 2.1.4-pl**, pdoTools 2.x and 3.x provide `{$_modx->getInfo(string, bool, string)}` for current system performance data.

`$_modx` is available wherever pdoTools Fenom runs: in chunks processed by pdoTools, and on pages when the `pdotools_fenom_parser` setting is on. Without Fenom, `{$...}` tags stay in the output as-is.

Three parameters:

- **string `$key`** (`''` by default): one key of the data array; empty means all data. An unknown key does not produce an empty string: the whole array is returned, Fenom prints `Array` and logs a warning.
- **bool `$string`** (`true` by default): only applies when `$key` is empty. `true` renders all data as a string via `$tpl`, `false` returns an array. When `$key` is set, this parameter is ignored.
- **string `$tpl`** (`'@INLINE {$key}: {$value}'` by default): row formatting; any pdoTools chunk type works.

Array keys:

| Key | Type | Meaning |
| --- | --- | --- |
| `queries` | int | Database queries executed by the moment of the call |
| `totalTime` | string, e.g. `0.1067 s` | Time from MODX start to the call |
| `queryTime` | string | Total database query time |
| `phpTime` | string | `totalTime` minus `queryTime`, computed from the already rounded strings above |
| `source` | string | `database` if the resource was built from the database in this request, otherwise `cache` |
| `log` | string | pdoTools timings, see below |

Values other than `queries` are formatted strings, not numbers: use `floatval` or `+ 0` for arithmetic.

Default output (string with all data):

```fenom
{$_modx->getInfo()}
// queries: 10
// totalTime: 0.2009 s
// queryTime: 0.0068 s
// phpTime: 0.1941 s
// source: database
// log: 
// 0.0799329: Compiled Fenom chunk with name "99b821be703cad55f4b80a4566085b53"
// 0.0799999: <b>Total time</b>
// 4 194 304: <b>Memory usage</b>
```

`log` starts with a newline, so there is a blank line after `log:`. Each entry is `<seconds with 7 decimals>: <message>`, and the last two lines are always `Total time` (since pdoTools was loaded, not since MODX start) and `Memory usage`.

The `log` entries are the timings of the pdoTools instance serving `$_modx` (Fenom chunk compilations and similar events since the request start). This is not the snippet log from `&showLog`: every pdoTools snippet creates a separate `pdoFetch` with its own timings. Each string-mode `getInfo()` call itself renders chunks for the six keys, so the next call's `log` gains `Created inline ...` and `Compiled Fenom chunk ...` entries from the previous one.

::: warning Snapshot at call time

Values are taken when `getInfo()` runs, not at the end of the page. On a page with the Fenom parser the call runs before uncached `[[!...]]` snippets: their queries and time are not in the snapshot, even if `getInfo()` is the last thing in the template.
:::

Output specific value:

```fenom
{$_modx->getInfo('totalTime')}
// 0.1067 s
{$_modx->getInfo('source')}
// database
```

Format output in your chunk:

```fenom
{$_modx->getInfo('', true, '@INLINE {$key} => {$value}')}
// queries => 39
// totalTime => 0.1155 s
// queryTime => 0.0091 s
// phpTime => 0.1064 s
// source => database
```

The `log` value is multi-line, so the last rendered row spans all timing entries.

Keys can be output through the lexicon. Note there are no ready `pdotools_queries`, `pdotools_totalTime`, `pdotools_queryTime`, `pdotools_phpTime`, `pdotools_source` or `pdotools_log` strings in the shipped pdoTools lexicon: without your own translations the example below prints the raw keys (`pdotools_queries => ...`). Add these keys to a lexicon topic (your own topic or `pdotools:default`), load it, and output keys via `$_modx->lexicon()`:

```fenom
{$_modx->lexicon->load('pdotools:default')}
{$_modx->getInfo('', true, '@INLINE {$_modx->lexicon("pdotools_" ~ $key)} => {$value}')}
```

Or without lexicons: assign data array to variable and output keys:

```fenom
{set $info = $_modx->getInfo('', false)}
Total time: {$info.totalTime}
Query time: {$info.queryTime}
Queries: {$info.queries}
Source: {$info.source}
Log: {$info.log}
```

Output info only to manager users. `getInfo()` itself checks no permissions: without such a guard every visitor sees the data.

```fenom
{if $_modx->hasSessionContext('mgr')}
  {$_modx->getInfo()}
{/if}
```

#### Other methods

These methods are familiar to MODX developers, shown by example:

```fenom
{$_modx->regClientCss('/assets/css/style.css')}
{$_modx->regClientScript('/assets/css/script.js')}

{$_modx->sendForward(10)}
{$_modx->sendRedirect('http://yandex.ru')}

{$_modx->setPlaceholder('key', 'value')}
{$_modx->getPlaceholder('key')}

{if $res = $_modx->findResource('url-to/doc/')}
  {$_modx->sendRedirect( $_modx->makeUrl($res) )}
{/if}
```

You can get and output resources without snippets:

```fenom
{var $resources = $_modx->getResources(
  ['published' => 1, 'deleted' => 0],
  ['sortby' => 'id', 'sortdir' => 'ASC', 'limit' => 50]
)}
{foreach $resources as $resource}
  {$_modx->getChunk('@INLINE <p>{$id} {$pagetitle}</p>', $resource)}
{/foreach}
```

New methods are added periodically; see [source file](https://github.com/modx-pro/pdoTools/blob/master/core/components/pdotools/model/pdotools/_micromodx.php)

### Modifiers

Fenom can use MODX snippets as modifiers.
E.g. with [**dateAgo**](/en/components/dateago) installed, you can use it for date output:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago}</p>',
]}
```

:::

Also works with **Jevix** and other MODX filter snippets accepting `$input` and `$options` per [docs](/en/system/basics/modifiers/).

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &includeContent=`1`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago} {$content | jevix}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'includeContent' => 1,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | dateago} {$content | jevix}</p>',
]}
```

:::

Modifiers can be chained:

::: code-group

```modx
[[!pdoResources?
  &parents=`0`
  &includeContent=`1`
  &tpl=`@INLINE <p>{$id} - {$pagetitle} {$createdon | date_format:"%Y-%m-%d %H:%M:%S" | dateago}</p>`
]]
```

```fenom
{'!pdoResources' | snippet : [
  'parents' => 0,
  'includeContent' => 1,
  'tpl' => '@INLINE <p>{$id} - {$pagetitle} {$createdon | date_format:"%Y-%m-%d %H:%M:%S" | dateago}</p>',
]}
```

:::

If modifier not found, variable stays unchanged and error is logged.

### Array merge

::: tip 3.1.0+ · MODX 3 and 2.14.0+ · MODX 2
The PHP function `array_merge` is allowed in Fenom by default (no extra `pdotools_fenom_options` entry).
:::

```fenom
{set $arr1 = [2,15,55]}
{set $arr2 = [44,88,11]}
{set $arr = $arr1 | array_merge : $arr2}
<pre>
  {$arr | print_r}
</pre>
```

#### Type cast modifiers

::: tip 3.1.0+ · MODX 3
Cast a value with the matching PHP function.
:::

```fenom
{'1' | boolval}      // true
{'3.14' | floatval}  // 3.14
{'3.14' | doubleval} // 3.14
{'42abc' | intval}   // 42
{42 | strval}        // "42"
```

#### Built-in modifiers

Currently available Fenom modifiers (synonyms in parentheses):

| Modifier | Synonyms | Group |
|---|---|---|
| `date_format` | — | Built-in modifiers |
| `date` | — | Built-in modifiers |
| `escape` | e | Built-in modifiers |
| `unescape` | — | Built-in modifiers |
| `truncate` | ellipsis | Built-in modifiers |
| `strip` | — | Built-in modifiers |
| `length` | len, strlen | Built-in modifiers |
| `in` | — | Built-in modifiers |
| `iterable` | — | Built-in modifiers |
| `replace` | — | Built-in modifiers |
| `ereplace` | — | Built-in modifiers |
| `match` | `fnmatch` (3.2.0+ · MODX 3) | Built-in modifiers |
| `ematch` | — | Built-in modifiers |
| `split` | — | Built-in modifiers |
| `esplit` | — | Built-in modifiers |
| `join` | — | Built-in modifiers |
| `number` | number_format | Built-in modifiers |
| `rand` | — | Built-in modifiers |
| `md5, sha1, crc32` | — | Built-in modifiers |
| `urldecode, urlencode, rawurldecode` | — | Built-in modifiers |
| `base64_decode, base64_encode` | — | Built-in modifiers |
| `json_encode` | toJSON | Built-in modifiers |
| `json_decode` | fromJSON | Built-in modifiers |
| `http_build_query` | — | Built-in modifiers |
| `print_r` | — | Built-in modifiers |
| `var_dump` | dump | Built-in modifiers |
| `nl2br` | — | Built-in modifiers |
| `lower` | low, lcase, lowercase, strtolower | Built-in modifiers |
| `upper` | up, ucase, uppercase, strtoupper | Built-in modifiers |
| `ucwords` | — | Built-in modifiers |
| `ucfirst` | — | Built-in modifiers |
| `htmlent` | htmlentities | Built-in modifiers |
| `limit` | — | Built-in modifiers |
| `esc` | tag | Built-in modifiers |
| `notags` | striptags, stripTags, strip_tags | Built-in modifiers |
| `stripmodxtags` | — | Built-in modifiers |
| `cdata` | — | Built-in modifiers |
| `reverse` | strrev | Built-in modifiers |
| `wordwrap` | — | Built-in modifiers |
| `wordwrapcut` | — | Built-in modifiers |
| `fuzzydate` | — | Built-in modifiers |
| `declension` | decl | Built-in modifiers |
| `ismember` | memberof, mo | Built-in modifiers |
| `isloggedin, isnotloggedin` | — | Built-in modifiers |
| `url` | — | Built-in modifiers |
| `lexicon` | — | Built-in modifiers |
| `user` | userinfo | Built-in modifiers |
| `resource` | — | Built-in modifiers |
| `print` | — | Built-in modifiers |
| `reset / end` | — | Built-in modifiers |
| `setOption` | — | Built-in modifiers |
| `config` | — | Built-in modifiers |
| `option` | getOption | Built-in modifiers |
| `setPlaceholder` | toPlaceholder | Built-in modifiers |
| `placeholder` | fromPlaceholder | Built-in modifiers |
| `cssToHead` | — | Built-in modifiers |
| `htmlToHead` | — | Built-in modifiers |
| `htmlToBottom` | — | Built-in modifiers |
| `jsToHead` | — | Built-in modifiers |
| `jsToBottom` | — | Built-in modifiers |
| `preg_quote` | — | PCRE modifiers |
| `preg_match` | — | PCRE modifiers |
| `preg_get` | — | PCRE modifiers |
| `preg_get_all` | — | PCRE modifiers |
| `preg_grep` | — | PCRE modifiers |
| `preg_replace` | — | PCRE modifiers |
| `preg_filter` | — | PCRE modifiers |
| `preg_split` | — | PCRE modifiers |

- **date_format**: date formatting (via `strftime` in 2.x; in the 3.x bundle the format is automatically converted to `date()`). If variable empty, current time is used.

    ```fenom
    {'2015-01-10 12:45' | date_format : '%d.%m.%Y'} // 10.01.2015
    {'' | date_format : '%Y'} // current year
    ```

- **date**: date formatting via `date`. If variable empty, current time is used.

    ```fenom
    {'2015-01-10 12:45' | date : 'd.m.Y'} // 10.01.2015
    {'' | date : 'Y'} // current year
    ```

    for date +1 day use the format of PHP's [date()](https://www.php.net/manual/ru/function.date.php)

    ```fenom
    {'+1 days' | date : 'Y-m-d'} // tomorrow
    ```

- **escape (e)**: variable escaping. First parameter accepts mode, second - encoding.

    ```fenom
    {'<p>value</p>' | escape : 'html' : 'utf-8'} // &lt;p&gt;value&lt;/p&gt;
    {'http://site.com/?key=value' | escape : 'url'} // http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue
    {['key' => 'value'] | escape : 'js'}
    ```

- **unescape**: variable decoding

    ```fenom
    {'&lt;p&gt;value&lt;/p&gt;' | unescape : 'html' : 'utf-8'} // <p>value</p>
    {'http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue' | unescape : 'url'} // http://site.com/?key=value
    {'{"key":"value"}' | unescape : 'js'}
    ```

- **truncate (ellipsis)**: Truncates variable to specified length, by default - 80 characters.
    As optional second parameter, you can pass string text, which is displayed at end of truncated variable.
    Characters of this string are not included in total length truncated string. Default, truncate attempts to truncate string between words.
    By default truncation happens between words; the trim switches are the parameters after the ending string.

    ```fenom
    {var $str = 'very very long string'}
    {$str | truncate : 10 : ' read more...'} // very very read more...
    {$str | truncate : 5 : ' ... ' : true : true} // very ... string
    ```

- **strip**: removes spaces at start and end text. If additional parameter specified, then removed and all repeated spaces in text.

    ```fenom
    {'text     with      spaces' | strip : true} // text with spaces
    ```

- **length (len, strlen)**: outputs variable length. Accepts string or array.

    ```fenom
    {'var' | length} // 3
    {['key' => 'value'] | len} // 1
    ```

- **in**: operator checking substring in string or value in array

    ```fenom
    {var $key = '10'}
    // string
    {if $key | in : 'I have 10 apples'}
      Key found
    {/if}
    // array + ternary operator
    {$key | in : [1, 3, 42] ? 'key found' : 'not found'}
    ```

- **iterable**: check iterability variable

    ```fenom
    {var $array = ['key' => 'value']}
    {if $array | iterable}
      {foreach $array as $key => $value}
        <p>{$key} is {$value}</p>
      {/foreach}
    {/if}
    ```

- **replace**: replaces all occurrences search string with replacement string

    ```fenom
    {$fruits | replace : "pear" : "orange"} // all pear replaced with orange
    ```

- **ereplace**: performs search and replace by regex.

    ```fenom
    {'April 15, 2014' | ereplace : '/(\w+) (\d+), (\d+)/i' : '${1}1, $3'} // April1, 2014
    ```

- **match**: checks string match with pattern, via function `fnmatch`. You can use simple masks:

    ```fenom
    {if $color | match : '*gr[ae]y'}
    some shade of gray
    {/if}
    ```

- **ematch**: performs check against regex

    ```fenom
    {if $color | ematch : '/^(.*?)gr[ae]y$/i'}
    some shade of gray
    {/if}
    ```

- **split**: splits string and returns array, using first parameter as delimiter (by default `,`).

    ```fenom
    {var $fruits = 'banana,apple,pear' | split} // ["banana", "apple", "pear"]
    {var $fruits = 'banana,apple,pear' | split : ',apple,'} // ["banana", "pear"]
    ```

- **esplit** splits string by regex in first parameter (by default `/,\s*/`).

    ```fenom
    {var $fruits = 'banana, apple, pear' | esplit} // ["banana", "apple", "pear"]
    {var $fruits = 'banana; apple; pear' | esplit : '/;\s/'} // ["banana", "apple", "pear"]
    ```

- **join**: joins array elements into string, using first parameter as joiner (by default `,`).

    ```fenom
    {var $fruits1 = ["banana", "apple", "pear"]}
    {$fruits1 | join} // banana, apple, pear
    {$fruits1 | join : 'is not'} // banana is not apple is not pear
    ```

- **number (number_format)**: number formatting PHP function `number_format()`

    ```fenom
    {var $number = 10000}
    {$number | number : 0 : '.' : ' '} // outputs 10 000
    ```

- **rand**: random number generation via PHP function `rand()`

    ```fenom
    {rand(1, 10)} // outputs random number from 1 to 10
    ```

- **md5, sha1, crc32**: checksum string by different algorithms

    ```fenom
    {'text' | md5} // 1cb251ec0d568de6a929b520c4aed8d1
    {'text' | sha1} // 372ea08cab33e71c02c651dbc83a474d32c676ea
    {'text' | crc32} // 999008199
    ```

- **urldecode, urlencode, rawurldecode**: string processing corresponding PHP function.

    ```fenom
    {'http://site.com/?key=value' | urlencode} // http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue
    {'http%3A%2F%2Fsite.com%2F%3Fkey%3Dvalue' | urldecode} // http://site.com/?key=value
    ```

- **base64_decode, base64_encode**: encoding and decoding string by algorithm base 64

    ```fenom
    {'text' | base64_encode} // dGV4dA==
    {'dGV4dA==' | base64_decode} // text
    ```

- **json_encode (toJSON), json_decode (fromJSON)**

    ```fenom
    {'{"key":"value"}' | fromJSON} // ["key" => "value"]
    {["key" => "value"] | toJSON} // {"key":"value"}
    ```

- **http_build_query**: URL-encoded string generation string from array

    ```fenom
    {['foo'=>'bar','baz'=>'boom'] | http_build_query} // foo=bar&baz=boom
    ```

- **print_r**: prints variable via PHP function. If parameter passed, then result can be saved.

    ```fenom
    {var $printed = (['key' => 'value'] | print_r : true)} // Array ( [key] => value )
    ```

- **var_dump (dump)**: prints variable with type

- **nl2br**: inserts HTML line break before each line break

- **lower (low, lcase, lowercase, strtolower)**: string to lower case

    ```fenom
    {'Text for check' | lower} // text for check
    ```

- **upper (up, ucase, uppercase, strtoupper)**: string to upper case

    ```fenom
    {'Text for check' | upper} // TEXT FOR CHECK
    ```

- **ucwords**: converts to upper case first character of each word in string, and rest to lower

    ```fenom
    {'teXt For checK' | ucwords} // Text For Check
    ```

- **ucfirst**: converts to upper case first character first word in string, and rest to lower

    ```fenom
    {'teXt For checK' | ucfirst} // Text for check
    ```

- **htmlent (htmlentities)**: converts all characters in HTML entities

    ```fenom
    {'<b>Text for check</b>' | htmlent} // &lt;b&gt;Text for check&lt;/b&gt;
    ```

- **limit**: string truncation to specified number characters

    ```fenom
    {'Hello, how are you' | limit : 6} // Hello
    ```

- **esc (tag)**: HTML escaping and MODX tags

    ```fenom
    {'Hello, [[+username]]' | esc} // username tag will not be processed
    ```

- **notags (striptags, stripTags, strip_tags)**: removal HTML tags from string

    ```fenom
    {'<b>Hello!</b>' | notags} // Hello!
    ```

- **stripmodxtags**: removal tags MODX from string

    ```fenom
    {'Hello, [[+username]]' | stripmodxtags} // Hello,
    ```

- **cdata**: wraps output in CDATA tags. Usually needed for value escaping in XML markup.
- **reverse (strrev)**: reverses string character by character

    ```fenom
    {'mirrortext' | reverse} // txetrorrim
    ```

- **wordwrap**: inserts line break after each nth character (words not split)

    ```fenom
    {'very very long text' | wordwrap : 3} // very<br />very<br />long<br />text
    ```

- **wordwrapcut**: inserts line break after each nth character, even if character is inside word

    ```fenom
    {'very very long text' | wordwrapcut : 3} // ver<br />y<br />ver<br />y<br />lon<br />g<br />tex<br />t
    ```

- **fuzzydate**: outputs date relative to today and yesterday, using system lexicons. If more than 2 days passed, then formats the date (via `formatDate` in 2.x, via `formatDateTime` in 3.x).

    ```fenom
    {'2016-03-20 13:15' | fuzzydate : '%d.%m.%Y'} // 20.03.2016
    {'' | date : 'Y-m-d 13:15' | fuzzydate} // today in 01:15 PM
    ```

- **declension (decl)**: declines word, following number by Russian grammar rules. For example: 1 item, 2 items, 10 items. Second parameter specifies whether to output number itself, by default outputs only matching word form. Form separator can be set third parameter, by default `|`.

    ```fenom
    {6 | declension : 'item|items'} // items
    {3 | declension : 'item|items' : true} // 3 items
    {101 | decl : 'item,items' : false : ','} // item
    ```

- **ismember (memberof, mo)**: check membership user to group or groups MODX users. If variable empty, then check conducted for current user.

    ```fenom
    {1 | ismember : 'Administrator'} // true
    {0 | ismember : ['Administrator', 'Manager']} // false
    ```

- **isloggedin, isnotloggedin**: auth check current user in the. If context not specified, then current checked.

    ```fenom
    {'' | isloggedin : 'web'} // true
    {'' | isnotloggedin : 'web'} // false
    ```

- **url**: URL generation to system document via `modX::makeUrl`.

    ```fenom
    {10 | url}
    {10 | url : ['scheme' => 'full'] : ['param' => 'value']}
    ```

- **lexicon**: output of entry from lexicons system via `modX::lexicon`. Some lexicons need to be loaded first.

    ```fenom
    {$_modx->lexicon->load('en:core:default')}
    {'action_err_nfs' | lexicon : ['id' => 25] : 'en'} // No action with 25 found.
    ```

- **user (userinfo)**: output of field system user

    ```fenom
    {1 | user : 'fullname'} // Administrator
    ```

- **resource**: output of field system document. Can output TV parameters

    ```fenom
    {1 | resource : 'longtitle'} // Home page
    {1 | resource : 'my_tv'} // My_tv value
    ```

- **print**: print function and escaping any variables. Very useful for debugging when you need to know, that is inside. Single parameter specifies, whether to wrap data in tag `<pre>` (default - yes).

    ```fenom
    {1 | resource | print} // prints array with data of entire resource
    {0 | user : 'extended' | print : false} // prints array field extended current user in one line
    ```

- **reset / end**: the PHP `reset()` and `end()` array functions — first and last elements (both lines).

- **setOption**: setting value in array `modX::config`. Must specify key value in array. **pdoTools 2.x (MODX 2) only**, and deprecated there: using it writes a log entry. Removed in 3.x.

    ```fenom
    {'New site name' | setOption : 'site_name'}
    ```

- **config**: alias of the **option** modifier for reading a value from `modX::config` (both lines).

- **option (getOption)**: getting value from array `modX::config`

    ```fenom
    {'site_name' | option} // New site name
    ```

- **setPlaceholder (toPlaceholder)**: setting value in array `modX::placeholders`. Must specify key value in array.

    ```fenom
    {'My text' | setPlaceholder : 'my_text'}
    ```

- **placeholder (fromPlaceholder)**: getting value from array `modX::placeholders`.

    ```fenom
    {'my_text' | placeholder} // My text
    ```

- **cssToHead**: registration CSS code in page head page
- **htmlToHead**: registration of arbitrary HTML in page head page
- **htmlToBottom**: registration of arbitrary HTML in footer page
- **jsToHead**: registration of javascript file in page head page. If pass parameter `true`, then can register code directly.
- **jsToBottom**: registration of javascript in footer page. If pass parameter `true`, then can register code directly.

    ```fenom
    {'<script>alert();</script>' | jsToBottom : true} // On page load will be javascript alert
    ```

::: warning
For registration functions on page must have tags head and `body`
:::

#### PCRE modifiers

- **preg_quote**: adds backslash before each special character. Useful when, if template composition involves string variables, value of which during script execution may change in regex special are considered following characters:

    ```php
    . \ + * ? [ ^ ] $ ( ) { } = ! < > | : -
    ```

- **preg_match**: performs check against regex

    For example, output _email_ if matches regex:

    ```fenom
    {if 'email@mail.ru'|preg_match : '/^.+@.+\\.\\w+$/' }
    email
    {/if}
    ```

- **preg_get**: performs search by regex, result contains first set of matches

    For example, get first image from field _content_:

    ```fenom
    {set $image = $_modx->resource.content|preg_get : '!http://.+\.(?:jpe?g|png|gif)!Ui'}
    ```

- **preg_get_all**: performs search by regex, result contains set of all matches
- **preg_grep**: returns array matches, that match pattern

    For example, get only _dates_:

    ```fenom
    {["26-04-1974", "John", "27-11-1977", "Jane"] | preg_grep : "/(\d{2})-(\d{2})-(\d{4})/" | print_r : true}
    ```

- **preg_replace**: performs search and replace by regex

    For example, output name site without _http_:

    ```fenom
    Website: {'http://site.name'|preg_replace : '~^https?://~': ''}
    ```

- **preg_filter**: performs search and replace by regex identical to _preg_replace_ except that, that returns only values, in where match found

- **preg_split**: splits string by regex

    For example:

    ```fenom
    {'I love MODX' | preg_split : '/ /' | print_r : true}// Array ( [0] => I [1] => love [2] => MODX )
    ```

- Simple concatenation arrays (You can use HTML tags)

    Example:

    ```fenom
    {set $array = [1,2,3,4]}

    {set $output}
      {foreach $array as $item}{$item}{/foreach}
    {/set}

    {$output} //Output 1234
    ```

#### Custom modifiers

Snippet filter must accept 2 params: required `$input` and optional `$options`. Can return only strings.

As example let us create snippet **randomize**, which will take received string and append to it random set characters.
In parameter we can pass number of added characters:

```php
<?php
if (empty($options)) {
  $options = 10;
}
$rand = md5(rand());

return $input . ' ' . substr($rand, 0, $options);
```

Now you can use new modifier as in Fenom

```fenom
{'any text' | randomize : 5}
```

so and in MODX

```modx
[[!*pagetitle:randomize=`5`]]
```

#### Custom Fenom modifiers

Since version **2.6.0**, for adding modifiers you can use system event **pdoToolsOnFenomInit**:

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    /** @var Fenom $fenom
      We receive variable $fenom at its first initialization, so that can add
      modifier "website" for output of domain name from arbitrary URL.
    */
    $fenom->addModifier('website', function ($input) {
      if (!$url = parse_url($input)) {
        return $input;
      }
      $output = str_replace('www.', '', $url['host']);

      return strtolower($output);
    });
    break;
}
```

Now modifier _website_ can use in any chunks and Fenom templates:

```fenom
<a href="{$link}" target="blank">{$link | website}</a>
```

Such modifiers are internal Fenom methods and work faster snippets, because no query to DB needed for their loading, then cache code to file for execution.

#### Useful examples custom modifiers Fenom

##### Reading time

Modifier for calculation reading time content on page, may be useful for blogs and sections with text articles.

```php
$fenom->addModifier('readingtime', static function (string $input, int $threshold = 200) {
  $words = count(preg_split('~[^\p{L}\p{N}\']+~u', strip_tags($input)));
  return ceil($words / $threshold) ?: 0;
});
```

Usage example: `{$_modx->resource.content | readingtime : 150 | decl : 'minute|minutes' : true}`

#### Custom Fenom tags

In Fenom you can create custom tags

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    $fenom->addCompiler('exit', function () {
      return "return;";
    });
    break;
}
```

Now you can stop template engine using `{exit}`
Example:

```fenom
text here
{exit}
text here after exit
output "text here"
```

### Extending templates

Fenom lets you include one chunk (or template) into another and extend templates.

For example, you can load chunk content:

```fenom
Regular chunk {include 'chunk name'}
Template modTemplate {include 'template:template name'}
Chunk with parameter set
{include 'chunk@propertySet'}
{include 'template:Name@propertySet'}
```

More about {[include](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/include.md)} read in official docs.

A more powerful feature is template {[extends](https://github.com/fenom-template/fenom/blob/master/docs/ru/tags/extends.md)}. On pages it additionally requires the **pdotools_fenom_parser** system setting enabled (verify on a live site).

Write base template "Fenom Base":

```fenom
<!DOCTYPE html>
<html lang="en">
  <head>
    {include 'head'}
  </head>
  <body>
    {block 'navbar'}
      {include 'navbar'}
    {/block}
    <div class="container">
      <div class="row">
        <div class="col-md-10">
          {block 'content'}
            {$_modx->resource.content}
          {/block}
        </div>
        <div class="col-md-2">
          {block 'sidebar'}
            Sidebar
          {/block}
        </div>
      </div>
      {block 'footer'}
        {include 'footer'}
      {/block}
    </div>
  </body>
</html>
```

It includes regular chunks (in which, incidentally, regular MODX placeholders from component **Theme.Bootstrap**) and defines several blocks `{block}`, which can be extended in another template.

Now write "Fenom Extended":

```fenom
{extends 'template:Fenom Base'}

{block 'content'}
  <h3>{$_modx->resource.pagetitle}</h3>
  <div class="jumbotron">
    {parent}
  </div>
{/block}
```

Thus you can write one base template and extend it with children.

You can write and extend chunks the same way. For modTemplate, specify the **template:** prefix. Chunks do not need a prefix and work by default in all `{include}` and `{extends}` calls.

::: warning
When extending templates, Fenom requires at least one block in the template. You cannot inherit a base template with only `{extends 'template:Fenom Base'}`. That causes a 502 error at the PHP level. Declare any block or override a block from the base template:
:::

```fenom
{extends 'template:Fenom Base'}
{block 'empty'}{/block}
```

### Testing performance

The measurements below are the author's historical stand (1000 resources, his hardware and versions); numbers on your site will differ — check with `&showLog`.

The scripts below measure from MODX start (`$modx->startTime`): MODX bootstrap, database connection and row fetching in the same loop are included, and `memory_get_usage()` is whole-process memory after bootstrap. These are whole-script times, not chunk processing only. To compare chunks themselves, fetch rows upfront and time only the processing loop with `microtime(true)`, over several runs.

::: details Historical benchmark scripts and tables

Create new site and add to it 1000 resources with this console script:

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');

for ($i = 1; $i <= 1000; $i++) {
  $modx->runProcessor('resource/create', array(
    'parent' => 1,
    'pagetitle' => 'page_' . rand(),
    'template' => 1,
    'published' => 1,
  ));
}
```

Then create 2 chunk: `modx` and `fenom` with following content respectively:

:::code-group

```modx
<p>[[+id]] - [[+pagetitle]]</p>
```

```fenom
<p>{$id} - {$pagetitle}</p>
```

:::

And add two console scripts for testing. For native MODX parser

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');

$res = '';
$c = $modx->newQuery('modResource');
$c->select($modx->getSelectColumns('modResource'));
$c->limit(10);
if ($c->prepare() && $c->stmt->execute()) {
  while ($row = $c->stmt->fetch(PDO::FETCH_ASSOC)) {
    $res .= $modx->getChunk('modx', $row);
  }
}
echo number_format(microtime(true) - $modx->startTime, 4), 's<br>';
echo number_format(memory_get_usage() / 1048576, 4), 'mb<br>';
echo $res;
```

And for pdoTools:

```php
<?php
define('MODX_API_MODE', true);
require 'index.php';

$modx->getService('error','error.modError');
$modx->setLogLevel(modX::LOG_LEVEL_FATAL);
$modx->setLogTarget(XPDO_CLI_MODE ? 'ECHO' : 'HTML');
$pdoTools = $modx->getService('pdoTools');

$res = '';
$c = $modx->newQuery('modResource');
$c->select($modx->getSelectColumns('modResource'));
$c->limit(10);
if ($c->prepare() && $c->stmt->execute()) {
  while ($row = $c->stmt->fetch(PDO::FETCH_ASSOC)) {
    $res .= $pdoTools->getChunk('fenom', $row);
    //$res .= $pdoTools->getChunk('modx', $row);
  }
}
echo number_format(microtime(true) - $modx->startTime, 4), 's<br>';
echo number_format(memory_get_usage() / 1048576, 4), 'mb<br>';
echo $res;
```

As pdoTools understands both syntaxes, for it 2 tests - in mode tags MODX, and in mode Fenom.
Scripts have `limit = 10`, table shows numbers with its increase:

| Limit | MODX             | pdoTools (MODX)  | pdoTools (Fenom) |
|-------|------------------|------------------|------------------|
| 10    | 0.0369s 8.1973mb | 0.0136s 7.6760mb | 0.0343s 8.6503mb |
| 100   | 0.0805s 8.1996mb | 0.0501s 7.6783mb | 0.0489s 8.6525mb |
| 500   | 0.2498s 8.2101mb | 0.0852s 7.6888mb | 0.0573s 8.6630mb |
| 1000  | 0.4961s 8.2232mb | 0.1583s 7.7019mb | 0.0953s 8.6761mb |

Now, let us complicate chunks - add to them URL generation for resource and output `menutitle`:

:::code-group

```modx
<p><a href="[[~[[+id]]]]">[[+id]] - [[+menutitle:default=`[[+pagetitle]]`]]</a></p>
```

```fenom
<p><a href="{$_modx->makeUrl($id)}">{$id} - {$menutitle ?: $pagetitle}</a></p>
```

:::

| Limit | MODX             | pdoTools (MODX)  | pdoTools (Fenom) |
|-------|------------------|------------------|------------------|
| 10    | 0.0592s 8.2010mb | 0.0165s 7.8505mb | 0.0346s 8.6539mb |
| 100   | 0.1936s 8.2058mb | 0.0793s 7.8553mb | 0.0483s 8.6588mb |
| 500   | 0.3313s 8.2281mb | 0.2465s 7.8776mb | 0.0686s 8.6811mb |
| 1000  | 0.6073s 8.2560mb | 0.4733s 7.9055mb | 0.1047s 8.7090mb |

As you see, both pdoTools variants are faster than the native MODX parser at every limit. At `limit = 10` Fenom is slower than pdoTools in MODX syntax: the chunk template is compiled once per chunk per process (and per request), and ten rows do not amortize it yet. From about 100 rows Fenom also beats the MODX syntax.

:::

#### Re-check on MODX 2 and MODX 3

On 15 December 2026 the same chunks were re-run on MODX 2.8.8 + PHP 7.4 (pdoTools 2.x) and MODX 3.2.4 + PHP 8.2 (pdoTools3) stands with a different method: rows fetched upfront, only the `getChunk` loop timed, median of 5 runs after one warm-up run. The stands hold 395 and 265 resources, so rows cycle to reach limits 500 and 1000. All three variants produce byte-identical output at every limit.

1000 rows, seconds (simple chunk; then complex chunk with link and `menutitle`):

| Line | Chunk | MODX | pdoTools (MODX) | pdoTools (Fenom) |
| --- | --- | --- | --- | --- |
| 2.x (MODX 2) | simple | 0.1148 | 0.0127 | 0.0029 |
| 2.x (MODX 2) | complex | 0.1423 | 0.0830 | 0.0073 |
| 3.x (MODX 3) | simple | 0.1296 | 0.0158 | 0.0059 |
| 3.x (MODX 3) | complex | 0.1616 | 0.0954 | 0.0141 |

Cold Fenom start (first chunk render in the process, no warm-up) at 1000 rows: 0.0141 s on MODX 2 and 0.0344 s on MODX 3, against 0.0029/0.0059 s warm; at 10 rows compilation alone makes 0.0137/0.0267 s. So the historical conclusions hold on both lines: pdoTools is faster than the native parser, Fenom is fastest on large row sets, and compilation eats its advantage on small ones. The `pdotools_fenom_cache` setting stores compiled code between requests; on small chunks the difference was within noise on the stand.

## Disabling

If you need to return to the native MODX parser temporarily, you can do it since pdoTools version 2.8.1.

It depends on the component line:

- **pdoTools 2.x (MODX 2)**: set the **parser_class** system setting to **modParser**. To enable pdoParser again, set its name back in this setting.
- **pdoTools 3.x (MODX 3)**: set the **modParser.class** system setting to **modParser** (the standard MODX parser). To enable pdoParser again, restore the value `\ModxPro\PdoTools\Parsing\Parser`.

## Problems and solutions

When you use pdoParser with the Fenom template engine, the site may show a white screen instead of a page. Sergey Shlokov explains the cause in [Why ignore tag does not work](https://modzone.ru/blog/2017/10/06/why-doesnt-work-tag-ignore/).

If the front end returns a white page or a 500 error and the log contains an entry like this:

```php
(ERROR @ /public_html/core/components/pdotools/model/pdotools/pdotools.class.php : 582) Unexpected token 'm' in expression in file:chunks/metrika.tpl line 3, near '{(m' <- there
```

Fenom tried to process a construct in curly braces and did not recognize it. Use one of the solutions below.

### Spaces around curly braces

Put spaces around curly braces, no extra manipulation needed.

```js
function(){ //code }
```

### Tag {ignore}

Often inconvenient to add spaces around braces, as code may be large, it may grow, easy to miss a brace. Use tag {ignore}

```fenom
{ignore}
  function(){ //code }
{/ignore}
```

Note, that fenom does not work inside this tag.
Tag {ignore} must be in iteration, after which no more Fenom tags. Unfortunately not always achievable.
The situation still occurs with file elements.

### From modzone site author

If {ignore} did not help, article linked above has two solutions.

1. Specify to template cached tag `[[*content]]` instead of `{$_modx->resource.content}`.
2. Move block with {ignore} to resource (often such tags go in chunks).

### JS code at the page bottom

Use the `jsToBottom` modifier to include JS code.
@iWatchYouFromAfar gives example code:

```fenom
{'
<script type="text/javascript">
  {Google Analytics or Yandex.Metrica script}
</script>
' | jsToBottom : true}
```

### Custom ignore modifier

You can also write custom ignore modifier using event **pdoToolsOnFenomInit**. Much better, than separate snippet for this. Useful when, you use `{}` outside JS code, e.g. in element markup.

```php
<?php
/** @var modX $modx */
switch ($modx->event->name) {
  case 'pdoToolsOnFenomInit':
    $fenom->addModifier('ignore', function ($input) {
      $output = '{ignore}' . $input . '{/ignore}';
      return $output;
    });
    break;
}
```

Usage:

```fenom
<div data-attr='{'{"0":{"items":1,"nav":"false"},"100":{"items":2}}' | ignore}'>
```

### Examples

#### Running snippets in Fenom

**Method 1:**

```fenom
{'!pdoPage' | snippet: [
  'parents' => $_modx->resource.id,
  'limit' => 7,
  'toPlaceholder' => 'result'
]}
{$_modx->getPlaceholder('result')}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

**Method 2:**

```fenom
{$_modx->runSnippet('!pdoPage', [
  'parents' => $_modx->resource.id,
  'limit' => 7,
  'toPlaceholder' => 'result'
])}

{$_modx->getPlaceholder('result')}
{$_modx->getPlaceholder('page.total')}
{$_modx->getPlaceholder('page.nav')}
```

To call pdopage without params:

Method 1:

```fenom
{'!pdoPage' | snippet}
```

Method 2:

```fenom
{$_modx->runSnippet('!pdoPage')}
```

#### Condition IF

Set current page id to variable

```fenom
{set $id = $_modx->resource.id}
```

Condition:

```fenom
{if $id == '1'}
<p>Main page</p>
{else}
<p>Not main</p>
{/if}
```

#### IF with ternary operator

Set current page id to variable

```fenom
{set $id = $_modx->resource.id}
```

Condition:

```fenom
{$id == '1' ? '<p>Main page</p>' : '<p>Not main</p>'}
```

#### Output chunk

```fenom
{include 'myChunk'}
```

Getting value TV for arbitrary resource:

```fenom
{7 | resource: 'tv_name'}
```

**7** — id resource

#### Vendor info in miniShop2 (MODX 2 with miniShop2 only)

```fenom
{$_modx->makeUrl($_pls['vendor.resource'])}
{$_pls['vendor.name']}
{$_modx->getPlaceholder('vendor.name')}
```

#### Getting image via variable with dot ($\_pls)

```fenom
{$_pls["tv.img"] | phpthumbon : "w=300&h=200&zc=1"}

// Without prefix

{$img | phpthumbon : "w=300&h=200&zc=1"}
```

#### Getting preview images in cart

```fenom
{if $product['120x90']?}
  <img src="{$product['120x90']}" alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
{else}
  <img src="{'assets_url' | option}components/minishop2//web/ms2_small.png"
  srcset="{'assets_url' | option}components/minishop2/img/web/ms2_small@2x.png 2x"
  alt="{$product.pagetitle}" title="{$product.pagetitle}"/>
{/if}
```

#### Output current year

```fenom
{'' | date : 'Y'}
```

#### Output full URL current page with protocol + canonical

```fenom
{$_modx->makeUrl($_modx->resource.id, '', '', 'full')}
<link rel="canonical" href="{$_modx->makeUrl($_modx->resource.id, '', '', 'full')}">
```

#### Output base URL

```fenom
<base href="{$_modx->config.site_url}">
```

#### meta robots

```fenom
{if $_modx->resource.searchable}
  <meta name="robots" content="index, follow">
{else}
  <meta name="robots" content="noindex, nofollow">
{/if}
```

Index/noindex checkbox in resource: Searchable.

#### title

Output extended title in title, if not filled then output simple title

```fenom
<title>{$_modx->resource.longtitle ?: $_modx->resource.pagetitle} | {$_modx->config.site_name}</title>
```

#### Output author name content

```fenom
<meta name="author" content="{$_modx->user.fullname}">
```

#### Remove circular link from main page

Many SEO experts, believe that logo on main page should not link to itself, you can write such condition.

```fenom
{if $_modx->resource.id != 1}
  <a class="logo" href="{1 | url}" title="Go to main page" >
  <img src="images/logotip.png" alt="{'site_name' | config}, go to main"></a>
{else}
  <div class="logo"><img src="images/logotip.png" alt="{$_modx->config.site_name}"></div>
{/if}
```

### Output chunk on specific resource

Often carousels are used only on main page and to avoid separate template for main, output slider in separate chunk and call with such construct:

```fenom
{if $_modx->resource.id == 1}{include 'slider'}{/if}
```

### Output chunks by template ID

```fenom
{include ('tpl.' ~ $_modx->resource.template)}
```

### Output date

```fenom
{$_modx->resource.publishedon | date_format:"%d-%m-%Y %H:%M:%S"}
```

#### Remove spaces from phone

E.g. with `ClientConfig` we created system setting phone with value `8 800 7000 700` and need to remove spaces from value `tel`, call will be:

```fenom
<a href="tel:{$_modx->config.phone  | preg_replace : '/[^0-9+]/' : ''}">  {$_modx->config.phone}</a>
```

#### Output MIGX via fenom

Output migx using fenom for current resource

```fenom
{set $rows = $_modx->resource.elements | fromJSON}
{foreach $rows as $idx => $row}
  {$row.image}
{/foreach}
```

where `elements` migx TV name.

#### Output migx using fenom for arbitrary resource

```fenom
{set $rows = ID | resource : 'elements' | fromJSON}
{foreach $rows as $idx => $row}
  {$row.image}
{/foreach}
```

where `ID` id resource TV to output, `elements` migx TV name.

#### Image resize using phpthumbon via fenom

```fenom
{$img | phpthumbon : "w=220&h=150&zc=1"}
```

## Summary

Let's summarize capabilities of parser pdoTools:

- Fast execution
- Support for tags fastField
- Support for template engine Fenom
- Inheritance templates
- Extending templates
- Safe access to advanced functions MODX

pdoTools is distributed from the [official repo](http://modx.com/extras/package/pdotools) and the [modstore.pro repo](https://modstore.pro/pdotools), which allows hoping for wider development of templating technology in MODX.

## See also

- [File elements](/en/components/pdotools/file-elements) — the `@FILE` binding and the `file:`/`template:` sources.
- [pdoParser](/en/components/pdotools/classes/pdoparser) — the parser class and its settings.
- [MODX 2 and MODX 3: differences](/en/components/pdotools/differences)
