# Вход по коду

С версий 2.10.0 (MODX 2) и 3.2.0-pl (MODX 3). **SendIt** умеет авторизовывать и регистрировать пользователя по одноразовому коду: пользователь вводит телефон (или email, chat id), получает код и вводит его в форму.

::: info Версии
В линии MODX 2 — с 2.10.0 (отправка на почту и вход одной формой — с 2.11.0-pl, вход или регистрация одним пресетом и ввод кода с маской — с 2.12.0-pl), в линии MODX 3 — всё с 3.2.0-pl, кроме `method=auto` и маски кода.
:::

Как это устроено:

* Сниппет [siSendCode](/components/sendit/snippets#sisendcode) генерирует код и передаёт его классу отправки проекта.
* Валидатор [siCheckCode](/components/sendit/snippets#sicheckcode) проверяет введённый код.
* Хук [siCodeIdentification](/components/sendit/snippets#sicodeidentification) находит пользователя и авторизует его или регистрирует нового.
* В базе хранится не сам код, а его HMAC-подпись, причём под ключом получателя, а не сессии, поэтому код, запрошенный в одном браузере, можно ввести в другом. После успешного входа код сгорает.
* Телефон ищется по цифрам, без учёта маски в профиле: `+7 (900) 000-00-00`, `89000000000` и `79000000000` считаются одним номером.
* Код можно вводить с маской (с 2.12.0-pl): пробелы и дефисы при сверке снимаются, `123-456`, `123 456` и `123456` — один и тот же код. Буквы и цифры кода не трогаются.

## Класс отправки кода {#sender}

Доставку кода пакет не реализует: канал (SMS, Telegram, почта) у каждого проекта свой. Проект пишет класс, реализующий интерфейс `siCodeSender`, и подключает его.

::: tip MODX 3
В линии MODX 3 интерфейс называется `SendIt\Auth\CodeSenderInterface` (методы те же). В `si_code_sender` указывается полное имя класса с пространством имён. Если класс подключается через Composer (например, из пространства имён проекта), `si_code_sender_path` оставьте пустым, иначе укажите путь к файлу класса.
:::

::: details Интерфейс siCodeSender

```php:line-numbers
interface siCodeSender
{
  /**
   * @param string $recipient получатель как его ввёл пользователь (телефон, email, chat id)
   * @param string $code код для отправки
   * @param array $params параметры пресета
   * @return bool
   */
  public function send(string $recipient, string $code, array $params): bool;

  /**
   * Текст ошибки для пользователя, если send() вернул false.
   * @return string
   */
  public function getError(): string;
}
```

:::

Конструктор класса получает `\modX $modx` и параметры пресета.

::: details Пример класса отправки по SMS

Файл `core/elements/classes/smscodesender.class.php`:

```php:line-numbers
<?php

class SmsCodeSender implements siCodeSender
{
  private modX $modx;
  private array $params;
  private string $error = '';

  public function __construct(modX $modx, array $params = [])
  {
    $this->modx = $modx;
    $this->params = $params;
  }

  public function send(string $recipient, string $code, array $params): bool
  {
    $phone = preg_replace('/\D+/', '', $recipient);
    $query = http_build_query([
      'api_id' => $this->modx->getOption('sms_api_key'),
      'to' => $phone,
      'msg' => 'Код для входа: ' . $code,
      'json' => 1,
    ]);
    $response = json_decode((string)file_get_contents('https://sms.ru/sms/send?' . $query), true);
    if (($response['status'] ?? '') !== 'OK') {
      $this->error = 'Не удалось отправить SMS. Попробуйте позже.';
      return false;
    }
    return true;
  }

  public function getError(): string
  {
    return $this->error;
  }
}
```

:::

Класс подключается системными настройками или параметрами пресета (параметр пресета важнее настройки):

|          Настройка           |  Параметр пресета  |                                                Описание                                                 |
|:----------------------------:|:------------------:|:-------------------------------------------------------------------------------------------------------:|
|     **si_code_sender**       |    `codeSender`    |                           Имя класса, реализующего `siCodeSender`                                       |
|   **si_code_sender_path**    |  `codeSenderPath`  | Путь к файлу класса, плейсхолдеры `{core_path}` и `{base_path}`. Например `{core_path}elements/classes/smscodesender.class.php` |

Если класс не найден или не реализует `siCodeSender`, пользователь получит «Отправка кода не настроена.», а подробности попадут в журнал.

### Отправка кода на почту {#email-sender}

С версий 2.11.0-pl (MODX 2) и 3.2.0-pl (MODX 3). В пакет входит готовый класс **siEmailCodeSender**: письмо с кодом уходит штатной почтой MODX (отправитель — настройка `emailsender`, имя отправителя — `site_name`). Для подключения укажите `si_code_sender` = `siEmailCodeSender` (или параметр пресета `codeSender`), `si_code_sender_path` оставьте пустым: путь к встроенному классу пакет знает сам.

Куда уходит письмо:

* пользователь ввёл email — на этот email;
* ввёл телефон или логин — на email найденного пользователя. Если пользователь не найден или email в профиле пуст, код не отправляется: пользователь получит «Не удалось отправить код. Попробуйте позже.», причина попадёт в журнал.

| Настройка | Параметр пресета | По умолчанию | Описание |
|---|---|---|---|
| **si_code_email_subject** | `codeEmailSubject` | пусто | Тема письма, плейсхолдер `{site_name}`. Пусто — «Код для входа на сайт …» с названием сайта |
| **si_code_email_tpl** | `codeEmailTpl` | `siCodeEmail` | Чанк письма |

В чанке доступны плейсхолдеры:

* `{$code}` — код;
* `{$ttl}` — время жизни кода в минутах (из `codeTtl`, округляется вверх);
* `{$recipient}` — получатель, как его ввёл пользователь;
* `{$site_name}` — название сайта.

::: details Чанк siCodeEmail

```fenom:line-numbers
<p>Ваш код для входа на сайт &laquo;{$site_name}&raquo;: <b>{$code}</b></p>
<p>Код действует {$ttl} мин.</p>
<p>Если вы не запрашивали код, просто проигнорируйте это письмо.</p>
```

:::

## Форма {#form}

Одна форма обслуживает и запрос кода, и вход: кнопка «Получить код» отправляет форму пресетом `code_send`, кнопка «Войти» — пресетом формы `code_auth`. Пример лежит в чанке **siExampleCodeAuthForm**.

::: details Чанк siExampleCodeAuthForm

```html:line-numbers
<form action="#" data-si-form="codeAuthForm" data-si-preset="code_auth" data-si-nosave>
  <input type="hidden" name="errorLogin">
  <p data-si-error="errorLogin"></p>
  <label>
    <input type="tel" name="phone" placeholder="Телефон">
    <p data-si-error="phone"></p>
  </label>
  <label>
    <input type="text" name="code" placeholder="Код" inputmode="numeric" autocomplete="one-time-code">
    <p data-si-error="code"></p>
  </label>
  <button type="button" data-si-preset="code_send" data-si-event="click">Получить код</button>
  <button type="submit">Войти</button>
</form>
```

:::

Для регистрации укажите форме `data-si-preset="code_register"`, кнопке запроса кода — `data-si-preset="code_send_register"` и добавьте поле `fullname`.

### Вход или регистрация одной формой {#auto}

С версии 2.12.0-pl (MODX 2). Пользователь вводит почту и код, а пакет сам решает: если почта есть у пользователя сайта — это вход, если нет — регистрация и сразу вход. Хуку `siCodeIdentification` передаётся `method` = `auto`, пресету запроса кода — пустой `codeMode`, чтобы код уходил любому получателю.

::: details Пример: вход или регистрация по почте

```php:line-numbers
// файл пресетов сайта, например core/elements/presets/custom.inc.php
'auth_code_send' => [
  'extends' => 'sendit.code_send',
  'codeField' => 'email',
  'codeMode' => '',
  'validate' => 'email:required:email',
],
'auth_code' => [
  'extends' => 'sendit.code_auth',
  'method' => 'auto',
  'codeField' => 'email',
  'autoLogin' => 1,
  'activation' => 0,
  'validate' => 'email:required,code:required:siCheckCode',
],
```

:::

* Найденный пользователь, который неактивен или заблокирован, получает ошибку входа, а не повторную регистрацию.
* Событие [siOnCodeLogin](#sioncodelogin) получает фактическую ветку: `login` или `register`.
* Параметры регистрации (`usergroups`, `activation` и т. д.) задаются в том же пресете. Пустой `usergroups` с 2.12.0-pl не добавляет пользователя ни в какую группу.

::: warning Пресет-родитель из другого файла
Пресеты пакета лежат в файле `sendit.inc.php`, поэтому в `extends` их указывают с префиксом файла: `'extends' => 'sendit.code_auth'`. Без префикса родитель ищется в файле из настройки `si_path_to_presets`, и если его там нет, пресет молча остаётся без родительских параметров.
:::

## Пресеты {#presets}

::: details Пресеты входа и регистрации по коду

```php:line-numbers
'code_send' => [
  'snippet' => 'siSendCode',
  'codeField' => 'phone',
  'codeMode' => 'login',
  'validate' => 'phone:required',
  'phone.vTextRequired' => 'Укажите телефон.',
],
'code_send_register' => [
  'extends' => 'code_send',
  'codeMode' => 'register',
],
'code_auth' => [
  'hooks' => 'siCodeIdentification',
  'method' => 'login',
  'codeField' => 'phone',
  'successMessage' => 'Вы успешно авторизованы.',
  'validate' => 'phone:required,code:required:siCheckCode',
  'phone.vTextRequired' => 'Укажите телефон.',
  'code.vTextRequired' => 'Введите код.',
  'redirectTo' => 'cabinet',
  'reloadPage' => 1,
  'redirectTimeout' => 1000,
  'clearFieldsOnSuccess' => 1,
],
'code_register' => [
  'hooks' => 'siCodeIdentification',
  'method' => 'register',
  'codeField' => 'phone',
  'successMessage' => 'Вы успешно зарегистрированы.',
  'activation' => 0,
  'autoLogin' => 1,
  'usergroups' => '',
  'validate' => 'fullname:required,phone:required,code:required:siCheckCode',
  'fullname.vTextRequired' => 'Укажите ваше имя.',
  'phone.vTextRequired' => 'Укажите телефон.',
  'code.vTextRequired' => 'Введите код.',
  'redirectTo' => 'cabinet',
  'reloadPage' => 1,
  'redirectTimeout' => 1000,
  'clearFieldsOnSuccess' => 1,
],
```

:::

* `codeField` — поле с получателем кода. По нему же ищется пользователь: поле `modUser` или `modUserProfile` (`phone`, `mobilephone`, `email` и т. п.). По умолчанию `phone`.
* `codeInputField` — поле с введённым кодом (для хука), по умолчанию `code`.
* `codeMode` — для `siSendCode`: `login` — отправлять код только существующему пользователю, `register` — только новому. Пусто — без проверки.
* `method` — для хука `siCodeIdentification`: `login`, `register` или `auto` (с 2.12.0-pl: вход, если получатель найден, иначе регистрация — см. [выше](#auto)).
* `errorFieldName` — скрытое поле для ошибки входа, по умолчанию `errorLogin`.
* `redirectTo` = `cabinet` — переход на страницу из настройки [si_cabinet_page_id](/components/sendit/cabinet#settings). Если она равна `0`, сработает `reloadPage` и страница перезагрузится.
* Остальные параметры регистрации (`activation`, `autoLogin`, `usergroups` и т. д.) — как в разделе [Регистрация](/components/sendit/identification#registraciya).

## Вход одной формой {#login}

С версий 2.11.0-pl (MODX 2) и 3.2.0-pl (MODX 3). Пользователь вводит в поле `login` email, телефон или логин, а в поле `password` — пароль или одноразовый код. Что именно введено, пакет определяет сам по настройке `si_auth_secret_mode`. Пользователь ищется по нескольким полям из настройки `si_auth_fields`, телефон сравнивается по цифрам, `7` и `8` в начале номера равнозначны.

Работают два пресета:

* `login` — вход, хук [siLogin](/components/sendit/snippets#silogin);
* `login_send` — запрос кода, сниппет [siSendCode](/components/sendit/snippets#sisendcode) с параметром `loginField`.

Кнопка «Войти» отправляет форму её пресетом `login`, кнопка «Получить код» — своим пресетом `login_send` из атрибута `data-si-preset` кнопки: пресет кнопки важнее пресета формы.

::: details Форма

```html:line-numbers
<form action="#" data-si-form="loginForm" data-si-preset="login" data-si-nosave>
  <input type="hidden" name="errorLogin">
  <p data-si-error="errorLogin"></p>
  <label>
    <input type="text" name="login" placeholder="Email, телефон или логин" autocomplete="username">
    <p data-si-error="login"></p>
  </label>
  <label>
    <input type="password" name="password" placeholder="Пароль или код" autocomplete="current-password">
    <p data-si-error="password"></p>
  </label>
  <button type="button" data-si-preset="login_send" data-si-event="click">Получить код</button>
  <button type="submit">Войти</button>
</form>
```

:::

Код приходит на тот же логин, который указан в поле `login`: для отправки на почту подключите [siEmailCodeSender](#email-sender), для SMS или мессенджера — свой класс отправки. Код ищется по введённому значению, поэтому для входа по коду логин в форме должен совпадать с тем, на который код запрашивали.

::: details Пресеты login и login_send

```php:line-numbers
'login_send' => [
  'snippet' => 'siSendCode',
  'loginField' => 'login',
  'codeMode' => 'login',
  'validate' => 'login:required',
  'login.vTextRequired' => 'Укажите email, телефон или логин.',
],
'login' => [
  'hooks' => 'siLogin',
  'loginField' => 'login',
  'secretField' => 'password',
  'successMessage' => 'Вы успешно авторизованы.',
  'validate' => 'login:required,password:required',
  'login.vTextRequired' => 'Укажите email, телефон или логин.',
  'password.vTextRequired' => 'Введите пароль или код.',
  'errorFieldName' => 'errorLogin',
  'redirectTo' => 'cabinet',
  'reloadPage' => 1,
  'redirectTimeout' => 1000,
  'clearFieldsOnSuccess' => 1,
],
```

:::

* `loginField` — поле с логином (email, телефон или username).
* `secretField` — поле с паролем или кодом.
* `errorFieldName` — скрытое поле для ошибки входа, текст выводится в блок `data-si-error="errorLogin"`.
* Лимиты кода (`codeLength`, `codeTtl`, `codeAttempts` и др.) — как в разделе [Лимиты](#limits), задавайте их одинаково в обоих пресетах. Перебор пароля ограничивает блокировка MODX (настройка `failed_login_attempts`).

### Настройки входа {#login-settings}

Параметр пресета важнее системной настройки.

| Настройка | Параметр пресета | По умолчанию | Описание |
|---|---|---|---|
| **si_auth_fields** | `authFields` | `email,phone,mobilephone,username` | Поля `modUser` / `modUserProfile` через запятую в порядке поиска. Для пресетов с параметром `loginField` (`login`, `login_send`) |
| **si_auth_field_match** | `authFieldMatch` | `typed` | `typed` — значение с `@` ищется только в `email`, похожее на телефон — только в полях с `phone` в имени, остальное — в прочих полях; `all` — во всех полях списка по порядку |
| **si_auth_multiple** | `authMultiple` | `deny` | Найдено несколько пользователей: `deny` — отказ с общим сообщением и запись в журнал уровня `warning` (видна при `si_log_level` = `warning`); `first` — первый по порядку полей, внутри поля — с меньшим id |
| **si_auth_secret_mode** | `secretMode` | `auto` | Что вводят в поле пароля: `auto` — код, если введены только цифры длины кода и код был запрошен, иначе пароль; `code` — только код; `password` — только пароль; `both` — сначала код (попытка расходуется), при неудаче пароль |
| **si_auth_hide_user** | `authHideUser` | Да | Не раскрывать, есть ли пользователь. Подробнее — [ниже](#hide-user) |
| **si_code_email_subject** | `codeEmailSubject` | пусто | Тема письма с кодом для [siEmailCodeSender](#email-sender) |
| **si_code_email_tpl** | `codeEmailTpl` | `siCodeEmail` | Чанк письма с кодом для [siEmailCodeSender](#email-sender) |

::: warning Режим auto и цифровые пароли
В режиме `auto` пароль из одних цифр длиной с код при запрошенном и ещё действующем коде проверяется как код и не подходит. Если на сайте разрешены такие пароли, выберите режим `both` (сначала код, потом пароль) или `password`.
:::

### Скрытие существования пользователя {#hide-user}

С версий 2.11.0-pl (MODX 2) и 3.2.0-pl (MODX 3) настройка `si_auth_hide_user` (параметр пресета `authHideUser`) по умолчанию включена: ответы не выдают, зарегистрирован ли введённый логин.

* Запрос кода на неизвестный логин отвечает «Код отправлен.», но код никуда не уходит. Пауза перед повтором и лимиты считаются так же, как для существующего пользователя.
* Ошибки входа выводятся одним текстом «Неверный логин, пароль или код.», в том числе для заблокированного и неактивированного аккаунта.

::: warning Изменение поведения в 2.11.0-pl (MODX 2) и 3.2.0-pl (MODX 3)
Значение по умолчанию меняет тексты ошибок пресетов `auth`, `code_send` и `code_auth`: вместо «Пользователь не найден, зарегистрируйтесь.», «Не найден username.» и сообщений MODX о блокировке выводится общий текст, а `code_send` на неизвестный номер отвечает успехом. Прежние сообщения возвращает `si_auth_hide_user` = Нет (или `'authHideUser' => 0` в пресете). Регистрация (`code_register`) по-прежнему сообщает, что пользователь уже есть.
:::

Пресеты `auth`, `code_send`, `code_auth` и `code_register` в остальном работают как прежде: пользователь ищется по одному полю (`usernameField` / `codeField`), при нескольких совпадениях берётся первый.

## Лимиты {#limits}

Лимиты задаются параметрами пресета. Задавайте одинаковые значения в пресетах отправки и проверки кода.

| Параметр | Что ограничивает | По умолчанию |
|---|---|---|
| `codeLength` | Длина кода, от 4 до 10 цифр | `4` |
| `codeTtl` | Время жизни кода, секунд | `300` |
| `codeResendDelay` | Пауза перед повторным запросом кода, секунд | `60` |
| `codeAttempts` | Неверных вводов, после которых код сгорает | `5` |
| `codeHourlyLimit` | Отправок кода одному получателю за час | `5` |

::: details Пример: код из 6 цифр, живёт 10 минут

```php:line-numbers
'code_send' => [
  'snippet' => 'siSendCode',
  'codeField' => 'phone',
  'codeMode' => 'login',
  'codeLength' => 6,
  'codeTtl' => 600,
  'codeResendDelay' => 90,
  'validate' => 'phone:required',
],
'code_auth' => [
  'hooks' => 'siCodeIdentification',
  'method' => 'login',
  'codeTtl' => 600,
  'codeAttempts' => 3,
  'validate' => 'phone:required,code:required:siCheckCode',
],
```

:::

## События {#events}

### siOnBeforeSendCode

Генерируется перед отправкой кода. Позволяет подменить код или запретить отправку.

Доступные параметры:

* **$recipient** — получатель, как его ввёл пользователь.
* **$code** — сгенерированный код.
* **$params** — параметры пресета.

Плагин возвращает через `$modx->event->returnedValues`:

* `code` — код, который будет отправлен и сохранён вместо сгенерированного;
* `error` — текст отказа, код не отправляется.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name) {
  case 'siOnBeforeSendCode':
    // постоянный код для тестового номера
    if (preg_replace('/\D+/', '', $recipient) === '79990000000') {
      $modx->event->returnedValues['code'] = '0000';
    }
    // запрет отправки на зарубежные номера
    if (strpos(preg_replace('/\D+/', '', $recipient), '7') !== 0) {
      $modx->event->returnedValues['error'] = 'Вход по коду доступен только для российских номеров.';
    }
    break;
}
```

:::

### siOnCodeLogin

Генерируется после успешного входа или регистрации по коду.

Доступные параметры:

* **$method** — `login` или `register`. При `method=auto` — та ветка, которая фактически сработала.
* **$user** — объект `modUser` авторизованного пользователя.
* **$recipient** — получатель, на который был отправлен код.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name) {
  case 'siOnCodeLogin':
    if ($method === 'register') {
      $profile = $user->getOne('Profile');
      $profile->set('mobilephone', $recipient);
      $profile->save();
    }
    break;
}
```

:::
