# pdoUsers

Outputs site users via pdoTools, taking groups and roles into account.

## Parameters

Uses all [general pdoTools parameters](/en/components/pdotools/general-properties) except those specific to *modResource*, plus its own parameters. Exceptions: a comma-separated string `&select` does not work here (array or JSON only), and resource parameters (`&includeTVs`, `&includeContent`, `&useWeblinkUrl`) have no effect for `modUser`:

| Parameter         | Default | Description |
|-------------------|---------|-------------|
| **&groups**       |         | Comma-separated user groups. Names or ids. Prefix `-` excludes membership in the group: a user with another group stays in the output. |
| **&roles**        |         | Comma-separated roles. Names or ids. Prefix `-` excludes membership in the role: a user with another role stays in the output. |
| **&users**        |         | Comma-separated users. Username or id. Prefix `-` excludes the user. Output order follows the list order unless **&sortby** is set explicitly (or left at the default `modUser.id`). |
| **&showInactive** | `0`     | Include inactive users |
| **&showBlocked**  | `0`     | Include blocked users |
| **&returnIds**    |         | `1` returns a string of user ids instead of formatted results. All templates are ignored. |
| **&showLog**      | `0`     | In 3.x the log goes to placeholder `[[+pdoUsersLog]]`; in 2.x it is appended to the HTML (`<pre class="pdoUsersLog">`), and with `&returnIds` goes to placeholder `pdoUsers.log`. Requires an mgr session. [Details](../general-properties#showlog). |
| **&toPlaceholder**|         | If set, stores the result in a placeholder with this name instead of outputting. With `&return=`data`` no placeholder is set: the array is returned directly. |
| **&wrapIfEmpty**  |         | Output wrapper chunk even when no results. |
| **&tplWrapper**   |         | Wrapper chunk. Placeholder `[[+output]]`. Not used with **&toSeparatePlaceholders**. |

## Overridden pdoTools parameters

| Parameter  | Default      | Description |
|------------|--------------|-------------|
| **&class** | `modUser`    | User class. The snippet always builds joins, conditions and fields for `modUser`: another class cannot be selected with this parameter. |
| **&sortby**| `modUser.id` | Sort field. Multiple fields: JSON object only, e.g. `{"id":"ASC","username":"DESC"}` (not an array). Use `RAND()` for random order. |
| **&sortdir**| `ASC`       | Sort direction: "DESC" or "ASC". |

All templates are empty by default. For HTML, set at least **&tpl**.

::: warning Sensitive fields
Available fields: all `modUser` and profile fields except sensitive ones.

| Object | Excluded from the query |
| --- | --- |
| User | `password`, `cachepwd`, `salt`, `session_stale`, `remote_key`, `remote_data`, `hash_class` |
| Profile | `sessionid` |

Further row cleaning is controlled by the `pdotools_remove_user_sensitive_data` setting. In 3.x a query selecting a sensitive column is rejected.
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
