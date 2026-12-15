---
title: File elements
description: 'pdoTools loads elements from files through getChunk, parseChunk, and runSnippet with the @FILE binding.'
---

# File elements

pdoTools can load and use elements from files through `getChunk`, `parseChunk` and `runSnippet` with the `@FILE` binding.

You can do this via API:

```php
if ($pdoTools = $modx->getService('pdoTools')) {
  $chunk = $pdoTools->getChunk('@FILE chunks/my_chunk.tpl', array('placeholder' => 'value'));

  $snippet = $pdoTools->runSnippet('@FILE snippets/my_snippet.php', array('param' => 'value'));
}
```

`parseChunk` loads the file and fills in the placeholders right away:

```php
$chunk = $pdoTools->parseChunk('@FILE chunks/my_chunk.tpl', array('placeholder' => 'value'));
```

By default, all elements are loaded from the directory specified in the system setting **pdotools_elements_path**.

You can specify an arbitrary directory directly when calling the method with the `elementsPath` parameter. In **3.2.0+ (MODX 3)** a non-empty value wins over the `pdotools_elements_path` system setting (passed values were ignored in 3.0–3.1). In **2.x (MODX 2)** `elementsPath` works together with its deprecated `tplPath` alias, which takes priority; passing either one writes a deprecation entry to the log:

```php
$chunk = $pdoTools->getChunk('@FILE chunks/my_chunk.tpl', array(
  'placeholder' => 'value',
  'elementsPath' => MODX_ASSETS_PATH . 'mydir/',
));
```

How the elements directory is chosen:

```mermaid
flowchart TD
  A["@FILE chunks/my_chunk.tpl"] --> B{"pdoTools version"}
  B -->|"2.x"| C{"tplPath passed?"}
  C -->|"yes"| D["Directory from tplPath"]
  C -->|"no"| E{"elementsPath passed?"}
  E -->|"yes"| F["Directory from elementsPath"]
  E -->|"no"| G["Directory from pdotools_elements_path"]
  B -->|"3.x"| H{"elementsPath passed?"}
  H -->|"yes"| F
  H -->|"no"| G
```

Extensions depend on the element type: `.html` and `.tpl` by default for chunks (the list is changed by the `pdotools_file_chunk_extensions` setting), `.php` only for snippets; `@FILE` does not work for templates.

## Working with Fenom

In Fenom, use this syntax for chunks. The `elementsPath` parameter in the examples below sets the elements directory for that call and wins over the `pdotools_elements_path` system setting. In 2.x the deprecated `tplPath` alias works next to it. Constants in Fenom are available only as `$.const.<name>`:

```fenom
{$_modx->getChunk('@FILE chunks/my_chunk.tpl', [
  'placeholder' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
])}

// or

{'@FILE chunks/my_chunk.tpl' | chunk : [
  'placeholder' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
]}
```

and for snippets:

```fenom
{$_modx->runSnippet('@FILE snippets/my_snippet.php', [
  'param' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
])}

// or

{'@FILE snippets/my_snippet.php' | snippet: [
  'param' => 'value',
  'elementsPath' => $.const.MODX_ASSETS_PATH . 'mydir/',
]}
```

### Caching

File-based snippets are not cached, but you can enable caching of compiled Fenom templates using setting **pdotools_fenom_cache**.

When this setting is enabled, the compiled template code is saved to the MODX cache under the key `pdotools/<binding>/<chunk name or id>` (content hash for INLINE chunks and pages). The Fenom file cache directory is set by the `pdotools_cache_path` option, which the package registers on install (default in 2.x is `MODX_CORE_PATH . 'cache/default/pdotools'`, in 3.x it is `MODX_CORE_PATH . 'cache/pdotools'`; compiled files live in its `file` subdirectory). Compiled-template caching and the `{cache}` block are covered in the [Parser](/en/components/pdotools/parser#cache-management).
When clearing the site cache, this directory is also cleared.

Caching chunks via the `@FILE` binding in MODX is somewhat redundant: Fenom is designed to work with file-based templates.
To fully use this advantage and Fenom's native file cache, load elements via the `file` source and Fenom syntax.

Note: if the elements directory does not exist, the `file:` source reads from `core/cache` and writes a warning to the log naming the requested and effective directories — check the path in the log.

Simple template loading:

```fenom
{include 'file:chunks/my_chunk.tpl'}
```

Template extension:

```fenom
{extends 'file:chunks/my_chunk.tpl'}

{block 'myblock'}
  Hello world!
{/block}
```

There is also the `template` source, which creates chunks from system `modTemplate` objects:

```fenom
{include 'template:MyTemplate'}

// or by id

{include 'template:1'}
```

If no source is specified, a regular chunk from the database is loaded:

```fenom
{include 'myChunk'}

// or by id

{include '10'}
```

Caching is disabled by default.

You can also try to cache only files without caching regular chunks from the database (verify the `auto_reload` behavior inside Fenom on a live site).
To do this, disable pdotools_fenom_cache and pass parameters directly to Fenom via setting **pdotools_fenom_options**:

```json
{
  "force_compile": false,
  "disable_cache": false,
  "force_include": false,
  "auto_reload": true
}
```

All Fenom parameters can be found [in its documentation](https://github.com/fenom-template/fenom/blob/master/docs/ru/configuration.md).

### Examples

How can you move site layout into files using pdoTools and Fenom?

For full functionality you need to enable system setting **pdotools_fenom_parser**.

#### Templates

Create as many templates as you need and assign them to resources. In the templates themselves, write:

```fenom
{include 'file:templates/my_template1.tpl'}
```

After that your template will load from disk and — with `auto_reload` — update without cache clearing (verify on a live site).

You cannot fully avoid creating templates in the database, even with a single line, since they are assigned to resources by `id`.

#### Chunks

Chunks are easier: they can be called and extended from anywhere.

For example, in the template `templates/my_template1.tpl` write:

```fenom
{include 'file:chunks/head.tpl'}
{include 'file:chunks/body.tpl'}
{include 'file:chunks/footer.tpl'}
```

Then the entire template loads from these file-based chunks.

#### Snippets

The same with snippets: nothing besides files needs to be created. Since this is PHP code, use the pdoTools method:

```fenom
{$_modx->runSnippet('@FILE snippets/my_snippet.php')}
```

When returning data from a snippet, use `return`.

#### Plugins

Plugins, like templates, need to be created in the database first, to **assign them events** they will react to.

After that, call your file-based snippet from this plugin via API:

```php
<?php

if ($pdoTools = $modx->getService('pdoTools')) {
  $pdoTools->runSnippet('@FILE plugins/my_plugin.php', $scriptProperties);
}

```

It will check and handle events. For example:

```php
<?php

switch ($modx->event->name) {
  case 'OnLoadWebDocument':
    echo '<pre>'; print_r($modx->resource->toArray()); die;
    break;
}
```

*This plugin needs to be assigned event **OnLoadWebDocument**. Event behavior and `$modx->event` inside a nested `runSnippet` depend on the MODX core — verify on a live site.*

The resulting file layout under `pdotools_elements_path`:

```text
pdotools_elements_path/
├── chunks/
│   ├── head.tpl
│   ├── body.tpl
│   ├── footer.tpl
│   └── my_chunk.tpl
├── snippets/
│   └── my_snippet.php
├── plugins/
│   └── my_plugin.php
└── templates/
    └── my_template1.tpl
```

### Conclusion

Thus you can move your templates, chunks, plugins and snippets into files.

This allows connecting a version control system and developing the site more conveniently from your favorite editor.
