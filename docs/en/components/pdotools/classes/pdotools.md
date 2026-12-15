---
title: The pdoTools class
description: 'The main component class. pdoFetch/Fetch extends it; pdoParser/Parser extends modParser.'
---

# pdoTools

The main component class. `pdoFetch`/`Fetch` extends it; `pdoParser`/`Parser` extends `modParser`, while `pdoMenu`/`pdoPage` (2.x) and Support classes (3.x) are standalone.

## Initialization

Simple initialization:

```php
$pdoTools = $modx->getService('pdoTools');
```

**pdoTools 2.x (MODX 2)** uses global classes initialized through services, as below. **pdoTools 3.x (MODX 3)** puts classes in the `ModxPro\PdoTools` namespace (`CoreTools`, `Fetch`, `Parsing\Parser`); the package has no `model/` directory, and `getService('pdoTools')` takes no config argument: services read config from `pdotools_config`. Details: [Classes](/en/components/pdotools/).

The method returns an instance of the pdoTools core class. With a substitution class set in system settings, the service returns its instance in 3.x; in 2.x snippets use the substitution through the `pdoTools.class` setting.

To use a custom or extended class, set its path in system settings and initialize like this:

```php
$fqn = $modx->getOption('pdoTools.class', null, 'pdotools.pdotools', true);
$path = $modx->getOption('pdotools_class_path', null, MODX_CORE_PATH . 'components/pdotools/model/', true);
if ($pdoClass = $modx->loadClass($fqn, '', false, true)) {
  $pdoTools = new $pdoClass($modx, $scriptProperties);
}
elseif ($pdoClass = $modx->loadClass($fqn, $path, false, true)) {
  $pdoTools = new $pdoClass($modx, $scriptProperties);
}
else {
  $modx->log(modX::LOG_LEVEL_ERROR, 'Could not load pdoTools from "' . $path . '".');
  return false;
}
$pdoTools->addTime('pdoTools loaded');
```

This pattern is used in pdoTools 2.x snippets, so you can change their behavior with your own pdoTools class. In 3.x snippets get classes through services and fully qualified names, without `loadClass`.

## Logging

pdoTools can log what it does. Methods:

- **addTime($message, $delta = null)** — add a new log entry; with an empty `$delta` or `0`, the duration is computed automatically
- **getTime($string=true)** — add final time and return either a formatted string (default) or a list of `['time' => …, 'message' => …]` entries

Example:

```php
$pdo = $modx->getService('pdoTools');
$pdo->addTime('pdoTools initialized');
print_r($pdo->getTime());
```

Output:

```
0.0000150: pdoTools initialized
0.0000272: <b>Total time</b>
1 572 864: <b>Memory usage</b>
```

You can load pdoTools in your own snippet just for logging. Built-in snippets in 3.x put timing after **&showLog**=`1` into a placeholder, e.g. `[[+pdoResourcesLog]]`. See [showLog](/en/components/pdotools/general-properties#showlog).

## Caching

pdoTools can cache arbitrary data for the request. You can use this too.

- **setStore**($name, $object, $type = "data") — add data to the temporary store.
- **getStore**($name, $type = "data") — get data or null.

Example: cache user names during the snippet so you don't query every time. Check the cache first. If missing, load and store:

```php
foreach ($users as $id) {
  $user = $pdo->getStore($id, 'user');
  if ($user === null) {
    if (!$user = $modx->getObject('modUser', $id)) {
      $user = false;
    }
    $pdo->setStore($id, $user, 'user');
  }
  elseif ($user === false) {
    echo 'User not found: id = ' . $id;
  }
  else {
    echo $user->get('username');
  }
}
```

Here we use the separate type `user` so we don't clash with other snippets. The cache can return `null` (not loaded yet) or `false` (not found). In any case, only one DB query per user.

pdoTools uses this for chunk calls. Data is kept only for the request; it is not written to disk.

For persistent cache, use MODX-style methods:

- **setCache**($data=[], $options=[]) — save `$data` to cache; key is built from `$options`
- **getCache**($options = []) — get data by `$options`

Cache is written to disk. You can pass cache time in the options array:

```php
$pdo = $modx->getService('pdoTools');
$options = array(
  'user' => $modx->user->get('id'),
  'page' => @$_REQUEST['page'],
  'cacheTime' => 10,
);
$pdo->addTime('pdoTools loaded');
if (!$data = $pdo->getCache($options)) {
  $pdo->addTime('Cache miss, generating data');
  $data = array();
  for ($i = 1; $i <= 100000; $i++) {
    $data[] = rand();
  }
  $data = md5(implode($data));
  $pdo->setCache($data, $options);
  $pdo->addTime('Data saved to cache');
}
else {
  $pdo->addTime('Data loaded from cache');
}
print_r($data);
```

So a different user and page get different cached data.

First run may show:

```
0.0000281: pdoTools loaded
0.0004001: No cached data for key "default/e713939a1827e7934ff0242361c06b4b10c53d97"
0.0000079: Cache miss, generating data
0.0581820: Saved data to cache "default/e713939a1827e7934ff0242361c06b4b10c53d97"
0.0000181: Data saved to cache
0.0586412: Total time
1 835 008: Memory usage
```

Later:

```
0.0000310: pdoTools loaded
0.0007479: Retrieved data from cache "default/e713939a1827e7934ff0242361c06b4b10c53d97"
0.0000081: Data loaded from cache
0.0007918: Total time
1 572 864: Memory usage
```

pdoTools logs cache operations, so you don't have to.

## Utilities

Two methods.

**makePlaceholders**(array $array = [], $plPrefix = '', $prefix = '[[+', $suffix = ']]', $uncacheable = true)

Takes a key => value array and returns two arrays (placeholders => values) for templating. First param is the data array; then you can set prefix for placeholders, opening/closing delimiters, and disable uncacheable placeholder generation.

Two more core utilities sit nearby: `makeUrl()` builds resource URLs through the core, and `clearFileCache()` clears the compiled template file cache. Core config: a public `config` property in 2.x, a `config()` method in 3.x; exact cache keys in 3.x come from `getExactCache()` and `setExactCache()`.

Other public core methods: `getFenom()` returns the Fenom templating engine, `defineChunk()` picks a chunk by row properties, `fastProcess()` processes tags one by one (see `&fastMode` below), `debugParserModifier()` and `debugParserMethod()` debug parser modifiers and methods; 2.x also has a `fenom()` method. The public `idx` property counts selection rows. In 2.x the `$parser`, `$fenom` and `$ignores` properties are public; in 3.x they do not exist, and `$config`, `$store`, `$timings` and `$modx` are protected (config via `config()`).

```php
$data = array(
  'key1' => 'value1',
  'key2' => 'value2',
);

$pls = $pdo->makePlaceholders($data);
print_r($pls);
```

Result:

```php
Array
(
  [pl] => Array
    (
      [key1] => [[+key1]]
      [!key1] => [[!+key1]]
      [key2] => [[+key2]]
      [!key2] => [[!+key2]]
    )

  [vl] => Array
    (
      [key1] => value1
      [!key1] => value1
      [key2] => value2
      [!key2] => value2
    )
)
```

Then process HTML:

```php
$html = str_replace($pls['pl'], $pls['vl'], $html);
```

- **buildTree**($resources, $id = 'id', $parent = 'parent', array $roots = []) — builds a tree from a flat resource array; used by [pdoMenu](/en/components/pdotools/snippets/pdomenu).

```php
$pdo = $modx->getService('pdoFetch');
$resources = $pdo->getCollection('modResource');
$tree = $pdo->buildTree($resources);
print_r($tree);
```

You get the site resource tree. Note: **getCollection()** requires [pdoFetch](/en/components/pdotools/classes/pdofetch).

## Chunk handling (templating)

The main method is **getChunk()**: it loads a chunk and replaces placeholders with full processing. Simpler tools sit next to it: `parseChunk()` only substitutes values without full processing, and `runSnippet()` executes a snippet by name or from a file.

[pdoParser](/en/components/pdotools/classes/pdoparser) processes all placeholders it can. One rule: the placeholder must have no conditions (no `?`); output filters are handled by pdoParser. So:

- `[[%tag]]` — lexicon string
- `[[~id]]` — link
- `[[+tag]]` — normal placeholders
- `[[++tag]]` — system placeholders
- `[[*tag]]` — resource placeholders

getChunk also supports chunk types:

- @**INLINE**, @**CODE** — chunk from string
- @**FILE** - chunk from a file. By default, `html` and `tpl` files are allowed for chunks and `php` for snippets (the chunk extension list is changed by the `pdotools_file_chunk_extensions` setting), and the directory is set by the **pdotools_elements_path** system setting; the per-call `elementsPath` parameter sets a different directory (it wins over the setting in 3.2.0+; in 2.x it works the deprecated way with the `tplPath` alias).
- @**TEMPLATE** — chunk from site template (by id or name)
- @**CHUNK** or plain string (no @) — chunk from DB

Example:

```php
$tpl = '@INLINE <p>[[+param]] - [[+value]]</p>';
$res = '';
for ($i = 1; $i <= 10000; $i++) {
  $pls = array('param' => $i, 'value' => rand());
  $res .= $pdo->getChunk($tpl, $pls);
}
print_r($pdo->getTime());
print_r($res);
```

This code historically printed 10,000 rows noticeably faster than `$modx->getChunk()`. Re-checked on 15 December 2026 on MODX 2.8.8 + PHP 7.4 and MODX 3.2.4 + PHP 8.2 stands (median of 3 runs, processing loop only): pdoTools `@INLINE` in MODX syntax took 0.025/0.052 s, Fenom `@INLINE` 0.028/0.065 s, and native MODX with a regular chunk of the same content 0.73/0.86 s. Compare against a regular chunk: `$modx->getChunk('@INLINE ...')` returns an empty string on both MODX 2 and MODX 3. For pdoTools the `@INLINE`/regular difference is small: 0.025 vs 0.022 s on MODX 2 and 0.052 vs 0.050 s on MODX 3. Keep chunks simple, avoid conditions where possible, and use pdoTools.

For simple “empty / not empty” you can use “fast placeholders”. They work in **2.x (MODX 2)** and **3.2.0+ (MODX 3)**; the mechanism was removed in 3.0–3.1, where the `<!--pdotools_…-->` comment stayed in the output as is:

1. Chunk has a tag, e.g. `[[+tag]]`.
2. Chunk has an HTML comment:

```
<!--pdotools_tag value when tag is not empty-->
<!--pdotools_!tag value when tag is empty (since 1.9.3)-->
```

The comment name is prefix + tag name. Prefix is set by **&nestedChunkPrefix**.

Why put the value in a comment? So the chunk still works if processed by something other than pdoTools.

Example:

```php
$tpl = '@INLINE
  <p>[[+tag]]</p>
  <!--pdotools_tag [[+tag]] - value when tag not empty-->
  <!--pdotools_!tag value when tag is empty (since 1.9.3)-->
';

$pls = array('tag' => 1);
echo $pdo->getChunk($tpl, $pls);

$pls = array('tag' => 0);
echo $pdo->getChunk($tpl, $pls);
```

Output:

```
<p>1</p>
1 - value when tag not empty

<p>0</p>
value when tag is empty (since 1.9.3)
```

You can put other placeholders or the tag value inside the fast placeholder. Less powerful than MODX filters, but much faster.

**&fastMode** — bypasses full chunk processing by the native parser: each tag still goes through `processTag()` one by one, and unprocessed tags are stripped. In recent pdoTools versions it is rarely needed: if no `[[` remains after pdoParser processing, the result is returned without full `modChunk::process` handling.

Since 2.0 pdoTools includes the [Fenom](https://github.com/fenom-template/fenom/tree/master/docs/ru#readme) template engine, so you can avoid MODX tags and use more logic in chunks. See [pdoParser](/en/components/pdotools/classes/pdoparser) for Fenom.
