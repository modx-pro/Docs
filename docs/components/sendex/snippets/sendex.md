---
title: Sendex
---
# Sendex

Сниппет выводит форму подписки или отписки и обрабатывает действия пользователя.

Вызывайте **некэшированным**: вывод зависит от авторизации.

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1`]]
```

:::

## Параметры

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `&id` | — | ID рассылки (`sxNewsletter`) |
| `&showInactive` | `0` | Показывать форму для неактивной рассылки |
| `&msgClass` | `active` | CSS-класс для `[[+class]]`, когда `[[+message]]` не пуст |
| `&tplSubscribeAuth` | `tpl.Sendex.subscribe.auth` | Чанк формы для авторизованных |
| `&tplSubscribeGuest` | `tpl.Sendex.subscribe.guest` | Чанк формы для гостей |
| `&tplUnsubscribe` | `tpl.Sendex.unsubscribe` | Чанк отписки. Этим же чанком сниппет показывает форму подтверждения при переходе по ссылке отписки из письма |
| `&tplConfirm` | `tpl.Sendex.confirm` | Чанк формы подтверждения подписки. Показывается при переходе по ссылке из письма подтверждения |
| `&tplActivate` | `tpl.Sendex.activate` | Чанк письма подтверждения email |
| `&linkTTL` | `1800` | Срок жизни ссылки подтверждения подписки в секундах |

Транспортный пакет регистрирует эти параметры как свойства элемента. Вы можете задать их в свойствах сниппета в менеджере или в вызове.

## Параметры, переопределяющие системные настройки

Первые четыре параметра при пустом значении берут значение системной настройки:

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `&confirmEmail` | `sendex_confirm_email` (`1`) | Гостям нужно подтверждение по email |
| `&confirmRateLimit` | `sendex_confirm_rate_limit` (`60`) | Интервал между письмами подтверждения в секундах; `0` отключает ограничение |
| `&csrfProtect` | `sendex_csrf_protect` (`1`) | CSRF для POST subscribe/unsubscribe (кроме отписки по `code` из письма) |
| `&sendex_unsubscribe_require_confirm` | `sendex_unsubscribe_require_confirm` (`1`) | Требовать отправки формы подтверждения для GET-ссылки отписки из письма |
| `&loadJs` | `1` | Подключить `assets/components/sendex/js/web/sendex.js` |
| `&widgetKey` | *(пусто)* | Ключ виджета при нескольких формах на странице |

## Плейсхолдеры в чанках формы

| Плейсхолдер | MODX | Fenom |
| --- | --- | --- |
| ID рассылки | `[[+id]]` | `{$id}` |
| Название | `[[+name]]` | `{$name}` |
| Описание | `[[+description]]` | `{$description}` |
| Сообщение | `[[+message]]` | `{$message}` |
| CSS-класс | `[[+class]]` | `{$class}` |
| Ошибка | `[[+error]]` | `{$error}` |
| Ключ виджета | `[[+widget_key]]` | `{$widget_key}` |
| CSRF-токен | `[[+csrf_token]]` | `{$csrf_token}` |
| Код подписчика | `[[+code]]` | `{$code}` |
| PRG-флаги | `[[+sx_subscribed]]`, `[[+sx_confirmed]]`, `[[+sx_unsubscribed]]` | `{$sx_subscribed}`, `{$sx_confirmed}`, `{$sx_unsubscribed}` |

PRG-флаги равны `1` после редиректа с соответствующим действием и доступны в чанке формы.

Для авторизованных в чанк также попадают поля `modUser` и Profile (`[[+username]]` / `{$username}`, `[[+email]]` / `{$email}` и др.).

## Сценарии подписки

### Авторизованный пользователь

Один клик → `subscribe(userId)`. Email берётся из Profile. Если guest-строка с тем же email уже есть, `user_id` прикрепляется к ней.

### Гость с подтверждением (по умолчанию)

1. POST `sx_action=subscribe` + `email`
2. Sendex создаёт hash в modDbRegister (`/sendex/subscribe/`, TTL по умолчанию 30 мин — параметр `&linkTTL`)
3. Отправляет письмо с чанком `tplActivate` и ссылкой `sx_action=confirm&hash=...&newsletter_id=...`
4. Переход по ссылке (GET) → сниппет показывает форму подтверждения из чанка `tplConfirm`
5. Отправка формы (POST) → `confirmEmail()` потребляет hash и создаёт подписку с `source=confirm`

Гость с уже существующей подпиской получает то же сообщение, что и после запроса письма подтверждения. Второе письмо подтверждения ему не отправляют. Авторизованный пользователь вместо этого видит явное сообщение «уже подписан».

### Гость без подтверждения

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'confirmEmail' => 0]}
```

```modx
[[!Sendex? &id=`1` &confirmEmail=`0`]]
```

:::

Или системная настройка `sendex_confirm_email=Нет` → подписка с `source=guest`.

### Подтверждение по ссылке из письма

Query-параметры страницы перехода:

| Параметр | Значение |
| --- | --- |
| `sx_action` | `confirm` |
| `hash` | hash из modDbRegister |
| `newsletter_id` | ID рассылки |

Сниппет на странице обрабатывает их автоматически; отдельный вызов не нужен.

Обычное открытие ссылки (GET или HEAD) подписку **не создаёт**: сниппет показывает форму подтверждения. Подписка завершается после отправки формы (POST). Только тогда сниппет потребляет hash. Поэтому почтовые сканеры, открывающие ссылки при доставке, не подтвердят подписку вместо получателя.

```mermaid
sequenceDiagram
    participant Guest as Гость
    participant Form as Форма Sendex
    participant Mail as Письмо подтверждения
    participant Landing as Страница перехода

    Guest->>Form: email + subscribe
    Form->>Mail: tplActivate + link
    Guest->>Landing: sx_action=confirm (GET)
    Landing-->>Guest: форма tplConfirm
    Guest->>Landing: отправка формы (POST)
    Landing->>Form: confirmEmail
    Form->>Guest: сообщение об успехе
```

## Отписка

### На сайте

Авторизованный подписчик видит форму отписки. POST `sx_action=unsubscribe` с `code` подписчика.

### По ссылке из письма

Страница должна вызывать сниппет Sendex:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1`]]
```

:::

Query-параметры:

| Параметр | Обязательный | Описание |
| --- | --- | --- |
| `sx_action` | да | `unsubscribe` |
| `code` | да | `sxSubscriber.code` |
| `newsletter_id` | нет | ID рассылки; сниппет определяет рассылку по `code`, если `&id` другой |

Ссылки подтверждения и отписки **не содержат** `sendex_widget_key`. На странице перехода держите один сниппет без `&widgetKey`.

По умолчанию обычный GET по такой ссылке подписчика **не удаляет**: сниппет показывает форму подтверждения из чанка `tpl.Sendex.unsubscribe`. Отписка выполняется после отправки формы (POST). Почтовый сканер, открывший ссылку при доставке, не отпишет получателя.

Отключить форму подтверждения: настройка `sendex_unsubscribe_require_confirm=Нет` или параметр `&sendex_unsubscribe_require_confirm=0` у виджета на странице перехода. Тогда GET сразу отписывает.

Письма также несут заголовки RFC 8058: `List-Unsubscribe` с той же ссылкой и, для HTTPS-ссылок, `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Почтовый клиент с поддержкой one-click отправляет POST на эту ссылку с телом `List-Unsubscribe=One-Click`. Адресат отписывается без открытия страницы. Запрос проходит по `code` подписчика, поэтому без кода его нельзя подделать.

```mermaid
flowchart TD
    SiteForm[Форма на сайте] -->|POST unsubscribe + code| Done[Подписчик отписан]
    EmailLink[Ссылка из письма GET + code] --> CheckConfirm{sendex_unsubscribe_require_confirm?}
    CheckConfirm -->|да| ConfirmForm[Форма tpl.Sendex.unsubscribe]
    ConfirmForm -->|POST unsubscribe + code| Done
    CheckConfirm -->|нет| Done
    MailClient[Почтовый клиент, RFC 8058] -->|POST List-Unsubscribe=One-Click без открытия страницы| Done
```

## AJAX

По умолчанию сниппет подключает `sendex.js`. Формы с атрибутами `data-sendex-widget`, `data-sendex-form`, `data-sendex-message` отправляются через `fetch` без перезагрузки.

Сервер отвечает JSON:

```json
{"success": true, "message": "...", "html": "..."}
```

AJAX-запрос определяется по `X-Requested-With: XMLHttpRequest`, `ajax=1` или `sendex_ajax=1`.

Отключить JS:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'loadJs' => 0]}
```

```modx
[[!Sendex? &id=`1` &loadJs=`0`]]
```

:::

Формы работают обычным POST с редиректом.

### Несколько форм на странице

Каждому вызову задайте уникальный `widgetKey` и передайте его в скрытое поле `sendex_widget_key`. POST обрабатывает только сниппет с совпадающим ключом.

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

## Шаблон письма {#letter-template}

При отправке из очереди MODX-шаблон рассылки получает объекты:

| Объект | MODX | Fenom |
| --- | --- | --- |
| `newsletter` | `[[+newsletter.id]]`, `[[+newsletter.name]]`, … | `{$newsletter.id}`, `{$newsletter.name}`, … |
| `subscriber` | `[[+subscriber.email]]`, `[[+subscriber.code]]`, … | `{$subscriber.email}`, `{$subscriber.code}`, … |
| `user` | `[[+user.id]]`, `[[+user.username]]`, … | `{$user.id}`, `{$user.username}`, … |
| `profile` | `[[+profile.fullname]]`, `[[+profile.email]]`, … | `{$profile.fullname}`, `{$profile.email}`, … |
| `unsubscribe_url` | `[[+unsubscribe_url]]` | `{$unsubscribe_url}` |

Сниппет передаёт в шаблон готовый абсолютный URL `[[+unsubscribe_url]]` с параметрами `sx_action`, `newsletter_id` и `code`. Страница отписки задаётся настройкой `sendex_unsubscribe_page`, иначе берётся `site_start`.

::: code-group

```fenom
<a href="{$unsubscribe_url}">Отписаться от рассылки</a>
```

```modx
<a href="[[+unsubscribe_url]]">Отписаться от рассылки</a>
```

:::

Если ссылку строите вручную, подставьте числовой ID своей страницы отписки вместо `123`. Обязательные параметры — `sx_action=unsubscribe` и `code`, `newsletter_id` необязателен:

::: code-group

```fenom
{set $args = [
  'sx_action' => 'unsubscribe',
  'newsletter_id' => $newsletter.id,
  'code' => $subscriber.code,
]}
<a href="{123 | url : ['scheme' => 'full'] : $args}">Отписаться от рассылки</a>
```

```modx
<a href="[[~123?scheme=`full`&sx_action=`unsubscribe`&newsletter_id=`[[+newsletter.id]]`&code=`[[+subscriber.code]]`]]">
  Отписаться от рассылки
</a>
```

:::

### Свой чанк формы для гостей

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
    <button type="submit">Подписаться</button>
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
    <button type="submit">Подписаться</button>
  </form>
</div>
```

:::

## Чанки по умолчанию

| Чанк | Назначение |
| --- | --- |
| `tpl.Sendex.subscribe.auth` | Форма для авторизованных |
| `tpl.Sendex.subscribe.guest` | Форма для гостей (email и скрытые поля) |
| `tpl.Sendex.unsubscribe` | Форма отписки. Показывается также при переходе по ссылке отписки из письма |
| `tpl.Sendex.confirm` | Форма подтверждения подписки при переходе по ссылке из письма подтверждения |
| `tpl.Sendex.activate` | Тело письма подтверждения (`[[+link]]`) |

### Механизм форм

Формы подписки и отписки обёрнуты в `<div class="sendex-widget" data-sendex-widget data-sendex-newsletter-id="[[+id]]">` и отправляют POST `sx_action=subscribe` или `unsubscribe` с `newsletter_id`, скрытыми `sendex_widget_key` и `sendex_csrf`. В форме отписки есть скрытое поле `code`, в гостевой — поле `email`. Форма подтверждения отправляет POST с `sx_action=confirm`. Тексты вводной части и кнопок берутся из лексикона: `sendex_subscribe_intro`, `sendex_unsubscribe_intro`, `sendex_btn_subscribe`, `sendex_btn_unsubscribe`, `sendex_email_placeholder`.

`tpl.Sendex.activate` выводит заголовок `sendex_subscribe_activate_subject` и ссылку `[[+link]]` с `target="_blank"`.

#### Свой чанк формы для авторизованных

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
  <button type="submit">Подписаться</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="subscribe">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <button type="submit">Подписаться</button>
</form>
```

:::

#### Свой чанк формы отписки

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
  <button type="submit">Отписаться</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="unsubscribe">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <input type="hidden" name="code" value="[[+code]]">
  <button type="submit">Отписаться</button>
</form>
```

:::

#### Свой чанк формы подтверждения подписки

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
  <button type="submit">Подтвердить подписку</button>
</form>
```

```modx
<form action="" method="post" data-sendex-form>
  <input type="hidden" name="sx_action" value="confirm">
  <input type="hidden" name="newsletter_id" value="[[+id]]">
  [[+widget_key:notempty=`<input type="hidden" name="sendex_widget_key" value="[[+widget_key]]">`]]
  [[+csrf_token:notempty=`<input type="hidden" name="sendex_csrf" value="[[+csrf_token]]">`]]
  <input type="hidden" name="hash" value="[[+hash]]">
  <button type="submit">Подтвердить подписку</button>
</form>
```

:::

### Несколько форм и страница перехода для confirm/unsubscribe

На странице с двумя рассылками у каждой свой `widgetKey`. Отдельная страница перехода **без** `widgetKey` обрабатывает ссылки из писем:

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'widgetKey' => 'promo']}
{'!Sendex' | snippet : ['id' => 2, 'widgetKey' => 'news']}

{# страница перехода /confirm — без widgetKey #}
{'!Sendex' | snippet : ['id' => 1]}
```

```modx
[[!Sendex? &id=`1` &widgetKey=`promo`]]
[[!Sendex? &id=`2` &widgetKey=`news`]]

[[!Sendex? &id=`1`]]
```

:::

## Дополнительные параметры в примерах

### Неактивная рассылка на превью-странице

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'showInactive' => 1]}
```

```modx
[[!Sendex? &id=`1` &showInactive=`1`]]
```

:::

### Свой CSS-класс сообщения

::: code-group

```fenom
{'!Sendex' | snippet : ['id' => 1, 'msgClass' => 'alert-success']}
```

```modx
[[!Sendex? &id=`1` &msgClass=`alert-success`]]
```

:::

## Слияние guest → user

Плагин Sendex на `OnUserActivate` и `OnUserSave` прикрепляет guest-строки с тем же email к новому `modUser`. Прикрепление работает только для активных и незаблокированных пользователей: гость не достаётся учётной записи, которую потом пропускает очередь отправки. На `OnBeforeUserActivate` слияние **не выполняется**.

## Связанные разделы

- [Системные настройки](../settings) — `sendex_confirm_email`, CSRF, rate limit
- [События](../integration/events) — `sxOnSubscribe`, `sxOnUnsubscribe`
- [FAQ](../faq) — типичные проблемы
- [PHP API](../integration/api) — вызов из кода
