---
title: Sendex
---
# Sendex

The snippet renders a subscribe or unsubscribe form and handles user actions.

Call it **uncached**: output depends on login state.

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1`]]
```

:::

## Parameters

| Parameter | Default | Description |
| --- | --- | --- |
| `&id` | — | Newsletter ID (`sxNewsletter`) |
| `&showInactive` | `0` | Show form for a disabled newsletter |
| `&msgClass` | `active` | CSS class for `[[+class]]` when `[[+message]]` is set |
| `&tplSubscribeAuth` | `tpl.Sendex.subscribe.auth` | Chunk for logged-in users |
| `&tplSubscribeGuest` | `tpl.Sendex.subscribe.guest` | Chunk for guests |
| `&tplUnsubscribe` | `tpl.Sendex.unsubscribe` | Unsubscribe chunk. The snippet also renders this chunk as the confirmation form for email unsubscribe links |
| `&tplConfirm` | `tpl.Sendex.confirm` | Confirmation form chunk, shown when a confirmation email link is opened |
| `&tplActivate` | `tpl.Sendex.activate` | Email confirmation chunk |
| `&linkTTL` | `1800` | Confirmation link lifetime, in seconds |

The transport package registers these parameters as element properties. You can set them in the snippet properties in the manager or in the call.

## Parameters that override system settings

The first four parameters fall through to the system setting when empty:

| Parameter | Default | Description |
| --- | --- | --- |
| `&confirmEmail` | `sendex_confirm_email` (`1`) | Guests must confirm by email |
| `&confirmRateLimit` | `sendex_confirm_rate_limit` (`60`) | Interval between confirmation emails, in seconds; `0` disables the limit |
| `&csrfProtect` | `sendex_csrf_protect` (`1`) | CSRF for POST subscribe/unsubscribe (email `code` unsubscribe is exempt) |
| `&sendex_unsubscribe_require_confirm` | `sendex_unsubscribe_require_confirm` (`1`) | Require the confirmation form for GET email unsubscribe links |
| `&loadJs` | `1` | Load `assets/components/sendex/js/web/sendex.js` |
| `&widgetKey` | *(empty)* | Widget key when several forms share one page |

## Form chunk placeholders

| Placeholder | MODX | Fenom |
| --- | --- | --- |
| Newsletter ID | `[[+id]]` | `{$id}` |
| Name | `[[+name]]` | `{$name}` |
| Description | `[[+description]]` | `{$description}` |
| Message | `[[+message]]` | `{$message}` |
| CSS class | `[[+class]]` | `{$class}` |
| Error flag | `[[+error]]` | `{$error}` |
| Widget key | `[[+widget_key]]` | `{$widget_key}` |
| CSRF token | `[[+csrf_token]]` | `{$csrf_token}` |
| Subscriber code | `[[+code]]` | `{$code}` |
| PRG flags | `[[+sx_subscribed]]`, `[[+sx_confirmed]]`, `[[+sx_unsubscribed]]` | `{$sx_subscribed}`, `{$sx_confirmed}`, `{$sx_unsubscribed}` |

The PRG flags equal `1` after a redirect following the respective action and are available in the form chunk.

For logged-in users the chunk also receives `modUser` and Profile fields (`[[+username]]` / `{$username}`, `[[+email]]` / `{$email}`, etc.).

## Subscription flows

### Logged-in user

One click → `subscribe(userId)`. Email comes from Profile. If a guest row with the same email exists, `user_id` is attached.

### Guest with confirmation (default)

1. POST `sx_action=subscribe` + `email`
2. Sendex stores a hash in modDbRegister (`/sendex/subscribe/`, TTL 30 min by default, the `&linkTTL` parameter)
3. Sends mail with chunk `tplActivate` and link `sx_action=confirm&hash=...&newsletter_id=...`
4. Opening the link (GET) shows the confirmation form from chunk `tplConfirm`
5. Submitting the form (POST) → `confirmEmail()` consumes the hash and creates the subscription with `source=confirm`

A guest who is already subscribed gets the same message as after a confirmation request. Sendex sends no second confirmation email. A logged-in user instead sees an explicit "already subscribed" message.

### Guest without confirmation

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'confirmEmail' => 0]}
```

```modx
[[!Sendex? &id=`1` &confirmEmail=`0`]]
```

:::

Or system setting `sendex_confirm_email=No` → subscription with `source=guest`.

### Confirm link from email

Landing page query parameters:

| Parameter | Value |
| --- | --- |
| `sx_action` | `confirm` |
| `hash` | hash from modDbRegister |
| `newsletter_id` | newsletter ID |

The snippet on the page handles them automatically; no separate call needed.

Opening the link (GET or HEAD) does **not** create the subscription: the snippet shows a confirmation form. The subscription completes after the form is submitted (POST). Only then does the snippet consume the hash. Mail scanners that open links at delivery time cannot confirm the subscription for the recipient.

```mermaid
sequenceDiagram
    participant Guest as Guest
    participant Form as Sendex form
    participant Mail as Confirm mail
    participant Landing as Landing page

    Guest->>Form: email + subscribe
    Form->>Mail: tplActivate + link
    Guest->>Landing: sx_action=confirm (GET)
    Landing-->>Guest: tplConfirm form
    Guest->>Landing: submit form (POST)
    Landing->>Form: confirmEmail
    Form->>Guest: success message
```

## Unsubscribe

### On the site

Logged-in subscribers see an unsubscribe form. POST `sx_action=unsubscribe` with subscriber `code`.

### From email link

The page must call the Sendex snippet:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1`]]
```

:::

Query parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `sx_action` | yes | `unsubscribe` |
| `code` | yes | `sxSubscriber.code` |
| `newsletter_id` | no | Newsletter ID; snippet resolves by `code` if `&id` differs |

Confirm/unsubscribe links **omit** `sendex_widget_key`. Keep one snippet without `&widgetKey` on the landing page.

By default, a plain GET on this link does **not** remove the subscriber: the snippet shows the confirmation form from chunk `tpl.Sendex.unsubscribe`. The unsubscribe runs after the form is submitted (POST). A mail scanner that opens the link at delivery time cannot unsubscribe the recipient.

Turn the confirmation form off with the `sendex_unsubscribe_require_confirm=No` setting or the `&sendex_unsubscribe_require_confirm=0` parameter on the landing widget. GET then unsubscribes at once.

Letters also carry RFC 8058 headers: `List-Unsubscribe` with the same link and, for HTTPS links, `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. A mail client with one-click support POSTs to that link with the body `List-Unsubscribe=One-Click`. The address is unsubscribed without opening the page. The request authenticates by the subscriber `code` in the link.

```mermaid
flowchart TD
    SiteForm[Form on the site] -->|POST unsubscribe + code| Done[Subscriber unsubscribed]
    EmailLink[GET link from email + code] --> CheckConfirm{sendex_unsubscribe_require_confirm?}
    CheckConfirm -->|yes| ConfirmForm[tpl.Sendex.unsubscribe form]
    ConfirmForm -->|POST unsubscribe + code| Done
    CheckConfirm -->|no| Done
    MailClient[Mail client, RFC 8058] -->|POST List-Unsubscribe=One-Click without opening the page| Done
```

## AJAX

By default the snippet loads `sendex.js`. Forms with `data-sendex-widget`, `data-sendex-form`, `data-sendex-message` submit via `fetch` without reload.

Server response:

```json
{"success": true, "message": "...", "html": "..."}
```

AJAX is detected via `X-Requested-With: XMLHttpRequest`, `ajax=1`, or `sendex_ajax=1`.

Disable JS:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'loadJs' => 0]}
```

```modx
[[!Sendex? &id=`1` &loadJs=`0`]]
```

:::

Forms use normal POST with redirect.

### Multiple forms on one page

Give each call a unique `widgetKey` and pass it in hidden `sendex_widget_key`. Only the matching snippet instance handles the POST.

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'widgetKey' => 'footer']}
{'!Sendex' | snippet : ['id' => 2, 'widgetKey' => 'sidebar']}
```

```modx
[[!Sendex? &id=`1` &widgetKey=`footer`]]
[[!Sendex? &id=`2` &widgetKey=`sidebar`]]
```

:::

## Letter template {#letter-template}

On queue send the newsletter MODX template receives:

| Object | MODX | Fenom |
| --- | --- | --- |
| `newsletter` | `[[+newsletter.id]]`, `[[+newsletter.name]]`, … | `{$newsletter.id}`, `{$newsletter.name}`, … |
| `subscriber` | `[[+subscriber.email]]`, `[[+subscriber.code]]`, … | `{$subscriber.email}`, `{$subscriber.code}`, … |
| `user` | `[[+user.id]]`, `[[+user.username]]`, … | `{$user.id}`, `{$user.username}`, … |
| `profile` | `[[+profile.fullname]]`, `[[+profile.email]]`, … | `{$profile.fullname}`, `{$profile.email}`, … |
| `unsubscribe_url` | `[[+unsubscribe_url]]` | `{$unsubscribe_url}` |

The snippet passes a ready-made absolute `[[+unsubscribe_url]]` with `sx_action`, `newsletter_id`, and `code`. The unsubscribe page comes from `sendex_unsubscribe_page`, otherwise from `site_start`.

::: code-group

```fenom
<a href="{$unsubscribe_url}">Unsubscribe from this newsletter</a>
```

```modx
<a href="[[+unsubscribe_url]]">Unsubscribe from this newsletter</a>
```

:::

If you build the URL yourself, put your own numeric unsubscribe page ID in place of `123`. Required parameters are `sx_action=unsubscribe` and `code`; `newsletter_id` is optional:

::: code-group

```fenom
{set $args = [
  'sx_action' => 'unsubscribe',
  'newsletter_id' => $newsletter.id,
  'code' => $subscriber.code,
]}
<a href="{123 | url : ['scheme' => 'full'] : $args}">Unsubscribe from this newsletter</a>
```

```modx
<a href="[[~123?scheme=`full`&sx_action=`unsubscribe`&newsletter_id=`[[+newsletter.id]]`&code=`[[+subscriber.code]]`]]">
  Unsubscribe from this newsletter
</a>
```

:::

### Custom guest form chunk

::: code-group

```fenom
<div class="sendex-widget" data-sendex-widget>
  <p class="sendex-message {$class}" data-sendex-message><b>{$message}</b></p>
  <form action="" method="post" data-sendex-form>
    <input type="hidden" name="sx_action" value="subscribe">
    <input type="hidden" name="newsletter_id" value="{$id}">
    {if $widget_key}
      <input type="hidden" name="sendex_widget_key" value="{$widget_key}">
    {/if}
    {if $csrf_token}
      <input type="hidden" name="sendex_csrf" value="{$csrf_token}">
    {/if}
    <input type="email" name="email" required>
    <button type="submit">Subscribe</button>
  </form>
</div>
```

```modx
<div class="sendex-widget" data-sendex-widget>
  <p class="sendex-message [[+class]]" data-sendex-message><b>[[+message]]</b></p>
  <form action="" method="post" data-sendex-form>
    <input type="hidden" name="sx_action" value="subscribe">
    <input type="hidden" name="newsletter_id" value="[[+id]]">
    [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
    [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
    <input type="email" name="email" required>
    <button type="submit">Subscribe</button>
  </form>
</div>
```

:::

## Default chunks

| Chunk | Purpose |
| --- | --- |
| `tpl.Sendex.subscribe.auth` | Form for logged-in users |
| `tpl.Sendex.subscribe.guest` | Guest form (email + hidden fields) |
| `tpl.Sendex.unsubscribe` | Unsubscribe form. Also shown when an email unsubscribe link is opened |
| `tpl.Sendex.confirm` | Subscription confirmation form, shown when a confirmation email link is opened |
| `tpl.Sendex.activate` | Confirmation email body (`[[+link]]`) |

### Form mechanism

The subscribe and unsubscribe forms are wrapped in `<div class="sendex-widget" data-sendex-widget data-sendex-newsletter-id="[[+id]]">` and POST `sx_action=subscribe` or `unsubscribe` with `newsletter_id`, hidden `sendex_widget_key` and `sendex_csrf`. The unsubscribe form adds a hidden `code` field, the guest form an `email` field. The confirmation form POSTs `sx_action=confirm`. Intro text and button labels come from the lexicon: `sendex_subscribe_intro`, `sendex_unsubscribe_intro`, `sendex_btn_subscribe`, `sendex_btn_unsubscribe`, `sendex_email_placeholder`.

`tpl.Sendex.activate` outputs the `sendex_subscribe_activate_subject` heading and the `[[+link]]` link with `target="_blank"`.

#### Custom chunk for the logged-in subscribe form

::: code-group

```fenom
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="subscribe">
  <input type="hidden" name="newsletter_id" value="{$id}">
  {if $widget_key}
    <input type="hidden" name="sendex_widget_key" value="{$widget_key}">
  {/if}
  {if $csrf_token}
    <input type="hidden" name="sendex_csrf" value="{$csrf_token}">
  {/if}
  <button type="submit">Subscribe</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="subscribe">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <button type="submit">Subscribe</button>
</form>
```

:::

#### Custom unsubscribe form chunk

::: code-group

```fenom
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="unsubscribe">
  <input type="hidden" name="newsletter_id" value="{$id}">
  {if $widget_key}
    <input type="hidden" name="sendex_widget_key" value="{$widget_key}">
  {/if}
  {if $csrf_token}
    <input type="hidden" name="sendex_csrf" value="{$csrf_token}">
  {/if}
  <input type="hidden" name="code" value="{$code}">
  <button type="submit">Unsubscribe</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="unsubscribe">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <input type="hidden" name="code" value="[[+code]]">
  <button type="submit">Unsubscribe</button>
</form>
```

:::

#### Custom subscription confirmation form chunk

::: code-group

```fenom
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="confirm">
  <input type="hidden" name="newsletter_id" value="{$id}">
  {if $widget_key}
    <input type="hidden" name="sendex_widget_key" value="{$widget_key}">
  {/if}
  {if $csrf_token}
    <input type="hidden" name="sendex_csrf" value="{$csrf_token}">
  {/if}
  <input type="hidden" name="hash" value="{$hash}">
  <button type="submit">Confirm subscription</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="confirm">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <input type="hidden" name="hash" value="[[+hash]]">
  <button type="submit">Confirm subscription</button>
</form>
```

:::

### Multiple forms and confirm/unsubscribe landing

Two newsletters on one page, each with its own `widgetKey`. A separate landing page **without** `widgetKey` handles mail links:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'widgetKey' => 'promo']}
{'!Sendex' | snippet : ['id' => 2, 'widgetKey' => 'news']}

{# landing /confirm — no widgetKey #}
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1` &widgetKey=`promo`]]
[[!Sendex? &id=`2` &widgetKey=`news`]]

[[!Sendex? &id=`1`]]
```

:::

## More parameter examples

### Inactive newsletter on preview page

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'showInactive' => 1]}
```

```modx
[[!Sendex? &id=`1` &showInactive=`1`]]
```

:::

### Custom message CSS class

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'msgClass' => 'alert-success']}
```

```modx
[[!Sendex? &id=`1` &msgClass=`alert-success`]]
```

:::

## Guest → user merge

The Sendex plugin on `OnUserActivate` and `OnUserSave` attaches guest rows with the same email to the new `modUser`. Attachment applies only to active, unblocked users: a guest row is not handed to an account the send queue would skip. Merge does **not** run on `OnBeforeUserActivate`.

## Related

- [System settings](../settings) — `sendex_confirm_email`, CSRF, rate limit
- [Events](../integration/events) — `sxOnSubscribe`, `sxOnUnsubscribe`
- [FAQ](../faq) — common issues
- [PHP API](../integration/api) — call from code
