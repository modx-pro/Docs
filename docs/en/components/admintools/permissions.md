---
title: Resource permissions
description: The "Permissions" tab in the resource form for guests, groups and users
---

# Resource permissions

The "Permissions" tab in the resource form decides who sees a page on the site. The rules are stored in the `admintools_permissions` table, separately from MODX ACL.

## How to enable

`admintools_alternative_permissions` (enabled by default) adds the tab to the resource form. The tab needs the `access_permissions` permission.

## Principals and weight

| Principal | Weight | Who it is |
| --- | --- | --- |
| Everyone | 0 | Any visitor |
| Guests | 1 | A visitor who is not logged in |
| Group | 10 | A MODX user group |
| User | 100 | A specific user |

A resource and principal pair allows one record. Priority is set only for groups: it orders rules within one weight.

## How the result is chosen

Rules are sorted by weight, then by priority, and applied in turn. Each matching rule overwrites the result, so the **last match wins**: a user rule overrides a group rule, a group overrides guests, guests override "Everyone". A group rule applies when the user is a member of that group.

If there are no rules, everyone is allowed.

On the site the check runs when the document loads: if the last matching rule denies access, MODX shows the "Access denied" page. A blocked or inactive logged-in user is logged out before the permission check.

## Example

Close a page to guests while keeping it for the Editors group:

| Principal | Status |
| --- | --- |
| Everyone | Allow |
| Guests | Deny |
| Editors | Allow |

A guest is denied by the weight 1 rule, while an Editors member is allowed by the weight 10 rule.
