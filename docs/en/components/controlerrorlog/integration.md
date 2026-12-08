---
title: Entry points and processors
description: connector.php, api.php and controlErrorLog processor responses
---

# Entry points and processors

## Entry points

| Address | What it serves | Protection |
| --- | --- | --- |
| `assets/components/controlerrorlog/connector.php` | Manager actions: `mgr/get`, `mgr/getfiles`, `mgr/copy`, `mgr/clear`, `mgr/download` | Manager session and MODX permissions |
| `assets/components/controlerrorlog/api.php` | `web/get`, `web/clear`, `web/download` | Session token (`token`) in the POST body |

`api.php` takes its parameters from the POST request. The session token is created when the page is rendered and kept in `$_SESSION['controlerrorlog']['token']`: 64 hexadecimal characters, compared in constant time (`hash_equals`).

| Condition | Response |
| --- | --- |
| No `action` field | `403 Access denied` |
| Invalid token | HTTP 403, JSON `{"success":false,"message":"Access denied"}` |
| Unknown action | HTTP 403, JSON `{"success":false,"message":"Request error!"}` |
| MODX failed to initialize | HTTP 500, JSON `{"success":false,"message":"Server initialization error!"}` |

All entry points look for `config.core.php` upwards from the script directory, so the site root may be deeper than the standard layout.

## Processors

| Action | Properties | What it does |
| --- | --- | --- |
| `mgr/get` | `file`, `includeContent` (`true` by default), `includeMessages` (`false` by default) | Reads the log and returns the data for the window |
| `mgr/getfiles` | — | Lists the main log and copies; creates an empty main file if it is missing |
| `mgr/copy` | `name` | Copies the main log, returns `file` |
| `mgr/clear` | `file` | Clears or deletes the selected log; `isDeleted: true` when the file was deleted |
| `mgr/download` | `file` | Describes a download: `download: true`, `file` and `headers` |
| `web/get` | `file`, `includeContent` | Runs `mgr/get` and keeps `tooLarge`, `size`, `empty`, `log`, `messages_count` and `config`; adds a text `message` for a large log |
| `web/clear` | — | Clears the main log through `mgr/clear` |
| `web/download` | `file` | Checks the session token and the `error_log_view` permission, streams the file |

`mgr/download` sends no headers and does not end the request: its response can be inspected through `runProcessor()`. `api.php` streams the file through `celDownloadResponder`.

```php
$corePath = $modx->getOption(
    'controlerrorlog_core_path',
    null,
    $modx->getOption('core_path') . 'components/controlerrorlog/'
);
$response = $modx->runProcessor('mgr/download', [], [
    'processors_path' => $corePath . 'processors/',
]);

if (!$response->isError()) {
    $data = $response->response['object']; // download, file, headers
}
```

## mgr/get response

| Field | Value |
| --- | --- |
| `name` | Name of the selected file |
| `log_filename` | Name of the main log |
| `log_file` | Relative name of the main log, for example `error.log` |
| `tooLarge` | `true` when the file is 1 MB or more |
| `size` | Size with a `Kb` or `Mb` unit, rounded to two decimals |
| `empty` | `true` when the size is 0 |
| `last` | How many lines are shown for a large log |
| `auto_refresh` | Value of the setting of the same name |
| `refresh_freq` | Refresh interval in milliseconds |
| `connector_url` | `connector.php` address |
| `log` | Log content or an empty string with `includeContent: false` |
| `allow_copy_deletion` | Value of the setting of the same name |
| `messages_count` | Number of parsed messages |
| `format_output` | Value of the setting of the same name |
| `collapsed` | Always `false` |
| `from_cache` | `true` when the response was assembled from the cache |
| `tpl` | Empty log table in HTML |
| `version_class` | `modx3` or `modx2` |
| `messages` | Only with `includeContent` and `includeMessages`, when the log is not large |

## includeMessages

The `includeMessages: true` property adds a `messages` array with the parsed entries.

| Field | When present |
| --- | --- |
| `date`, `time`, `type`, `message` | Always |
| `def`, `file`, `line` | When the line is parsed as an xPDO message |

The field does not appear:

- for a configuration-only request (`includeContent: false`);
- for a large log;
- through `web/get`.

Use the Smarty template from the `tpl` setting for custom manager output.

## Cache

The rendered log output is cached with `cache_table` on, under the `errorlog` key. The cache is invalidated when the render inputs change: log content, template name or file, `date_format`, lexicon strings, `format_output` or the message parser version.

The log hash for cron is stored separately, under the `error_log` key.

## File name from a request

The `file` property can be the main log name or a safe relative path to a `.log` file, for example `copies/old.log`. Other values are reduced to the file name inside the log directory. A value with a NUL byte is rejected. If the name has no `.log` extension and no such file exists, the request is rejected.
