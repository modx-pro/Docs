---
title: getTickets3Sections
description: Outputs a list of ticket sections
---

# getTickets3Sections

Outputs a list of ticket sections.

**Call uncached.**

## Parameters

| Name | Default | Description |
| --- | --- | --- |
| **&depth** | `0` | Search depth from each parent |
| **&fastMode** | `1` (forced) | Only DB values go to the chunk. The snippet strips unprocessed MODX tags: filters, snippet calls |
| **&includeContent** | `0` | Select the `content` field of resources |
| **&includeTVs** | | TV list comma-separated. For example, “action,time” gives `[[+action]]` and `[[+time]]` placeholders |
| **&limit** | `10` | Selection limit |
| **&offset** | `0` | Skip results from the start |
| **&outputSeparator** | line break | Separator between rows |
| **&parents** | | Parent IDs comma-separated. By default selection is limited to the current parent; with `0` there is no limit |
| **&resources** | | Resource IDs comma-separated. A negative ID excludes the resource |
| **&showDeleted** | `0` | Show deleted resources |
| **&showHidden** | `0` | Show resources hidden in menu |
| **&showLog** | `0` | Debug log. Available only in `mgr` session |
| **&showUnpublished** | `0` | Show unpublished resources |
| **&sortby** | `views` | Sort field |
| **&sortdir** | `DESC` | Sort direction |
| **&toPlaceholder** | | Placeholder name instead of output |
| **&toSeparatePlaceholders** | | Split rows into placeholders with this prefix. Not used together with `&tplWrapper` |
| **&returnIds** | | Non-empty value returns IDs instead of HTML |
| **&tpl** | `tpl.Tickets3.sections.row` | Chunk for each result |
| **&tplWrapper** | | Wrapper for the whole output with `output` placeholder |
| **&wrapIfEmpty** | | Output `&tplWrapper` even when result is empty |
| **&tvPrefix** | | Prefix for TV placeholders, e.g. “tv.” |
| **&where** | | JSON-encoded string with extra selection conditions |

<!--@include: ../parts/tip-general-properties.md-->

## Examples

### Simple call

::: code-group

```fenom
{'!getTickets3Sections' | snippet}
```

```modx
[[!getTickets3Sections?]]
```

:::

### Sort by views

::: code-group

```fenom
{'!getTickets3Sections' | snippet : [
  'parents' => 0,
  'limit' => 20,
  'sortby' => 'views',
  'sortdir' => 'DESC',
]}
```

```modx
[[!getTickets3Sections?
  &parents=`0`
  &limit=`20`
  &sortby=`views`
  &sortdir=`DESC`
]]
```

:::
