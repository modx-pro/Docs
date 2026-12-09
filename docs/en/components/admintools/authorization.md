---
title: Login and lock
description: Manager login by email link and locking the manager panel
---

# Login and lock

## Email login

1. Create a separate resource and call `[[!adminLogin]]` in it. The snippet has one parameter, `tpl` (default `tpl.login.form`). An empty template is usually used so the form has no extra markup around it.
2. Set the resource ID in `admintools_loginform_resource`.
3. Enable `admintools_email_authorization`.

After that the manager login page leads to this resource. If the user is already logged in to the manager, the page redirects to the manager panel at once.

## How the link works

The form takes a user name or email. MODX looks for an active, non-blocked user and checks their `frames` permission. Without the permission the form answers "User not found": a permission denial looks the same as a missing user. If the user is found, a link is sent to their email.

- The link is valid for `admintools_authorization_ttl` seconds, 600 by default.
- The link is single-use and only opens from the same IP and user-agent as the request. The key is stored in the MODX cache.
- The sender and `Reply-To` are `emailsender`; the subject and body come from the `admintools:default` lexicon.
- While the link is alive, a repeated request answers "The authentication link has already been sent".

## Panel lock

- The "Lock" item in the user menu appears with `admintools_show_lockmenu`.
- `admintools_lock_timeout` sets minutes of inactivity before the automatic lock; `0` disables it.
- The lock screen replaces the manager page. The code is sent to `mgr/system/unlock`.
- If `admintools_unlock_code` is set, that code unlocks the panel. An empty value means unlocking with the user password.

## The mgr user on the site

`admintools_only_current_context_user` disables substituting the user from the `mgr` context for a guest on the site. Enable it if a guest must not see the administrator's data while the administrator is logged in to the manager in the same browser.
