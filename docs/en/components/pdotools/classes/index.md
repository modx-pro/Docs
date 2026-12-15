---
title: Classes
description: 'The component core: pdoTools, pdoFetch, and pdoParser classes, obtaining instances, and class override settings.'
---

# Classes

The component core is split into 3 public classes: [pdoTools](/en/components/pdotools/classes/pdotools) (general), [pdoFetch](/en/components/pdotools/classes/pdofetch) (database), and [pdoParser](/en/components/pdotools/classes/pdoparser) (templating). Service classes for menus and pagination sit around them (`pdoMenu` and `pdoPage` in 2.x, Support classes in 3.x). You do not call them by hand.

## Which class when

| Class | When you need it |
|---|---|
| [pdoTools](/en/components/pdotools/classes/pdotools) | Rendering chunks from your own code: `getChunk()`, `parseChunk()`, `runSnippet()`, work log (`getTime()`). |
| [pdoFetch](/en/components/pdotools/classes/pdofetch) | Database selections in your own snippet: the query is assembled from parameters, rows arrive as arrays via PDO. It extends pdoTools, so calling both classes separately is unnecessary. |
| [pdoParser](/en/components/pdotools/classes/pdoparser) | The system page parser: processes simple MODX tags in content and templates. You do not call it directly; it is assigned as the parser class in settings. |

How you get the objects depends on the line:

**pdoTools 2.x (MODX 2)** — global classes: a plugin loads them on initialization (`OnMODXInit`), and `getService` creates objects on first use:

```php
$pdoTools = $modx->getService('pdoTools');
$pdoFetch = $modx->getService('pdoFetch');
$pdoParser = $modx->getService('pdoParser');
```

The third call depends on whether the `pdoParser` class is loaded (with the parser off, `getService('pdoParser')` may not work) — in practice you do not call the parser directly.

**pdoTools 3.x (MODX 3)**: classes in the `ModxPro\PdoTools` namespace (`CoreTools`, `Fetch`, `Parsing\Parser`). The package has no `model/` directory.

- The `pdoTools` and `pdoFetch` aliases work through `getService`.
- Config is not passed as an argument there: 3.x services read it from the `pdotools_config` service. Put the config array there before the call, as the package snippets do, or instantiate by fully qualified class name.
- There is no `pdoParser` alias in 3.x: use the `parser` service (`$modx->services->get('parser')`). A bare `new Parser($modx)` will not work: the constructor also requires `CoreTools`.

Core classes can be substituted with settings:

| Setting | What it sets | Line |
| --- | --- | --- |
| `pdotools_pdotools_class` | the `pdoTools` service class (`CoreTools`) | 3.x |
| `pdotools_fetch_class` | the `pdoFetch` service class (`Fetch`) | 3.x |
| `pdotools_paginator_class` | the paginator class (`Support\Paginator`) | 3.x |
| `pdotools_menubuilder_class` | the menu builder class (`Support\MenuBuilder`) | 3.x |
| `pdotools_fenom_class` | the Fenom class (`Parsing\Fenom\Fenom`) | 3.x |
| `pdoTools.class` | the `pdoTools` class (`pdotools.pdotools`) | 2.x |
| `pdotools_class_path` | the path to the `pdoTools` class | 2.x |
| `pdoFetch.class` | the `pdoFetch` class (`pdotools.pdofetch`) | 2.x |
| `pdofetch_class_path` | the path to the `pdoFetch` class | 2.x |

In 3.2.0+ the package registers these keys on install. The value must be a subclass of the base implementation: an invalid value is replaced with the default implementation.

pdoFetch extends pdoTools, so you don't need both. Use Fetch for database work, Tools otherwise.

You don't need to call the parser directly: the `modParser.class` setting only changes its class, and pdoTools uses the parser for chunk processing either way.
