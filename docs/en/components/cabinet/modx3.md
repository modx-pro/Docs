# Cabinet for MODX 3

The Cabinet version for MODX Revolution 3: a cabinet REST API (`assets/components/cabinet/api.php`), classes in `core/components/cabinet/src`,
and MiniShop3 integration. The general structure, snippets, chunks and events are the same as in the MODX 2 version — see [Cabinet for MODX 2](modx2).
This page covers what is arranged differently in the MODX 3 version or exists only in it.

Package requirements: PHP 8.4+, MODX 3.1.2+, pdoTools 3.1.0+.

## ✨ Differences from the MODX 2 version

Login by a code from an SMS/call, the threshold captcha, atomic attempt limits on all paths, country selection in the phone field and
the country restriction (`cabinet_phone_countries`) exist in both versions and work the same way (in MODX 2 — since versions 1.3.0-pl
and 1.4.0-pl). Below are only the differences between the versions.

### Arranged differently in MODX 3

- **REST API** instead of `action.php` and processors: the frontend calls `assets/components/cabinet/api.php?_rest=<route>`
  (`auth/login`, `profile/update`…). The frontend scripts are written in TypeScript.
- **MiniShop3** instead of miniShop2: auto-registration on order and the "share order" link. The `share_key` column in the orders
  table is created by the Cabinet installer. If MiniShop3 was installed after Cabinet, reinstall Cabinet so that the column appears.
- **Limit setting names and units are different**: time in MODX 3 is set in minutes, in MODX 2 — in seconds (table below).
  MODX 3 does not read the old keys.
- **The phone provider** is set by a short name (`AlphaSms`) or a full class name. If the class is not found,
  Cabinet writes an error to the log and switches to `PhoneLog`. In MODX 2 you need the class name from `handlers/phone/`
  (`CabinetAlphaSms`).
- **Handler classes** are set by full names with a namespace: `Cabinet\Tools\Tools`,
  `Cabinet\Auth\Social\SocialHybridAuth`, `Cabinet\Storage\SessionStorage`.
- **The phone is stored in E.164 format without spaces** for all countries (`+4915123456789`). In MODX 2 only +7 and +380
  numbers are stored this way, and numbers of other countries — with a space after the country code (`+49 15123456789`).
- **The local Ukrainian format `0XXXXXXXXX` is not recognized**: it coincides with the local formats of other countries. MODX 2
  converts it to `+380…`.
- **Trusted proxies** (`cabinet_trusted_proxies`) are set only by exact IPs, and only the `X-Forwarded-For` header
  is taken into account. MODX 2 also accepts IPv4 subnets (`192.168.1.0/24`).
- **Groups on registration** (`cabinet_auth_user_group`) are set by a JSON array with group and role IDs:
  `[{"usergroup": 1, "role": 1}]` (the `rank` field is optional). In MODX 2 it is a comma-separated list of names: `Users:1`.
  The package does not create this setting: if it is not in the list, create it yourself in the `cabinet` namespace.
- **`cabinet_require_current_password`** is "Yes" by default, in MODX 2 — "No".
- **Settings that do not exist in MODX 2**: `cabinet_avatar_max_size` — the maximum avatar size in bytes (default
  5242880, that is 5 MB; 0 — no limit), `cabinet_otp_verify_lock_time` — the code entry lockout period,
  `cabinet_ya_smartcaptcha_timeout` — the SmartCaptcha check timeout.

### MODX 2 only

- **Country auto-detection in the phone field** (MODX 2, 1.5.0-pl): by the browser time zone and by IP, the settings
  `cabinet_phone_detect_country`, `cabinet_geo_handler_class`, `cabinet_geo_ipinfo_token`. In MODX 3 an empty field
  shows the first country from `cabinet_phone_preferred_countries`.
- **Converting phones on install and the `normalize_phones.php` report** on ambiguous and suspicious numbers. They are not needed
  in MODX 3: numbers of the old format were never saved there.
- **A daily warning in the log** if login by code is enabled without a captcha on `auth/login`. MODX 3 writes a warning
  only when the captcha threshold is set but the provider is not configured (see "Threshold captcha for login by code" below).

### Mapping of limit settings

| What is limited                   | MODX 2: attempts / period                                                          | MODX 3: attempts / period                                                          |
|-----------------------------------|------------------------------------------------------------------------------------|------------------------------------------------------------------------------------|
| Login                             | cabinet_login_max_attempts (5) / cabinet_login_decay_seconds (900 sec)             | cabinet_login_attempts_limit (10) / cabinet_login_lock_time (15 min)               |
| Password recovery                 | cabinet_recovery_max_attempts (5) / cabinet_recovery_decay_seconds (900 sec)       | cabinet_recovery_attempts_limit (5) / cabinet_recovery_lock_time (15 min)          |
| Registration                      | cabinet_signup_max_attempts (10) / cabinet_signup_decay_seconds (900 sec)          | cabinet_signup_attempts_limit (10) / cabinet_signup_lock_time (60 min)             |
| Field availability check          | cabinet_availability_max_attempts (60) / cabinet_availability_decay_seconds (900 sec) | cabinet_availability_attempts_limit (60) / cabinet_availability_lock_time (1 min) |
| Code entry                        | cabinet_otp_confirm_max_attempts (5) / period — `cabinet_otp_ttl`                  | cabinet_otp_verify_attempts_limit (5) / cabinet_otp_verify_lock_time (15 min)      |
| Wrong current password on change  | cabinet_password_change_attempts_limit (5) / cabinet_password_change_lock_time (**900 sec**) | the same keys: (5) / (**15 min**)                                        |
| Code sending                      | cabinet_otp_phone_sending_limit (3) / cabinet_otp_phone_sending_lock_time (360 min) | the same keys and units                                                          |

> ⚠️ `cabinet_password_change_lock_time` has the same name, but in MODX 2 it is set in seconds and in MODX 3 — in minutes.
> If you carry the value `900` over as is, in MODX 3 you get a 15-hour lockout.

## 📱 SMS/Voice OTP

### Provider

Set the provider in the `cabinet_phone_handler_class` setting — by the short name of a built-in provider or by the full
name of your own class implementing `Cabinet\Phone\PhoneInterface`. The default is `PhoneLog` — a test provider:
it sends nothing and writes SMS and call codes to the MODX error log.

| Provider                             | Country | SMS | Call | Config setting             | JSON configuration keys                          |
|--------------------------------------|---------|-----|------|----------------------------|--------------------------------------------------|
| [GreenSms](https://greensms.ru/)     | RU      | ✓   | ✓    | cabinet_greensms_config    | `login`, `password`, `api_key`, `sender`, `lang` |
| [TeraSms](https://terasms.ru/)       | RU      | ✓   | ✓    | cabinet_terasms_config     | `login`, `password`, `token`, `sender`           |
| [AlphaSms](https://alphasms.ua/)     | UA      | ✓   | ✓    | cabinet_alphasms_config    | `api_key`, `sender`                              |
| [SmsClubMobi](https://smsclub.mobi/) | UA      | ✓   | ✗    | cabinet_smsclubmobi_config | `api_key`, `sender`                              |
| PhoneLog                             | Demo    | ✓   | ✓    | —                          | —                                                |

Example: `cabinet_phone_handler_class` = `AlphaSms`, `cabinet_alphasms_config` = `{"api_key": "…", "sender": "MyShop"}`.

If the provider class is not found or cannot be created, Cabinet writes an error to the log and switches to `PhoneLog`:
no SMS are sent then. After changing the provider, check the error log.

### Mode and code

| Setting                       | Default | Description                                                                                |
|-------------------------------|---------|--------------------------------------------------------------------------------------------|
| cabinet_otp_phone_mode        | sms     | `sms` — code by SMS, `call` — code by call (set by the provider, usually 4 digits)         |
| cabinet_otp_phone_code_length | 4       | SMS code length. In `call` mode, the provider's code of any length is accepted             |
| cabinet_otp_ttl               | 180     | Code lifetime, sec. The resend timer on the form has the same value                        |
| cabinet_link_ttl              | 600     | Lifetime of the activation link in e-mail mode, sec.                                       |

### Phone numbers

The number is stored, searched and sent to the provider in E.164 format without spaces (`+4915123456789`). It is checked against the country
code and the length of a mobile number (a table from the libphonenumber metadata). Search by number is an exact match only.

- Without "+": `8XXXXXXXXXX` (11 digits) → RU/KZ `+7…`, the Ukrainian format `8 0XX…` → `+380…`; 10 digits starting
  with `9` → `+7…`; an international number without "+" is accepted from 11 digits.
- With "+" the number is always international: `+9601234567` is the Maldives, not `+7 960…`. Only `+89…`, `+801…`–`+807…` and `+809…`
  are converted to `+7` and `+380`: these codes are not assigned to any country.
- The local format `0XXXXXXXXX` is not recognized: it coincides with the local formats of other countries.
- A number saved in the admin panel or on MiniShop3 auto-registration is converted to the same format by a plugin (the
  `OnUserBeforeSave` event). An unrecognized number and a number already recorded for another user are left as is.
- If the number is recorded for several profiles, login and recovery by it do not pass, and an ERROR-level entry
  is written to the error log.

## 🌍 Country selection in the phone field

Works as in MODX 2 (see [Cabinet for MODX 2](modx2)). The country selection is in the phone field of the login-by-code
form, on registration, on password recovery (in `phone` mode) and in the profile. The field has the country flag, a searchable country list
and the number mask of the selected country. Differences from MODX 2:

- The visitor's country is not detected. An empty field shows the first country from `cabinet_phone_preferred_countries`,
  and if the list is empty — the country of the site language.
- The number is stored in E.164 format without spaces for all countries (see "Phone numbers" above).

| Setting                           | Default     | Description                                                                                                       |
|-----------------------------------|-------------|-------------------------------------------------------------------------------------------------------------------|
| cabinet_phone_countries           |             | Comma-separated ISO country codes: numbers of these countries are accepted on registration and phone change. Empty — all countries |
| cabinet_phone_preferred_countries | ru,kz,by,uz | Countries at the top of the list; the first is selected by default                                                |

> ⚠️ In `phone` mode, open registration sends an SMS to any number from the allowed countries, and you pay for
> international SMS. Leave in `cabinet_phone_countries` only the countries your provider delivers messages to.
> Countries sharing a calling code are not told apart: if you allow `kz`, the whole `+7` code is allowed. If the setting has
> no known ISO code at all (`rus`, `ru;kz`), numbers are not accepted at all and an error is written to the log.

## 🔑 Login by SMS/call code

The `cabinet_auth_login_otp` setting (default `No`) works only with `cabinet_auth_mode = phone`.

- The login form asks only for the phone (a field with country selection and a "Get code" button). There is no password field or
  "Forgot password" link in it.
- The code arrives by SMS or call (per `cabinet_otp_phone_mode`). It is entered in the confirmation form with a timer and resend.
- **The user's password does not change** — this is a separate path, not password recovery.
- An inactive user is activated and logged in after the correct code. A blocked user is refused both on code request and on entry.
- The user is looked up only by the profile phone field. If the number is recorded for several profiles, the code is not sent.
  The code goes to the number recorded in the account.
- If the country of the number is not in `cabinet_phone_countries`, the code is not sent.
- Disabling the setting invalidates the codes already issued: confirmation and resend do not pass.
- While a code is valid, a new one is not issued; resending is available after the timer ends.
- The code is stored as a hash, separately for each session: another session requesting a code for the same number will not overwrite
  or use up the owner's code.
- A plugin on `OnBeforeWebLogin` can forbid login the same way as with login by password.

### Fixed in MODX 2, not working yet in MODX 3 (being fixed)

These fixes were released in MODX 2 in version 1.5.0-pl, and MODX 3 does not have them yet:

- `cabinet_recaptcha_reg_api_script` = No does not disable including the reCAPTCHA script — it is always included.
- The `cabinetUploadAvatar` event passes the avatar address in the `x` parameter, not `url`.
- `cabinetOrders`: `statusAlias` is not taken into account in the status filter. The example `{"6":1,"8":11}` — in MODX 3 it is written
  in the property description without quotes (`{6:1,8:11}`) and does not work in that form.
- "Remember me": the login form checkbox does not affect the login duration, only the `rememberme` snippet property works.
- There is no server pause between repeated code sends to one number on confirmation (registration, phone change, etc.) —
  the resend timer works only in the browser; the `cabinet_otp_phone_sending_limit` limit still applies.

## 🛡️ Security

### Limits

An attempt is counted atomically (under the MySQL `GET_LOCK` lock) before the password or code is checked, so parallel
requests do not bypass the limit. A successful login and a successful password change reset their counter.

| What is limited                         | Number of attempts                           | Period                                         | Counter                                                  |
|-----------------------------------------|----------------------------------------------|------------------------------------------------|----------------------------------------------------------|
| Login                                   | cabinet_login_attempts_limit (10)            | cabinet_login_lock_time (15 min)               | account (or the entered login) + IP                      |
| Password recovery                       | cabinet_recovery_attempts_limit (5)          | cabinet_recovery_lock_time (15 min)            | login + IP                                               |
| Activation code on login of an inactive user | cabinet_recovery_attempts_limit (5)     | cabinet_recovery_lock_time (15 min)            | user + IP                                                |
| Registration                            | cabinet_signup_attempts_limit (10)           | cabinet_signup_lock_time (60 min)              | IP                                                       |
| Field availability check                | cabinet_availability_attempts_limit (60)     | cabinet_availability_lock_time (1 min)         | IP                                                       |
| Code entry                              | cabinet_otp_verify_attempts_limit (5)        | cabinet_otp_verify_lock_time (15 min)          | registration, recovery, activation — number + session, total per number — limit × 2; phone change — user; login code — each code separately |
| Code sending                            | cabinet_otp_phone_sending_limit (3)          | cabinet_otp_phone_sending_lock_time (360 min)  | number + IP; total per number — limit × 2                |
| Wrong current password on change        | cabinet_password_change_attempts_limit (5)   | cabinet_password_change_lock_time (15 min)     | user                                                     |

A value of 0 disables the limit. If the provider did not deliver the code, the send attempt is returned to the "number + IP" counter,
and the total per-number counter stays used up. The client IP is taken from `REMOTE_ADDR`. Cabinet trusts the `X-Forwarded-For`
header only for the addresses from `cabinet_trusted_proxies` (exact IPs, comma-separated, subnets are not supported).

### Recommendations for login by code

- A 4-digit code alone opens the account, and limits protect it from brute force. With the default settings, at most 6 codes
  are issued per number in 6 hours, 5 attempts per code — that is at most 30 attempts out of 10,000, about a **0.3%**
  chance to guess the code in that time. Each increase of the limits raises this chance proportionally.
- **Do not set `cabinet_otp_phone_sending_limit = 0`**: it disables the send limit. Then brute force is limited only by
  5 attempts per each new code, and new codes can be requested without limits — and without a limit on your SMS costs.
- **On a production site, enable the threshold captcha**: `cabinet_auth_login_otp_captcha_after` = 2–3 and the provider
  `cabinet_auth_login_otp_captcha` with keys set (see below). The threshold is off (0) by default.
- A 6-digit code is 100 times harder to guess, but in `call` mode the code is set by the call provider — usually 4 digits.

### Threshold captcha for login by code

| Setting                                | Default | Description |
|----------------------------------------|---------|-------------|
| cabinet_auth_login_otp_captcha_after   | 0       | After this many login code sends to a number (from all IPs within the `cabinet_otp_phone_sending_lock_time` period), every further code request requires a captcha. 0 — disabled. Limits always apply |
| cabinet_auth_login_otp_captcha         | —       | `smartcaptcha` (Yandex SmartCaptcha) or `recaptcha` (Google reCAPTCHA v3). Empty — the provider with keys set; if both have keys, the one enabled on the site is chosen |

The keys of the chosen provider are required (`cabinet_ya_smartcaptcha_client_key` / `_server_key` or
`cabinet_recaptcha_public_key` / `_secret_key`); enabling the captcha for all forms is not required. Until the threshold is reached,
the user does not see a captcha. When the threshold is reached, the server answers `captcha_required`, and the form shows SmartCaptcha
or repeats the request itself with a reCAPTCHA token. If the threshold is set but the provider is not configured, a warning is written to the error log
once a day, and only the limits protect.

### Captcha for forms

- **reCAPTCHA v3** (`cabinet_enable_recaptcha`) is checked on every POST request of the forms; the forms get the token themselves.
- **Yandex SmartCaptcha** (`cabinet_enable_ya_smartcaptcha`) is checked for the actions from
  `cabinet_ya_smartcaptcha_verify_actions` (by default `auth/login,auth/signup,auth/confirm,auth/recovery,auth/confirm/otp/phone/resend`).
  The action is compared by the canonical route name, so another spelling (`Auth/Login`, `auth//login`)
  does not let the check be bypassed, and an invalid action name is rejected. The check request timeout is 3 sec; it is changed by the
  `cabinet_ya_smartcaptcha_timeout` setting, which the package does not create — create it yourself if needed.

### Other

- CSRF protection (`cabinet_enable_csrf`) is enabled by default.
- The logout link from `cabinetLogin` contains a CSRF token: **call the snippet uncached** — `[[!cabinetLogin]]`,
  otherwise the logout link will stop working.
- Confirming an e-mail change by a link works only for the user who requested it. When confirming a phone
  change, it is checked once more that the number is not taken by another account.

## 💻 Development

- Code check: `cd core/components/cabinet && composer qa` (php-cs-fixer, rector, unit tests); automatic style fix — `composer qaf`.
- Integration tests on a real MODX 3 core and database (`modxkit/testbench`):

  ```bash
  cd core/components/cabinet
  docker compose -f vendor/modxkit/testbench/ci/docker-compose.yml up -d --wait mysql
  MODX_TESTBENCH_DB_HOST=127.0.0.1 MODX_TESTBENCH_DB_USER=root MODX_TESTBENCH_DB_PASS=testbench composer test:integration
  ```

- Frontend build: `cd assets/components/cabinet/dev && npm run build`.
