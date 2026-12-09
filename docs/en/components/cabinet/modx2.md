# Cabinet for MODX 2

Cabinet is an all-in-one solution for quickly setting up a user cabinet in MODX Revolution 2.x. For MODX 3, see [Cabinet for MODX 3](modx3).

It suits both experienced developers and beginners.

## ✨ Main features

- Automatic access rights setup
- Automatic creation of pages and sections
- Support for modal mode
- Two authorization modes: by e-mail or by phone number
- Login by a code from an SMS or a call, without a password
- Integration with social networks for registration/login
- Phone verification via SMS/Voice OTP
- Phone field with country selection: flag, a searchable list of all countries, a number mask for the country
- Automatic detection of the visitor's country in the phone field: by the browser time zone and by IP (Cloudflare or IPinfo)
- Phone numbers in a single format and exact user lookup by number
- Integration with extras:
  - [miniShop2](https://modstore.pro/packages/ecommerce/minishop2)
  - [Polylang](https://modstore.pro/packages/other/polylang)
  - [MyFavorites](https://modstore.pro/packages/other/myfavorites)
  - [msInShopNotify](https://modstore.pro/packages/alerts-mailing/msinshopnotify)
  - [msMultiCurrency](https://modstore.pro/packages/integration/msmulticurrency)
- E-commerce features:
  - Auto-login on first order
  - Order history and management
  - Reorder products
  - Order sharing
- Flexible user profile management
- Brute-force protection: limits on login, registration, password recovery, code entry, password change and SMS sending attempts
- CSRF protection
- Integration with reCAPTCHA 3
- Integration with Yandex SmartCaptcha
- Threshold captcha for login by code: appears only after several code sends to a number
- Bootstrap 5
- Native JavaScript

## 🎬 Demo video

[![Demo video](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/video-cover.jpg)](https://youtu.be/I5pu-droYPM)

## 🚀 Quick start

### Installation

When installing, the following options are available in the "Install options" window:

- User group for private pages (created automatically if missing)
- Registration mode:
  - E-mail — with confirmation via email
  - Phone — with confirmation via SMS or call
- Display mode:
  - Modal window with AJAX requests
  - Standard pages
- Settings for created pages:
  - Name
  - Alias
  - Parent resource
  - Access type (private/public)
  - Show in menu
  - Template
  - Content

[![Install settings](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/install.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/install.png)

[![Main options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/base.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/base.png)

The selected group, authorization mode and display mode are written to the system settings `cabinet_auth_user_group`,
`cabinet_auth_mode` and `cabinet_auth_modal`. The IDs of the created pages are written to the settings of the "Authorization" section:

| Page                      | Setting                       |
|---------------------------|-------------------------------|
| Cabinet (root)            | cabinet_home_page_id          |
| Login and registration    | cabinet_login_page_id         |
| Profile                   | cabinet_profile_page_id       |
| Order details             | cabinet_order_details_page_id |
| Shared order              | cabinet_shared_order_page_id  |
| Favorites                 | cabinet_favorites_page_id     |

The login page is additionally written to the MODX system setting `unauthorized_page`. If no pages were created during
installation, these settings will not exist — the snippets then take values from their own parameters or use the current page.

### Registration and login

To output registration/login links and the cabinet menu, use the snippet:

```modx
[[!cabinetLogin]]
```

When using modal mode, add to the footer of each page:

```modx
[[!cabinetAuth]]
```

#### Registration form

Depending on the selected registration mode, in the `cabinet.auth` chunk the registration form can have a minimal set of fields:

- For `E-mail` mode: the email field only
- For `Phone` mode: the phone field only

By default, data confirmation is required on registration. To disable it, set the system setting
`User activation` (key cabinet_auth_activation) to `No`. With activation disabled, the registration form
must include a password field, and after registration the user is logged in right away with this password —
no activation code or link is sent.

### Authorization modes

The mode is set by the `cabinet_auth_mode` setting (`email` or `phone`) — it is chosen in the options window during installation.

| What                            | `email`                                                       | `phone`                                                                                  |
|---------------------------------|---------------------------------------------------------------|------------------------------------------------------------------------------------------|
| Required registration field     | E-mail                                                        | Phone                                                                                    |
| Registration confirmation       | A link in the email, valid for `cabinet_link_ttl` seconds     | A code by SMS or call (`cabinet_otp_phone_mode`), valid for `cabinet_otp_ttl` seconds    |
| Password recovery               | By e-mail or login, a link in the email                       | By phone number, a code by SMS or call                                                   |
| Change in the profile           | A new e-mail is confirmed by a link                           | A new number is confirmed by a code; the phone in the profile is required                |
| Login by password               | By login, e-mail or phone                                     | By login, e-mail or phone                                                                |
| Login by code without a password | —                                                            | Enabled by the `cabinet_auth_login_otp` setting (see below)                              |

In `phone` mode, the number is checked against the country: an SMS is sent to it, so numbers of countries not in
`cabinet_phone_countries` are rejected on registration, phone change, password recovery and login by code. SMS and calls
need a provider — see the "SMS/Voice OTP" section in the system settings. The default is the test `CabinetPhoneLog`: it sends nothing
and writes SMS and codes to the MODX error log.

### Login by SMS or call code

Works only in the `cabinet_auth_mode = phone` mode. Enabled by the `cabinet_auth_login_otp` setting (`Yes`).

What the user sees:

- The login form asks only for the phone (a field with country selection) and shows a "Get code" button. There is no password field
  or "Forgot password" link in the form.
- The code arrives by SMS or call — according to the `cabinet_otp_phone_mode` setting — and is entered in the confirmation form with a
  resend timer (`cabinet_otp_ttl`).
- The user's password does not change. An inactive account is activated and logged in after the correct code;
  a blocked one is refused.

How it works:

- The user is looked up only by the profile phone field, by exact match of the number in the single format. If the number is recorded for several
  users, the code is not sent and an entry is written to the error log. Login by code never creates new users —
  registration goes through the registration form.
- While an issued code is alive, a repeated code request for the same number from the same session is rejected; resending is
  via the link in the confirmation form after the timer ends (the server accepts a repeated request no earlier than that, see below).
- A plugin on the `OnBeforeWebLogin` event can forbid login by code — the same as login by password; the same applies to login
  by a link or a confirmation code. The account is activated in this case, but the login is not performed, and the user sees the plugin's message.
- After `cabinet_otp_confirm_max_attempts` wrong entries the code expires — a new one must be requested.
- Sending limit: `cabinet_otp_phone_sending_limit` codes per "number + IP" pair and twice as many per number from all IPs within
  `cabinet_otp_phone_sending_lock_time` minutes.
- If login by code is enabled without a captcha on the `auth/login` action, a warning is written to the error log once a day.

#### Security recommendations

- **Enable login by code together with a captcha**: reCAPTCHA (`cabinet_enable_recaptcha`) or Yandex SmartCaptcha with `auth/login`
  in `cabinet_ya_smartcaptcha_verify_actions`. Without it, login is exposed to code brute force and SMS bombing from many IPs.
- If a captcha on every login is a nuisance, enable the **threshold captcha** (below) — for example, after 2–3 code sends to a number.
- A 4-digit code alone opens the account; limits protect it from brute force. With the default settings, at most 6 codes
  are issued per number in 6 hours, 5 attempts each — at most 30 attempts out of 10,000, about a **0.3%** chance to guess the code.
  Raising the limits raises this chance proportionally; a 6-digit code (`cabinet_otp_phone_code_length`) lowers
  it 100 times.
- **Do not set `cabinet_otp_phone_sending_limit = 0`** and do not raise it without need: every send is a paid SMS.
  At 0 the number of sends is not limited — only the pause between sends to one number remains (see "Security settings"),
  and new codes can be requested endlessly; enable a captcha.
- Limit `cabinet_phone_countries` to the countries your SMS provider delivers to.

#### Threshold captcha for login by code

| Setting                              | Default | Description                                                                                                                                                                                                                   |
|--------------------------------------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_auth_login_otp_captcha_after | 0       | After the given number of code sends to a number (from all IPs within `cabinet_otp_phone_sending_lock_time`), every further code request requires a captcha. Limits still apply. 0 — disabled                                  |
| cabinet_auth_login_otp_captcha       | empty   | Captcha provider for the threshold: `smartcaptcha` (Yandex SmartCaptcha) or `recaptcha` (Google reCAPTCHA v3). Empty — the first provider with keys set (the one enabled on the site takes priority)                          |

The keys of the chosen provider are required (`cabinet_ya_smartcaptcha_client_key` and `cabinet_ya_smartcaptcha_server_key` or
`cabinet_recaptcha_public_key` and `cabinet_recaptcha_secret_key`); enabling the captcha for all forms is not required. Until the threshold
is reached, the user does not see a captcha. After the threshold, SmartCaptcha appears in the login and confirmation forms, and
reCAPTCHA v3 works invisibly: its token is sent with every code request, and the server checks it after the threshold.
If the captcha is already checked for `auth/login` (reCAPTCHA is enabled or `auth/login` is in the SmartCaptcha action list), it is always required anyway. If the threshold is set but the provider has no keys, a warning is written to the error log once a day,
and only the limits protect.

### Phone field with country selection

The phone field in the cabinet forms — registration, login by code, password recovery in `phone` mode, and profile — consists
of a country flag and a number:

- On the left of the field is the flag of the selected country. Clicking it opens a list of all countries of the world (or only the allowed ones);
  if there are more than eight countries, the list has a search — by name in the site language, the browser language and in English, by ISO code
  and by the `+49` code.
- The number mask and the hint in the field follow the selected country.
- Pasting a number from the clipboard switches the country by itself. A number `8XXXXXXXXXX` without "+" is read as a `+7` number.
- For countries with a shared code (+7 — Russia and Kazakhstan, +1 — USA, Canada, etc.) the flag is chosen by the typed number.
- In a field with the +7 code, the first typed 8 is dropped: `8 777 053 27 64` will not turn into someone else's `+7 (877) 705-32-76`.
- If one country is allowed, there is no list — only its mask.

The field is enabled by the `data-cabinet-phone` attribute on an `input` in the `cabinet.auth` and `cabinet.profile` chunks.

| Setting                            | Default     | Description                                                                                                                                                                                                                                                                                                         |
|------------------------------------|-------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_phone_countries            | empty       | Comma-separated ISO country codes (`ru,kz,by,de`) whose numbers can be entered. Empty — all countries of the world. Countries sharing a calling code are not told apart: allowing any of them accepts the whole code. If the setting has no known code at all (`rus`, `ru;kz`), numbers are rejected and an error is written to the log |
| cabinet_phone_preferred_countries  | ru,kz,by,uz | Countries at the top of the list, in the order of the setting. The first one is selected by default if the visitor's country cannot be detected. The other allowed countries follow alphabetically                                                                                                                   |

`cabinet_phone_countries` always limits the list of countries in the field, and on the server the number is checked against the country in
`phone` mode: on registration, phone change in the profile, password recovery, login by code and in the SMS auto-registration of
miniShop2. A user with a number from a country not in the list will not receive a code. In `phone` mode, open registration allows
sending SMS at your expense, and international SMS are expensive — leave in the list only the countries your
SMS provider delivers to.

#### How phone numbers are stored

The profile phone (`mobilephone`) is stored in a single format:

| Country                      | Format in the database          |
|------------------------------|---------------------------------|
| Russia, Kazakhstan, Ukraine  | `+79195551234`, `+380501234567` |
| Other countries              | `+49 15123456789` — "+code number" |

- The number is converted to this format on any user save — in the cabinet forms, in the admin panel and on miniShop2
  auto-registration. If such a number already exists in another profile, the number is saved as entered.
- User lookup by phone is exact, by the number in the single format. Old spellings (`89195…`, `+89195…`, "+" without a country
  code) are not searched: such strings coincided with real numbers of other countries.
- The SMS provider receives the number without spaces (`+4915123456789`).
- In messages about the code, the number is shown as `+7 (919) 555-12-34` (Russia, Kazakhstan, Ukraine) or `+49 15123456789`.

To convert numbers saved by old versions, see the "Updating from versions before 1.4.0" section.

#### Country auto-detection

For an empty phone field, Cabinet selects the visitor's country right away. Enabled by default
(`cabinet_phone_detect_country`).

1. **By the browser time zone** — works at once, without settings and external requests.
2. **By IP** — if a service is chosen in `cabinet_geo_handler_class`. The answer comes in a separate request after the page
   loads, so the MODX page cache does not interfere; the flag changes only if the visitor has not touched the field yet.
3. Could not detect or the country is not in `cabinet_phone_countries` — the first country from
   `cabinet_phone_preferred_countries`.

| Setting                       | Default | Description                                                                                                                                                                                                       |
|-------------------------------|---------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_phone_detect_country  | Yes     | Enables auto-detection as a whole — both by time zone and by IP. `No` — always the first country from `cabinet_phone_preferred_countries`                                                                          |
| cabinet_geo_handler_class     | empty   | Service for detecting the country by IP: `CabinetGeoCloudflare` or `CabinetGeoIPinfo`. Empty — by time zone only                                                                                                    |
| cabinet_geo_ipinfo_token      | empty   | [IPinfo Lite](https://ipinfo.io/developers/lite-api) token for `CabinetGeoIPinfo`                                                                                                                                  |

Services:

- **`CabinetGeoCloudflare`** — for a site behind Cloudflare: the country is taken from the `CF-IPCountry` header, no external requests.
- **`CabinetGeoIPinfo`** — IPinfo Lite, a token is required. The visitor's IP is sent to the service. The answer is cached for a day
  (the cache key is a hash of the IP, not the address itself), "country not found" — for an hour. On a service failure, a wrong token or exceeding
  its limit, requests to IPinfo are suspended for 10 minutes. No more than 30 requests to the service from one IP per 15 minutes
  (only cache misses are counted).

When the country is not detected:

- The field already has a number — the country is taken from the number.
- The visitor has already opened the country list, started typing or pasted a number — the flag no longer changes.
- The Crimea time zone (`Europe/Simferopol`) does not determine a country — the default country is used (or by IP, if a service is chosen).
- The country is not in `cabinet_phone_countries`.
- For `CabinetGeoIPinfo`: a local or private IP (local development, a network behind NAT without a proxy), a pause after a failure, the request limit.
- For `CabinetGeoCloudflare`: the header is missing or Cloudflare does not know the country.

The country by IP is requested no more than once per browser tab session (the answer is stored in `sessionStorage`) and only if the
page has an empty phone field the visitor has not touched. In a profile with a filled number there is no request.

**Site behind a proxy or CDN.** With `CabinetGeoIPinfo`, list the proxy addresses in `cabinet_trusted_proxies`, otherwise IPinfo will receive the
proxy's IP and detect its country for all visitors. For a site behind Cloudflare, choose `CabinetGeoCloudflare`.

**Personal data.** By time zone and with `CabinetGeoCloudflare`, the visitor's IP is not sent anywhere. The IP goes
to a third party (IPinfo) only if you explicitly choose `CabinetGeoIPinfo` — take this into account in your personal data processing policy.

### Updating

When updating the package, in the options window you can mark the chunks to be overwritten with the version from the package. Your own copies
of chunks (with other names) are not updated — transfer the changes from the version description into them manually. After updating,
clear the browser and CDN cache: the cabinet scripts are included without a version in the URL.

#### Updating to 1.5.0-pl

- Before 1.5.0-pl, edits made in Lexicon Management did not apply everywhere: some texts (including SMS) were taken from
  the files. Now edits work on all pages, in form responses, SMS and emails. Edits made earlier in the `default` topic for
  strings of other topics are moved to the string's own topic during the update. If the same string is also edited in
  its own topic, the edit in its own topic wins and the `default` record stays — its key is printed as a warning in the
  installation window on every update until the record is removed.
- Edits made directly in the lexicon files are overwritten by an update — move them to Lexicon Management.
- Other behaviour changes after the update ("Remember me" checkbox, sending limit 0, `cabinet_recaptcha_reg_api_script`,
  the `url` parameter of the `cabinetUploadAvatar` event) are listed in the "Обновление" (Update) section of the version
  changelog (`core/components/cabinet/docs/changelog.txt`).

#### Updating from versions before 1.4.0

Version 1.4.0 added the phone field with country selection and the single number format.

1. **Chunks.** In your copies of `cabinet.auth` and `cabinet.profile`, replace in the phone fields
   `data-cabinet-mask="+{7}(000)000-00-00"` with `data-cabinet-phone` — otherwise the old +7 mask without country selection remains.
   In `cabinet.auth`, in the password recovery form for `phone` mode, make the `username` field `type="tel"` with the
   `data-cabinet-phone` attribute (as in the package chunk).
2. **Profile phones** are converted to the single format automatically on install and update (`89195…`, `+89195…`,
   `+7 (919) …` → `+79195…`). Only safe cases are changed: the same spelling of a number and "+" without a country code
   (`+9195551234` → `+79195551234`).
3. **Do not close the install window right away.** It shows the IDs of users whose numbers were not changed and need
   manual review (these lines do not go to the "Error log"):
   - ambiguous — the string reads both as a number of another country and as the old spelling of a Russian number
     (`+9601234567`: Maldives or +7 960…?);
   - unrecognized — no such country code or a wrong length;
   - one number for several users — login by code is forbidden for them until the number remains with a single account;
   - suspicious (since 1.4.1) — numbers that do not exist in the country's numbering plan. Most often this is a foreign number entered
     into the old field with the `+7` mask: `+375 29 229 92 08` was saved as `+73752922992` — the country code went into the number, the tail was cut off.
   Such users will not be found by the real number until it is fixed manually — ask the owner for the number.
4. The same list is shown at any time by the [`normalize_phones.php`](#console-scripts) script.
5. If SMS to other countries are not delivered, look at the refusal code in the error log and check with the SMS provider
   international sending and sender name registration for these countries.

Since 1.5.0: if the site is behind a proxy or CDN (other than Cloudflare) and you choose `CabinetGeoIPinfo`, list the proxy in
`cabinet_trusted_proxies`.

## ⚙️ System settings

All component settings are in the `cabinet` namespace, grouped by section. The tables show the value after
the package is installed. API keys, tokens and provider JSON configurations are listed without values — the format is described in the sections.

### Main

Section `cabinet_setting_main`.

| Key                            | Default                                             | Description                                                                                                                                                                                                                                  |
|--------------------------------|-----------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_auto_reg_send_notice   | No                                                  | Send login details on automatic registration. When an unregistered customer places the first order in miniShop2, a password is generated for them, and the login and password are sent by email (`email` mode) or SMS (`phone` mode, only to numbers of countries from `cabinet_phone_countries`) |
| cabinet_debug                  | No                                                  | Debug: the subjects and texts of activation, password recovery and email change emails are written to the MODX error log. In this mode the confirmation email for a new e-mail in the profile is not sent — it is only written to the log. Do not enable on a production site |
| cabinet_frontend_css           | `{assets_url}components/cabinet/css/web/common.css` | Main cabinet styles. For your own styles, set the path to them or clear the setting and include them via the site template                                                                                                                   |
| cabinet_frontend_js            | empty                                               | Main cabinet script. For your own scripts, set the path to them or include them via the site template                                                                                                                                        |
| cabinet_order_share_key_length | 16                                                  | Number of characters in the unique key of the public order link                                                                                                                                                                              |
| cabinet_tools_handler_class    | CabinetTools                                        | Class with the main component logic. Your own class is a descendant of `CabinetTools`, file `classname.class.php` (lowercase) in `core/components/cabinet/handlers/tools/`                                                                    |
| cabinet_tpl_email              | cabinet.email                                       | Base chunk for emails: the email body is passed into it as the `{$output}` placeholder. SMS are not wrapped in it                                                                                                                            |

### Authorization

Section `cabinet_setting_auth`.

| Key                                  | Default | Description                                                                                                                                                                                                                       |
|--------------------------------------|---------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_auth_mode                    | email   | Authorization mode: `email` or `phone` (see [Authorization modes](#authorization-modes)). Chosen in the install window                                                                                                              |
| cabinet_auth_activation              | Yes     | Require user activation via a link in the email or a code from an SMS. With `No`, the registration form must contain a password field; with `Yes`, the password is not asked on change in the profile (see `cabinet_require_current_password`) |
| cabinet_auth_modal                   | Yes     | Work through a modal window (AJAX). Chosen in the install window                                                                                                                                                                    |
| cabinet_auth_user_group              | empty   | Groups for registered users, comma-separated; the role after a colon (`Users:1` — group "Users" with the role "member"). The installer writes the selected group here                                                               |
| cabinet_auth_login_otp               | No      | Login by a code from an SMS/call instead of a password. For `phone` mode only. Enable together with a captcha (see [Login by code](#login-by-sms-or-call-code))                                                                      |
| cabinet_auth_login_otp_captcha       | empty   | Captcha provider for the login-by-code threshold: `smartcaptcha` or `recaptcha`. Empty — the first provider with keys                                                                                                               |
| cabinet_auth_login_otp_captcha_after | 0       | Captcha on login by code after N code sends to a number. 0 — disabled                                                                                                                                                               |
| cabinet_logout_page_id               | 0       | ID of the page to redirect the user to after logout if it is not set in the snippet. 0 — the current page                                                                                                                           |

The installer creates the IDs of the cabinet pages (`cabinet_home_page_id`, `cabinet_login_page_id`, etc.) in this same section —
see [Installation](#installation).

[![Authorization options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/auth.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/auth.png)

### SMS/Voice OTP

Section `cabinet_setting_otp`.

| Key                                 | Default          | Description                                                                                                                                              |
|-------------------------------------|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_phone_handler_class         | CabinetPhoneLog  | SMS and call provider class (see the providers table below). `CabinetPhoneLog` is a stub, SMS and codes are written to the MODX error log                  |
| cabinet_otp_phone_mode              | sms              | OTP mode: `sms` — code by SMS, `call` — code by call                                                                                                     |
| cabinet_otp_phone_code_length       | 4                | Code length in SMS (and the call code for TeraSMS). It also sets the number of code input fields in the confirmation form                                 |
| cabinet_otp_ttl                     | 180              | Lifetime of the SMS/call code, sec. The resend timer and the server pause between sends to a number last as long                                         |
| cabinet_otp_phone_sending_limit     | 3                | Limit of code sends to a number. 0 — no limit on the count (SMS are paid, enable a captcha); the pause between sends remains                              |
| cabinet_otp_phone_sending_lock_time | 360              | Time in minutes for which sending is blocked after the limit is exceeded. Default is 6 hours                                                              |
| cabinet_greensms_config             | JSON template    | [GreenSMS](https://greensms.ru/) configuration, format below                                                                                              |
| cabinet_terasms_config              | JSON template    | [TeraSMS](https://terasms.ru/api.html) configuration, format below                                                                                        |
| cabinet_alphasms_config             | JSON template    | [AlphaSMS](https://alphasms.ua/) configuration, format below                                                                                              |
| cabinet_smsclubmobi_config          | JSON template    | [SMS Club](https://smsclub.mobi/) configuration, format below                                                                                             |
| cabinet_phone_countries             | empty            | Allowed countries for the phone number — see [Phone field with country selection](#phone-field-with-country-selection)                                    |
| cabinet_phone_preferred_countries   | ru,kz,by,uz      | Countries at the top of the phone field list, the first is the default                                                                                    |
| cabinet_phone_detect_country        | Yes              | Detect the visitor's country in the phone field — see [Country auto-detection](#country-auto-detection)                                                   |
| cabinet_geo_handler_class           | empty            | Service for detecting the country by IP: `CabinetGeoCloudflare` or `CabinetGeoIPinfo`. Empty — by the browser time zone only                              |
| cabinet_geo_ipinfo_token            | empty            | IPinfo token for `CabinetGeoIPinfo`                                                                                                                       |

#### Provider setup

In system settings, section "OTP":

1. Set the provider class in the option `SMS and Voice OTP provider class` (cabinet_phone_handler_class)
2. By default `CabinetPhoneLog` is set — a test provider that writes information to the MODX log
3. Configure the parameters of the chosen provider in the corresponding configuration option — JSON with the keys from the table

#### Supported providers

| Provider                                    | Country | SMS | Voice | Config option              | JSON configuration keys                              |
|---------------------------------------------|---------|-----|-------|----------------------------|------------------------------------------------------|
| [CabinetGreenSms](https://greensms.ru/)     | RU      | ✓   | ✓     | cabinet_greensms_config    | `api_key` or `login` + `password`; `sender`, `lang`  |
| [CabinetTeraSms](https://terasms.ru/)       | RU      | ✓   | ✓     | cabinet_terasms_config     | `login`, `token` or `password`; `sender`             |
| [CabinetAlphaSms](https://alphasms.ua/)     | UA      | ✓   | ✓     | cabinet_alphasms_config    | `api_key`, `sender`                                  |
| [CabinetSmsClubMobi](https://smsclub.mobi/) | UA      | ✓   | ✗     | cabinet_smsclubmobi_config | `api_key`, `sender`                                  |
| CabinetPhoneLog                             | Demo    | ✓   | ✓     | -                          | -                                                    |

Configuration example:

```json
{"api_key": "your API key", "sender": "MyShop"}
```

- `sender` — the SMS sender name registered with the provider.
- `lang` for GreenSMS — the language of the voice message on a call (optional).

New providers can be added at no cost if a PHP API library is available.

#### Mode and code

- Choose the OTP mode in the option `Phone OTP mode` (cabinet_otp_phone_mode):
  - `sms` — confirmation via SMS. The code is generated by Cabinet, the length is `cabinet_otp_phone_code_length`
  - `call` — confirmation via call. No SMS is sent. For GreenSMS and AlphaSMS the code is set and spoken by the provider's
    service, for TeraSMS — by Cabinet (length from `cabinet_otp_phone_code_length`)
- The code lifetime is `cabinet_otp_ttl` (180 seconds by default); in `email` mode, links live for `cabinet_link_ttl`.
- Numbers `8XXXXXXXXXX` (11 digits without "+") are converted to the international format: Russia and Kazakhstan → `+7…`,
  the Ukrainian format `8 0XX…` → `+380…`.

#### Security settings

- Set the code send limit in the option `Code request limit` (cabinet_otp_phone_sending_limit)
- Set the lockout time in the option `Code request lockout time` (cabinet_otp_phone_sending_lock_time)
  - The value is in minutes
  - Default: 360 minutes (6 hours)

The limit is counted per number separately for confirmation (registration, password recovery, activation, phone change
in the profile) and for login by code. For login by code — per "number + IP" pair, and the overall ceiling per number from all IPs is twice
the limit. A failed send does not count against the limit. A value of 0 removes the limit on the number of sends.

**Pause between sends.** Regardless of the limit (including with `cabinet_otp_phone_sending_limit = 0`), the server does not
accept a repeated code request for one number until the resend timer has expired — `cabinet_otp_ttl` (in `email`
mode, on phone change — `cabinet_link_ttl`). The pause applies on all code sending paths (registration,
password recovery, activation, phone change, login by code), so a resend cannot be triggered by
requests that bypass the timer in the browser. While the timer runs, the resend button is inactive; if a code is requested
earlier anyway (for example, from another tab), the server replies when it can be requested again. Saving the profile
again during the pause does not hide the code input for the new phone — the code from the SMS already sent stays valid.

[![OTP options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/otp.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/otp.png)

### Social networks

Section `cabinet_setting_social`.

| Key                          | Default                 | Description                                                                                                       |
|------------------------------|-------------------------|-------------------------------------------------------------------------------------------------------------------|
| cabinet_enable_socials       | No                      | Globally enables social networks                                                                                  |
| cabinet_social_providers     | empty                   | Social networks available to the user, comma-separated: `Google`, `Yandex`, `Mailru`, `Vkontakte`, `Odnoklassniki`, `Facebook`, `Instagram`, `Twitter`, `LinkedIn`, `GitHub` |
| cabinet_social_login         | Yes                     | User login via social networks                                                                                    |
| cabinet_social_signup        | Yes                     | Registration of new users via social networks                                                                     |
| cabinet_social_handler_class | CabinetSocialHybridAuth | Class for login/registration via social networks (based on HybridAuth 3)                                          |
| cabinet_social_Google        | JSON template           | Google app keys, format below                                                                                     |
| cabinet_social_Yandex        | JSON template           | Yandex app keys                                                                                                   |
| cabinet_social_Mailru        | JSON template           | mail.ru app keys                                                                                                  |
| cabinet_social_Vkontakte     | JSON template           | VKontakte app keys                                                                                                |
| cabinet_social_Odnoklassniki | JSON template           | Odnoklassniki app keys                                                                                            |
| cabinet_social_Facebook      | JSON template           | Facebook app keys                                                                                                 |
| cabinet_social_Instagram     | JSON template           | Instagram app keys                                                                                                |
| cabinet_social_Twitter       | JSON template           | Twitter app keys                                                                                                  |
| cabinet_social_LinkedIn      | JSON template           | LinkedIn app keys                                                                                                 |
| cabinet_social_GitHub        | JSON template           | GitHub app keys                                                                                                   |

#### Main settings

In the package system settings, section "Social networks", the following options are available:

1. **`Use social networks` (key cabinet_social_providers):**
   Comma-separated list of social network names available to the customer for registration and login.
   The name is written the same as in the key of the setting with the keys (`Google` → `cabinet_social_Google`), case-sensitive.

2. **`User login via social networks` (key cabinet_social_login):**
   Allow or disallow users to log in via social networks.

3. **`Register new users via social networks` (key cabinet_social_signup):**

   - Allow or disallow new user registration via social networks.
   - If registration is off but "User login via social networks" is on, users can add social networks for login in their profile settings.

4. **`Enable social networks` (key cabinet_enable_socials):**
   Globally enable or disable use of social networks.

#### Key format

The `cabinet_social_<Network>` setting is JSON with the HybridAuth provider configuration:

```json
{"keys": {"id": "app ID", "secret": "secret key"}, "scope": "email"}
```

`scope` is optional — if omitted, the HybridAuth provider's default value is used. The return address
(redirect URI) to enter in the social network app settings: `{site_url}?hauth.done=<Network>`, for example
`https://example.com/?hauth.done=Google`.

A flat format without `keys` is also allowed: `{"id": "app ID", "secret": "secret key"}` — Cabinet moves the keys
into `keys` itself, other parameters (`scope`, etc.) are kept.

#### Supported social networks

| Network       | Config option                |
|---------------|------------------------------|
| Google        | cabinet_social_Google        |
| Yandex        | cabinet_social_Yandex        |
| Mailru        | cabinet_social_Mailru        |
| Vkontakte     | cabinet_social_Vkontakte     |
| Odnoklassniki | cabinet_social_Odnoklassniki |
| Facebook      | cabinet_social_Facebook      |
| Instagram     | cabinet_social_Instagram     |
| Twitter       | cabinet_social_Twitter       |
| LinkedIn      | cabinet_social_LinkedIn      |
| GitHub        | cabinet_social_GitHub        |

Instructions for obtaining API keys for most providers can be found in the [HybridAuth provider docs](https://docs.modx.pro/components/hybridauth/providers/).

[![Social network options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/socials.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/socials.png)

### Security

Section `cabinet_setting_security`.

| Key                                    | Default | Description                                                                                                                                                                      |
|----------------------------------------|---------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| cabinet_enable_csrf                    | Yes     | CSRF (cross-site request forgery) protection: every cabinet form request is checked against the session token                                                                    |
| cabinet_enable_recaptcha               | No      | Enable reCAPTCHA 3 (keys are in the reCAPTCHA 3 section)                                                                                                                         |
| cabinet_enable_ya_smartcaptcha         | No      | Enable Yandex SmartCaptcha (keys are in the Yandex SmartCaptcha section)                                                                                                         |
| cabinet_ya_smartcaptcha_verify_actions | `auth/login,auth/signup,auth/confirm,auth/recovery,auth/confirm/otp/phone/resend` | Actions for which Yandex SmartCaptcha is checked, comma-separated                                  |
| cabinet_login_max_attempts             | 5       | Maximum number of failed login attempts. 0 — no limit                                                                                                                            |
| cabinet_login_decay_seconds            | 900     | Lockout time after the login limit is exceeded, sec.                                                                                                                             |
| cabinet_signup_max_attempts            | 10      | Maximum number of registration attempts. 0 — no limit                                                                                                                            |
| cabinet_signup_decay_seconds           | 900     | Lockout time after the registration limit is exceeded, sec.                                                                                                                      |
| cabinet_recovery_max_attempts          | 5       | Maximum number of password recovery requests. 0 — no limit                                                                                                                       |
| cabinet_recovery_decay_seconds         | 900     | Lockout time after the recovery limit is exceeded, sec.                                                                                                                          |
| cabinet_availability_max_attempts      | 60      | Number of availability check requests (e-mail, phone, login) from one IP after which they are blocked. 0 — no limit                                                              |
| cabinet_availability_decay_seconds     | 900     | Lockout time for availability check requests, sec.                                                                                                                               |
| cabinet_otp_confirm_max_attempts       | 5       | Number of wrong code entries after which entry is blocked. 0 — no limit                                                                                                          |
| cabinet_password_change_attempts_limit | 5       | Maximum number of wrong current password entries on password change. 0 — no limit                                                                                                |
| cabinet_password_change_lock_time      | 900     | Password change lockout time, sec.                                                                                                                                               |
| cabinet_require_current_password       | No      | Require the current password on change even in activation mode (`cabinet_auth_activation = Yes`)                                                                                 |
| cabinet_link_ttl                       | 600     | Lifetime of the link from an email (activation, password recovery, e-mail change), sec.                                                                                          |
| cabinet_trusted_proxies                | empty   | Trusted proxy servers: IP addresses or CIDR ranges, comma-separated (`10.0.0.1, 192.168.1.0/24`). Empty — the client IP is always taken from `REMOTE_ADDR`                        |
| cabinet_sanitize_pcre                  | `/[^-_0-9\\p{L}\\s@.,:\\/\\\\+()]+/iu` | Regular expression: what is cut out of profile fields on save                                                                          |

#### Attempt limits

An attempt is counted atomically before the password or code is checked, so a batch of parallel requests does not bypass the limit.
Counters are stored on the server (in the MODX registry), changing the session does not reset them.

| What is limited                              | Number of attempts                                       | Period                                             | Counter                                              |
|----------------------------------------------|----------------------------------------------------------|----------------------------------------------------|------------------------------------------------------|
| Login by password or login code request      | cabinet_login_max_attempts (5)                           | cabinet_login_decay_seconds (900 s)                | account + IP                                         |
| Activation code on login to an inactive account | cabinet_recovery_max_attempts (5)                     | cabinet_recovery_decay_seconds (900 s)             | user + IP                                            |
| Password recovery                            | cabinet_recovery_max_attempts (5)                        | cabinet_recovery_decay_seconds (900 s)             | IP                                                   |
| Registration                                 | cabinet_signup_max_attempts (10)                         | cabinet_signup_decay_seconds (900 s)               | IP                                                   |
| Field availability check                     | cabinet_availability_max_attempts (60)                   | cabinet_availability_decay_seconds (900 s)         | IP                                                   |
| Entering the SMS/call code                   | cabinet_otp_confirm_max_attempts (5)                     | until the code expires; in the profile — `cabinet_otp_ttl` | code; in the profile — user                  |
| Wrong current password on change             | cabinet_password_change_attempts_limit (5)               | cabinet_password_change_lock_time (900 s)          | user                                                 |
| Code sending                                 | cabinet_otp_phone_sending_limit (3; 0 — no limit)        | cabinet_otp_phone_sending_lock_time (360 min)      | number; login by code — number + IP and number (limit × 2) |

- Between code sends to one number there is a server pause equal to the resend timer (`cabinet_otp_ttl`),
  with any limit.
- A successful login by password and a successful password change reset their counter.
- Once the code entry attempts are used up on registration, recovery or login by code, the code expires — a new one must be requested.
- The current password on change is asked if `cabinet_auth_activation = No` or `cabinet_require_current_password` is enabled.
  Only then does the password change limit apply.

#### Client IP and trusted proxies

IP limits are counted by the address from `REMOTE_ADDR`. If the site is behind a proxy, load balancer or CDN, all visitors
come from the proxy IP and share the same limits. List the proxy addresses in `cabinet_trusted_proxies`: only for requests from these
addresses Cabinet reads the `X-Forwarded-For` and similar headers and takes the first IP from them. CIDR ranges are supported
for IPv4. The same IP goes to captcha checks and to IPinfo (`CabinetGeoIPinfo`).

#### CSRF

Protection is enabled by default (`cabinet_enable_csrf`): the token is stored in the session and passed with every form request.
Disable it only for tests or API scenarios.

[![Security options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/security.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/security.png)

### reCAPTCHA 3

Section `cabinet_setting_recaptcha`. Integration with Google reCAPTCHA 3 for protection against automated attacks. Enabled by
the `cabinet_enable_recaptcha` setting in the "Security" section and works only if both keys are set. reCAPTCHA
is checked on every cabinet form request, except country detection for the phone field.

| Key                              | Default | Description                                                                                                            |
|----------------------------------|---------|------------------------------------------------------------------------------------------------------------------------|
| cabinet_recaptcha_public_key     | empty   | reCAPTCHA API public key. [Create a key](https://www.google.com/recaptcha/admin/create)                                |
| cabinet_recaptcha_secret_key     | empty   | reCAPTCHA API secret key                                                                                               |
| cabinet_recaptcha_score          | 0.5     | Minimum score to pass the check: from 0.0 (bot) to 1.0 (probably a human)                                              |
| cabinet_recaptcha_hidden         | Yes     | Hide the reCAPTCHA badge on the page                                                                                   |
| cabinet_recaptcha_reg_api_script | Yes     | Include the reCAPTCHA JavaScript API. With `No` the script is not included — needed for sites where it is already included in the template: include reCAPTCHA v3 with `?render=<public key>`, otherwise the captcha will not work |

[![reCAPTCHA 3 options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/recaptcha.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/recaptcha.png)

### Yandex SmartCaptcha

Section `cabinet_setting_ya_smartcaptcha`. Integration with Yandex SmartCaptcha for protection against automated attacks.
Enabled by the `cabinet_enable_ya_smartcaptcha` setting in the "Security" section and works only if both keys are set.

| Key                                | Default | Description                                                                                           |
|------------------------------------|---------|-------------------------------------------------------------------------------------------------------|
| cabinet_ya_smartcaptcha_client_key | empty   | Yandex SmartCaptcha client key. [Create a captcha](https://console.yandex.cloud/link/smartcaptcha/)    |
| cabinet_ya_smartcaptcha_server_key | empty   | Yandex SmartCaptcha server key                                                                        |

The captcha is checked only for the actions from `cabinet_ya_smartcaptcha_verify_actions` ("Security" section):

| Action                          | Form                                          |
|---------------------------------|-----------------------------------------------|
| auth/login                      | Login (by password or login code request)     |
| auth/signup                     | Registration                                  |
| auth/recovery                   | Password recovery                             |
| auth/confirm                    | Confirmation code entry                       |
| auth/confirm/otp/phone/resend   | Code resend                                   |

SmartCaptcha widgets exist only in the forms of the `cabinet.auth` chunk. Do not add other actions to the list without your own
widget in the form — their requests will be rejected. The action is compared by exact name, a request with an invalid action
name is rejected.

[![Yandex SmartCaptcha options](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/ya_smart_captcha.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/ya_smart_captcha.png)

## 🧩 Snippets

### cabinetLogin

Snippet for outputting registration/login links or the logged-in user menu. Call it uncached.

#### Parameters

| Parameter     | Default                        | Description                                                                                                                                |
|---------------|--------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| cabinetPageId | 0                              | Cabinet page ID. If 0, the value from the system option `cabinet_home_page_id` is used                                                     |
| loginPageId   | 0                              | Login page ID ("Login" and "Registration" links). If 0, the system option `cabinet_login_page_id`, and if it is missing — the current page  |
| logoutPageId  | 0                              | Page ID after logout. If 0, the system option `cabinet_logout_page_id`, and if it is 0 — the current page                                  |
| tpl           | cabinet.login                  | Display chunk                                                                                                                              |
| tplWrapper    | -                              | Wrapper chunk                                                                                                                              |
| gravatarUrl   | <https://gravatar.com/avatar/> | Gravatar service URL                                                                                                                       |
| css           | -                              | Path to CSS file                                                                                                                           |
| js            | -                              | Path to JavaScript file                                                                                                                    |

The chunk receives the links `{$link_login}`, `{$link_signup}`, `{$link_logout}`, and for a logged-in user —
the user and profile fields and `{$gravatar}`.

### cabinetAuth

Snippet for outputting login, registration and password recovery forms. For a logged-in user in modal mode it outputs
nothing, in page mode it redirects to `loginPageId`.

#### Parameters

| Name              | Default                                         | Description                                                                                                                                                                                      |
|-------------------|-------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| groups            | -                                               | Comma-separated list of groups for user registration; the role after a colon (`Users:1`). If empty, the value from the system option `cabinet_auth_user_group` is used                           |
| addContexts       | -                                               | Additional contexts, comma-separated. E.g. `` &addContexts=`web,ru,en` ``                                                                                                                        |
| loginContext      | -                                               | Main context for login. The current one by default                                                                                                                                               |
| rememberme        | 1                                               | Remember the user for a long time on login. If the form has a "Remember me" checkbox (in the package chunk it is preceded by a hidden `remember=0` field), on login by password the checkbox decides; without a `remember` field in the form it is this property |
| widget            | login                                           | Active form widget. Allowed values: `login`, `signup`, `recovery`. Can also be passed as a GET parameter `?auth_widget=signup`                                                                   |
| loginPageId       | 0                                               | Page ID to send the user to after login. If 0, the system option `cabinet_home_page_id`; if it is missing — the current page in modal mode or the site's home page                                |
| logoutPageId      | 0                                               | Page ID to send the user to after the session ends                                                                                                                                               |
| tpl               | cabinet.auth                                    | Chunk name for snippet output                                                                                                                                                                    |
| tplLogout         | cabinet.auth.logout                             | Chunk for a logged-in user. Not used in the current version                                                                                                                                      |
| tplWrapper        | cabinet.auth.wrapper                            | Wrapper chunk name for snippet output                                                                                                                                                            |
| tplMessageWrapper | cabinet.message.wrapper                         | Chunk name for form message wrapper                                                                                                                                                              |
| css               | {assets_url}components/cabinet/css/web/auth.css | Path to the included CSS file                                                                                                                                                                    |
| js                | {assets_url}components/cabinet/js/web/auth.js   | Path to the included JavaScript file                                                                                                                                                             |

### cabinetProfile

Snippet for outputting the user profile form. For an unauthorized user it outputs nothing.

#### Parameters

| Name              | Default                                                                                                                                                         | Description                                                                                                                                                                                                  |
|-------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| allowedFields     | username:50,email:50,fullname:50,phone:12,mobilephone:12,dob:10,gender,address,country,city,state,zip,fax,comment,specifiedpassword,confirmpassword             | Comma-separated list of user fields allowed for editing. You can also set the maximum value length with a colon. The length does not apply to `mobilephone`: the number is saved whole in the single format |
| requiredFields    | username,email                                                                                                                                                  | List of required fields when editing. In `phone` mode, `mobilephone` is added to them automatically                                                                                                          |
| avatar            | {"w":200,"h":200,"zc":0,"bg":"ffffff","f":"jpg"}                                                                                                                | JSON string with phpThumb conversion parameters for the avatar                                                                                                                                               |
| avatarPath        | {assets_path}images/avatar                                                                                                                                      | Directory for saving avatars. Each user's files are in a subfolder with their ID                                                                                                                             |
| avatarUrl         | {assets_url}images/avatar                                                                                                                                       | Avatar directory URL                                                                                                                                                                                         |
| gravatarUrl       | <https://gravatar.com/avatar/>                                                                                                                                  | Gravatar URL                                                                                                                                                                                                 |
| tpl               | cabinet.profile                                                                                                                                                 | Chunk name for snippet output                                                                                                                                                                                |
| tplWrapper        | cabinet.profile.wrapper                                                                                                                                         | Wrapper chunk name for snippet output                                                                                                                                                                        |
| tplMessageWrapper | cabinet.message.wrapper                                                                                                                                         | Chunk name for form message wrapper                                                                                                                                                                          |
| css               | {assets_url}components/cabinet/css/web/profile.css                                                                                                              | Path to the included CSS file                                                                                                                                                                                |
| js                | {assets_url}components/cabinet/js/web/profile.js                                                                                                                | Path to the included JavaScript file                                                                                                                                                                         |

A new e-mail (`email` mode) or a new phone (`phone` mode) is saved only after confirmation by a link or a code.

### cabinetOrders

Snippet for outputting the user's order list. Works for a logged-in user when miniShop2 is installed.

[![Order list output](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/orders.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/orders.png)

#### Parameters

| Name                 | Default                                         | Description                                                                                                                                                                                         |
|----------------------|-------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| statusAlias          | -                                               | JSON string with alternative order status IDs. Example: {"6":1,"8":11} where 6 is the current order status and 1 is the status the client will see; the status filter takes the substitution into account |
| allowCancelStatuses  | 1                                               | Comma-separated list of order status IDs for which the client can cancel the order                                                                                                                  |
| cancelledStatus      | 4                                               | Status ID for orders cancelled by the client                                                                                                                                                        |
| excludeStatuses      | 5                                               | Comma-separated list of order status IDs to exclude from the output in the filter                                                                                                                   |
| criteriaAvailability | -                                               | JSON string with additional criteria for checking that a product is available for ordering. Without a value: {"published":1,"deleted":0}. Example of extending: {"price:>":0,"count:!=":0}          |
| sharePageId          | 0                                               | Page ID for shared order output. If 0, the value from the system option `cabinet_shared_order_page_id` is used                                                                                      |
| detailsPageId        | 0                                               | Page ID for order details output. If 0, the value from the system option `cabinet_order_details_page_id` is used                                                                                    |
| thumbs               |                                                 | Comma-separated list of thumbnail sizes. E.g. "120x90,360x240" gives the placeholders `[[+120x90]]` and `[[+360x240]]`. Images must be pre-generated in the product gallery                         |
| currencySymbol       | symbol_right                                    | Currency symbol column in msMultiCurrency. Allowed values: symbol_left; symbol_right                                                                                                                |
| limit                | 12                                              | Maximum number of results                                                                                                                                                                           |
| offset               | 0                                               | Number of results to skip                                                                                                                                                                           |
| sortby               | createdon                                       | Sort field                                                                                                                                                                                          |
| sortdir              | DESC                                            | Sort direction                                                                                                                                                                                      |
| where                |                                                 | Additional query parameters, JSON-encoded. `leftJoin`, `innerJoin`, `select`, `groupby` are also accepted                                                                                           |
| return               | tpl                                             | Output method. Allowed values: tpl and data                                                                                                                                                         |
| tpl                  | cabinet.orders                                  | Chunk name for snippet output                                                                                                                                                                       |
| tplWrapper           | -                                               | Wrapper chunk name for snippet output                                                                                                                                                               |
| tplMessageWrapper    | cabinet.message.wrapper                         | Chunk name for form message wrapper                                                                                                                                                                 |
| showLog              | -                                               | Output the pdoFetch query log (only for a user logged in to the manager)                                                                                                                            |
| css                  | -                                               | Path to the included CSS file                                                                                                                                                                       |
| js                   | {assets_url}components/cabinet/js/web/orders.js | Path to the included JavaScript file                                                                                                                                                                |

### cabinetOrderDetails

Snippet for outputting order details. The order ID is taken from the `order` GET parameter; without it — a 404 page.

[![Order details output](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/order_details.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/order_details.png)

#### Parameters

| Name | Default               | Description                   |
|------|-----------------------|-------------------------------|
| tpl  | cabinet.order.details | Chunk name for snippet output |

This snippet is a wrapper over `cabinetOrders` and accepts all its parameters.

### cabinetOrdersStats

Snippet for outputting overall order statistics.

#### Parameters

| Name              | Default              | Description                                                                          |
|-------------------|----------------------|--------------------------------------------------------------------------------------|
| activeStatuses    | 1                    | Comma-separated list of active order status IDs                                      |
| cancelledStatuses | 4                    | Comma-separated list of cancelled order status IDs                                   |
| completedStatuses | 2,3                  | Comma-separated list of completed order status IDs                                   |
| currencySymbol    | symbol_right         | Currency symbol column in msMultiCurrency. Allowed values: symbol_left; symbol_right |
| where             | -                    | Additional query parameters in JSON. `leftJoin`, `innerJoin`, `select`, `groupby` are also accepted |
| return            | tpl                  | Output method. Allowed values: tpl and data                                          |
| tpl               | cabinet.orders.stats | Chunk name for snippet output                                                        |
| tplWrapper        | -                    | Wrapper chunk name for snippet output                                                |
| css               | -                    | Path to the included CSS file                                                        |
| js                | -                    | Path to the included JavaScript file                                                 |

### cabinetSharedOrder

Snippet for outputting a shared order. The order key is taken from the `order` GET parameter; without it — a 404 page.

#### Parameters

| Name              | Default                                         | Description                                                                                                                                                                  |
|-------------------|-------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| thumbs            |                                                 | Comma-separated list of thumbnail sizes. E.g. "120x90,360x240" gives the placeholders `[[+120x90]]` and `[[+360x240]]`. Images must be pre-generated in the product gallery  |
| currencySymbol    | symbol_right                                    | Currency symbol column in msMultiCurrency. Allowed values: symbol_left; symbol_right                                                                                         |
| tpl               | cabinet.shared.order                            | Chunk name for snippet output                                                                                                                                                |
| tplWrapper        | -                                               | Wrapper chunk name for snippet output                                                                                                                                        |
| tplMessageWrapper | cabinet.message.wrapper                         | Chunk name for form message wrapper                                                                                                                                          |
| css               | -                                               | Path to the included CSS file                                                                                                                                                |
| js                | {assets_url}components/cabinet/js/web/orders.js | Path to the included JavaScript file                                                                                                                                         |

## 📫 System events

Parameter values can be changed from a plugin via `$modx->event->returnedValues` — Cabinet will substitute them for
the original ones (for example, `url` in `cabinetBeforeMakeUrl` and `cabinetMakeUrl`, `available` in `cabinetIsAvailableProduct`,
`data` in `cabinetBeforePrepareOrderProduct`, `file` in `cabinetBeforeUploadAvatar`).

### cabinetBeforeMakeUrl

Event before URL creation.

#### Parameters

| Parameter | Description                                           |
|-----------|-------------------------------------------------------|
| id        | Resource ID                                           |
| url       | Final URL (if not empty, cabinetMakeUrl will not run) |
| context   | Context for URL creation scope                        |
| args      | Query string                                          |
| scheme    | URL format                                            |
| options   | Options array                                         |
| tools     | CabinetTools instance                                 |

### cabinetMakeUrl

Event of URL creation.

#### Parameters

| Name    | Description                                        |
|---------|----------------------------------------------------|
| id      | ID of the resource the URL is created for          |
| url     | Final URL value                                    |
| context | Sets the context for the URL creation scope        |
| args    | Query string added to the generated URL            |
| scheme  | The scheme shows in which format the URL is created |
| options | Array of options for creating the resource URL     |
| tools   | Reference to the CabinetTools class instance       |

### cabinetIsAvailableProduct

Event of getting the product availability status for ordering.

#### Parameters

| Name      | Description                                 |
|-----------|---------------------------------------------|
| id        | Product ID                                  |
| data      | Product data as an array                    |
| available | Availability status. Allowed values: 0 and 1 |
| tools     | Reference to the CabinetTools class instance |

### cabinetBeforePrepareOrderProduct

Event of preparing the product data from an order.

#### Parameters

| Name       | Description                                  |
|------------|----------------------------------------------|
| order_id   | Order ID                                     |
| product_id | Product ID                                   |
| data       | Product data as an array                     |
| order      | Reference to the msOrder class instance      |
| tools      | Reference to the CabinetTools class instance |

### cabinetBeforeUploadAvatar

Event before avatar upload.

#### Parameters

| Name    | Description                                          |
|---------|------------------------------------------------------|
| userId  | User ID                                              |
| user    | Reference to the modUser class instance              |
| file    | Path to the uploaded avatar file                     |
| context | Reference to the avatar upload processor instance    |
| tools   | Reference to the CabinetTools class instance         |

### cabinetUploadAvatar

Event of avatar upload.

#### Parameters

| Name    | Description                                                         |
|---------|---------------------------------------------------------------------|
| userId  | User ID                                                             |
| user    | Reference to the modUser class instance                             |
| file    | Path to the avatar file                                             |
| url     | URL of the uploaded avatar                                          |
| x       | Deprecated: the same value as in `url`; will be removed in the next version |
| context | Reference to the avatar upload processor instance                   |
| tools   | Reference to the CabinetTools class instance                        |

### cabinetBeforeRemoveAvatar

Event before avatar removal.

#### Parameters

| Name    | Description                                  |
|---------|----------------------------------------------|
| userId  | User ID                                      |
| user    | Reference to the modUser class instance      |
| file    | Path to the avatar file                      |
| context | Reference to the profile processor instance  |
| tools   | Reference to the CabinetTools class instance |

### cabinetRemoveAvatar

Event of avatar removal.

#### Parameters

| Name    | Description                                  |
|---------|----------------------------------------------|
| userId  | User ID                                      |
| user    | Reference to the modUser class instance      |
| context | Reference to the profile processor instance  |
| tools   | Reference to the CabinetTools class instance |

## 💻 Development

### Lexicons

All Cabinet texts — labels, messages, SMS and emails — live in lexicons of the `cabinet` namespace:

| Topic     | What it contains                                                                              |
|-----------|-----------------------------------------------------------------------------------------------|
| `default` | Common strings: request errors (CSRF, limit, captcha), link and button labels                 |
| `auth`    | Login, registration, password recovery, login by code, all SMS with codes, auto-registration  |
| `profile` | Profile, password, phone and e-mail change, avatar                                            |
| `order`   | Orders, order details, order share link                                                       |

Change texts in Lexicon Management ("Admin" menu — the gear icon — → "Lexicon Management"): pick the `cabinet`
namespace, the topic and **the site language** — after you pick the namespace the manager switches the language to
`en` by itself, and an edit saved in another language will not appear on the site. Clear the site cache afterwards.

Edits made in Lexicon Management are stored in the database and survive package updates. The lexicon files
(`core/components/cabinet/lexicon/`) are overwritten by an update — do not edit them.

[![Auth lexicon](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/lexicon_auth.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/lexicon_auth.png)

[![Profile lexicon](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/lexicon_profile.png)](https://raw.githubusercontent.com/Prihod/modx-extras-docs/main/Cabinet/images/lexicon_profile.png)

### SMS and email texts

SMS texts are stored only in lexicons — there are no separate chunks for them:

| Lexicon key                                | Topic     | When it is sent                                                  | Placeholders                                    |
|--------------------------------------------|-----------|------------------------------------------------------------------|-------------------------------------------------|
| cabinet_auth_register_notice_phone         | `auth`    | Activation code on registration                                  | `{$code}`, `{$password}`, user fields           |
| cabinet_auth_activate_notice_phone         | `auth`    | Code on password recovery and on login to an inactive account    | `{$code}`, `{$password}`, user fields           |
| cabinet_auth_login_notice_phone            | `auth`    | Login code (login by code)                                       | `{$code}`, user fields                          |
| cabinet_profile_activate_notice_phone      | `profile` | Confirmation code for a new number in the profile                | `{$code}`, user fields                          |
| cabinet_auth_auto_reg_notice_phone_message | `auth`    | Login details on miniShop2 auto-registration                     | `{$username}`, `{$password}`, `{$link_profile}` |

- In SMS texts use Fenom tags: `{$code}`, `{$_modx->config.site_name}`, conditions `{if $password?}…{/if}` —
  not MODX `[[+…]]` tags.
- Fenom eats a line break right after a tag, so write a line break as `{"\n"}`:
  `Login: {$username}{"\n"}Password: {$password}`. In the lexicon file such a string must be in PHP single quotes.
- In `call` mode no SMS is sent — the code is spoken during the call.
- SMS are not wrapped in the email chunk.

Emails are built from the lexicons `cabinet_auth_register_notice_email`, `cabinet_auth_activate_notice_email`,
`cabinet_profile_activate_notice_email`, `cabinet_auth_auto_reg_notice_email_message` (subject —
`cabinet_auth_auto_reg_notice_email_subject`) and are wrapped in the chunk from the `cabinet_tpl_email` setting
(`cabinet.email` by default). The chunk receives `{$output}` — the email body, `{$act}` — the email type and `{$data}` — the user
data. Email subjects are `cabinet_auth_email_subject` and `cabinet_profile_confirm_email_subject`.

To change a text, edit the entry in "Lexicon management" (namespace `cabinet`, the needed language and topic).

### Console scripts

Scripts are run from the command line in the site root.

**core/components/cabinet/scripts/generate_orders_share_key.php**  
Script for generating sharing keys for orders created before Cabinet was installed.

```bash
php core/components/cabinet/scripts/generate_orders_share_key.php
```

**core/components/cabinet/scripts/normalize_phones.php**  
Report on profile phones (`mobilephone`) and converting them to the single format. Without parameters — a report only, the database
is not changed:

```bash
php core/components/cabinet/scripts/normalize_phones.php
```

With the `--apply` parameter it writes the safe changes:

```bash
php core/components/cabinet/scripts/normalize_phones.php --apply
```

The report divides numbers into categories:

| Category       | What it is                                                                                                 | `--apply`             |
|----------------|------------------------------------------------------------------------------------------------------------|-----------------------|
| `ok`           | The number is already in the single format                                                                 | —                     |
| `change`       | The same number in another spelling (`89195…`, `+7 (919) …`, `+4915…` → `+49 15…`)                         | converted             |
| `legacy`       | "+" and digits without a country code, as saved by old versions (`+9195551234` → `+79195551234`)           | converted             |
| `ambiguous`    | The string reads both as a number of another country and as the old spelling (`+9601234567`: Maldives or +7 960…?) | not changed, manually |
| `unrecognized` | The number is not recognized: no such country code or a wrong length                                       | not changed, manually |

Separately, it lists numbers that become identical for several users after conversion (login by code is forbidden for them), and suspicious
numbers — those not in the country's numbering plan; inactive accounts and a country code "hidden" after `+7`
are marked for them. The script never changes ambiguous, unrecognized and suspicious numbers —
ask the owner for the number and fix it manually. The same migration (`change` and `legacy`) is performed automatically
on package install and update.
