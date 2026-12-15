---
title: Snippet pdoUsers
description: 'Outputs site users via pdoTools, taking groups and roles into account.'
---

# pdoUsers

Outputs site users via pdoTools, taking groups and roles into account.

## Parameters

Uses all [general pdoTools parameters](/en/components/pdotools/general-properties) except those specific to *modResource*, plus its own parameters. Exceptions: a comma-separated string `&select` applies to user fields; a JSON array sets fields per class. A JSON-like string that cannot be decoded is ignored with a log warning. Resource parameters (`&includeTVs`, `&includeContent`, `&useWeblinkUrl`) have no effect for `modUser`:

| Parameter         | Default | Description |
|-------------------|---------|-------------|
| **&groups**       |         | Comma-separated user groups. Names or ids. Prefix `-` excludes the users of that group (the name is resolved to an id): with exclusion-only sets, users without any membership are included too. |
| **&roles**        |         | Comma-separated roles. Names or ids. Prefix `-` excludes users with that role (the name is resolved to an id). |
| **&users**        |         | Comma-separated users. Username or id. Prefix `-` excludes the user. Output order follows the list order unless **&sortby** is set explicitly (or left at the default `modUser.id`). Unknown positive names log a warning and force an empty result instead of everyone; matching is case-insensitive and empty tokens are skipped. |
| **&showInactive** | `0`     | Include inactive users |
| **&showBlocked**  | `0`     | Include blocked users |
| **&returnIds**    |         | `1` returns a string of user ids instead of formatted results. All templates are ignored. |
| **&showLog**      | `0`     | In 3.x the log goes to placeholder `[[+pdoUsersLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoUsersLog">`), and with `&returnIds` goes to placeholder `pdoUsers.log`. Requires an mgr session. [Details](/en/components/pdotools/general-properties#showlog). |
| **&toPlaceholder**|         | If set, stores the result in a placeholder with this name instead of outputting. With `&return=data` the placeholder is set before the array is returned. |
| **&wrapIfEmpty**  |         | Output wrapper chunk even when no results. |
| **&tplWrapper**   |         | Wrapper chunk. Placeholder `[[+output]]`. Not used with **&toSeparatePlaceholders**. |

## Overridden pdoTools parameters

| Parameter  | Default      | Description |
|------------|--------------|-------------|
| **&class** | `modUser`    | User class: `modUser` or a subclass (validated once; an invalid value logs a warning and falls back to `modUser`). Joins, conditions, and fields are built for the selected class. |
| **&sortby**| `modUser.id` | Sort field. Multiple fields: a JSON array of fields or a JSON object, e.g. `{"id":"ASC","username":"DESC"}`. Use `RAND()` for random order. |
| **&sortdir**| `ASC`       | Sort direction: "DESC" or "ASC". |

All templates are empty by default. For HTML, set at least **&tpl**.

::: warning Sensitive fields
Available fields: all `modUser` and profile fields except sensitive ones.

| Object | Excluded from the query |
| --- | --- |
| User | `password`, `cachepwd`, `salt`, `session_stale`, `remote_key`, `remote_data`, `hash_class` |
| Profile | `sessionid` |

Further row cleaning is controlled by the `pdotools_remove_user_sensitive_data` setting. In 3.x a query selecting a sensitive column is rejected as a whole; in 2.14.1 sensitive expressions are removed from `select` and fields from rows.
:::

## Examples

No parameters: the first 10 active, unblocked users; without `&tpl` each row is a `<pre>` field dump, not HTML:

::: code-group

```modx
[[!pdoUsers]]
```

```fenom
{'!pdoUsers' | snippet}
```

:::

Output users in Authors group:

::: code-group

```modx
[[!pdoUsers?
  &groups=`Authors`
  &tpl=`tpl.Authors.author`
  &sortdir=`asc`
]]
```

```fenom
{'!pdoUsers' | snippet : [
  'groups' => 'Authors',
  'tpl' => 'tpl.Authors.author',
  'sortdir' => 'asc',
]}
```

:::

With pdoPage/getPage:

::: code-group

```modx
[[!pdoPage?
  &element=`pdoUsers`
  &groups=`Authors`
  &tpl=`tpl.Authors.author`
  &sortdir=`asc`
]]
```

```fenom
{'!pdoPage' | snippet : [
  'element' => 'pdoUsers',
  'groups' => 'Authors',
  'tpl' => 'tpl.Authors.author',
  'sortdir' => 'asc',
]}
```

:::

Inline chunk:

::: code-group

```modx
[[!pdoUsers?
  &roles=`Member`
  &tpl=`@INLINE <p>Name - [[+fullname]], ID - [[+id]]</p>`
  &sortby=`id`
  &sortdir=`asc`
]]
```

```fenom
{'!pdoUsers' | snippet : [
  'roles' => 'Member',
  'tpl' => '@INLINE <p>Name - {$fullname}, ID - {$id}</p>',
  'sortby' => 'id',
  'sortdir' => 'asc',
]}
```

:::

## Demo

[Authors and friends output](https://modstore.pro/authors) from Simple Dream repo.

![Demo](/components/pdotools/screenshots/pdousers-demo.jpg)
