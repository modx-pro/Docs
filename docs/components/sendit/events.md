# События

## Системные события

### События SendIt

---

#### OnGetFormParams - генерируется на этапе формирования списка параметров, позволяет полностью переписать параметры отправки формы, должен возвращать массив

Доступные параметры:

* **$formName** - ключ формы из атрибута **data-si-form**.
* **$presetName** - ключ параметров пресета из атрибута **data-si-preset**.
* **$SendIt** - экземпляр класса-обработчика.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnGetFormParams':
    if ($presetName === 'test'){
      $SendIt->pluginParams['myparam'] = 123;
    }
    break;
}
```

:::

#### OnBeforeFileValidate - генерируется перед началом валидации группы файлов

Доступные параметры:

* **$formName** - ключ формы из атрибута **data-si-form**.
* **$presetName** - ключ параметров пресета из атрибута **data-si-preset**.
* **$SendIt** - экземпляр класса-обработчика.
* **$filesData** - массив информации о файлах.
* **$totalCount** - количество уже загруженных пользователем файлов.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnBeforeFileValidate':
    $SendIt->params['maxCount'] = 5;
    break;
}
```

:::

#### siOnSanitizeFileName - генерируется после штатной нормализации имени файла {#sionsanitizefilename}

Событие позволяет проекту изменить итоговое имя до начала загрузки чанков. Доступные
параметры:

* **$name** - исходное имя из браузера.
* **$sanitized** - имя после штатной нормализации SendIt.
* **$extension** - нормализованное расширение.
* **$directory** - каталог загрузки текущей сессии.
* **$context** - контекст операции, для загрузки имеет значение `upload`.
* **$formName** - имя формы.
* **$presetName** - имя пресета.
* **$SendIt** - экземпляр класса-обработчика.

Новое имя возвращается через `$modx->event->returnedValues['name']`. Можно вернуть
относительный подкаталог, но нельзя выйти за каталог сессии. Результат плагина всегда
повторно фильтруется: управляющие символы и traversal удаляются, исполняемые расширения
обезвреживаются, длина ограничивается.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name) {
  case 'siOnSanitizeFileName':
    $modx->event->returnedValues['name'] = 'contracts/' . $sanitized;
    break;
}
```

:::

#### OnBeforeFileRemove - генерируется перед удалением загруженного файла

Доступные параметры:

* **$path** - путь к удаляемому файлу.
* **$SendIt** - экземпляр класса-обработчика.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnBeforeFileRemove':
    $modx->log(\modX::LOG_LEVEL_INFO, 'Удаляется файл: ' . $path);
    break;
}
```

:::

#### OnCheckPossibilityWork - генерируется после проведения штатной проверки, перед проверкой результатов, позволяет изменить результаты проверки

Доступные параметры:

* **$formName** - имя формы или пресета.
* **$result** - результат проверки.

::: details Пример плагина

```php:line-numbers
// добавляем ограничение на частоту отправок с одного IP
switch($modx->event->name){
  case 'OnCheckPossibilityWork':
    $sessionManager = new \SendIt\Session\SessionManager($modx);
    if (!$session = $modx->getObject('siSession', [
      'session_id' => $_SERVER['REMOTE_ADDR'],
      'class_name' => $formName
    ])) {
      // v2 (deprecated): SendIt::setSession($modx, ['send' => 1], $_SERVER['REMOTE_ADDR'], $formName);
      $sessionManager->set(['send' => 1], $_SERVER['REMOTE_ADDR'], $formName);
      $modx->event->returnedValues['result']['success'] = 1;
    } else{
      $createdon = strtotime($session->get('createdon')) + 360;
      if ($createdon > time()) {
        $modx->event->returnedValues['result'] = [
          'success' => 0,
          'message' => 'Вы пока не можете отправить эту форму.',
          'data' => []
        ];
      } else{
        $modx->event->returnedValues['result']['success'] = 1;
        // v2 (deprecated): SendIt::setSession($modx, ['send' => 1], $_SERVER['REMOTE_ADDR'], $formName);
        $sessionManager->set(['send' => 1], $_SERVER['REMOTE_ADDR'], $formName);
      }
    }
    break;
}
```

:::

#### OnBeforePageRender - генерируется перед тем как будет проверен хеш и вызван сниппет-рендер

Доступные параметры:

* **$formName** - ключ формы из атрибута **data-si-form**.
* **$presetName** - ключ параметров пресета из атрибута **data-si-preset**.
* **$SendIt** - экземпляр класса-обработчика.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnBeforePageRender':
    if ($_REQUEST['query']){
      $SendIt->params['where']['pagetitle:LIKE'] = '%' . $_REQUEST['query'] . '%';
      $SendIt->params['query'] = $_REQUEST['query'];
    }
    break;
}
```

:::

#### OnBeforeReturnResponse - генерируется перед отдачей ответа на фронт, вне зависимости от того какой сниппет вы используете

Доступные параметры:

* **$formName** - ключ формы из атрибута **data-si-form**.
* **$presetName** - ключ параметров пресета из атрибута **data-si-preset**.
* **$SendIt** - экземпляр класса-обработчика.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnBeforeReturnResponse':
    if ($_POST['email'] && in_array($presetName, ['auth', 'register'])){
      // MODX 2: $modx->getObject('modUser', ['username' => $_POST['email']])
      $user = $modx->getObject(\MODX\Revolution\modUser::class, ['username' => $_POST['email']]);
      if ($user && !$user->isMember('Designers')) {
        $SendIt->params['redirectUrl'] = $modx->makeUrl(54750, '', '', 'full');
      }
    }
    break;
}
```

:::

#### senditOnGetWebConfig - генерируется при формировании конфигурации для фронта

Доступные параметры:

* **$webConfig** - массив параметров конфигурации, включая `protectionMap` — карту антиспам-защиты по пресетам (с версии 3.1.0).
* **$object** - экземпляр класса SendIt.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'senditOnGetWebConfig':
    $object->webConfig['myparam'] = 'test';
    break;
}
```

:::

::: tip
С версии 3.1.0 `webConfig` содержит ключ `protectionMap` — массив с информацией о включённых механизмах защиты для каждого пресета.
Вы можете изменить карту защиты в этом событии, например отключить PoW для определённых пресетов:

```php:line-numbers
switch ($modx->event->name){
  case 'senditOnGetWebConfig':
    // Отключить PoW для пресета 'feedback'
    if (isset($object->webConfig['protectionMap']['feedback'])) {
        $object->webConfig['protectionMap']['feedback']['pow'] = false;
    }
    break;
}
```

:::

#### senditOnSetValue - генерируется перед присвоением нового значения ключу в $_POST

Доступные параметры:

* **$key** - имя поля.
* **$value** - оригинальное значение.
* **$SendIt** - экземпляр класса SendIt.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'senditOnSetValue':
    // устанавливаем оригинальное значение без каких-либо проверок
    $SendIt->newValue = $value;
    break;
}
```

:::

### События Identification

---

#### siOnUserUpdate - генерируется после обновления данных пользователя с фронта

Доступные параметры:

* **$user** - объект modUser.
* **$profile** - объект modUserProfile.
* **$data** - массив значений переданных с фронта.

С версии 2.13.0-pl (MODX 3 — 3.2.2-pl) **$data** содержит только поля, которые записаны в профиль (см. `updateFields`), а не всю форму.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'siOnUserUpdate':

    break;
}
```

:::

#### OnWebLogin - генерируется при авторизации пользователя с фронта

Доступные параметры:

* **$user** - объект modUser.
* **$attributes** - параметр **rememberme**.
* **$lifetime** - время хранения сессии.
* **$loginContext** - контекст в который авторизуется пользователь.
* **$addContexts** - список дополнительных контекстов для авторизации.
* **$session_id** - ID сессии.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnWebLogin':

    break;
}
```

:::

#### OnUserActivate - генерируется при активации пользователя с фронта

Доступные параметры:

* **$user** - объект modUser.
* **$profile** - объект modUserProfile.
* **$data** - массив значений переданных с фронта.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'OnUserActivate':

    break;
}
```

:::

### События кабинета покупателя

С версии 2.9.0, только MODX 2. Подробное описание данных и примеры — в разделе [Кабинет покупателя](/components/sendit/cabinet#events).

---

#### siOnBeforeUserCabinetAction - генерируется перед выполнением действия кабинета покупателя

Доступные параметры:

* **$method** - действие: *toCart*, *repeat*, *pay*, *cancel*, *requestReturn*, *saveAddress*, *removeAddress*, *applyAddress*.
* **$data** - данные действия.
* **$object** - объект `msOrder` или `siUserAddress`.
* **$Cabinet** - экземпляр класса действия.
* **$SendIt** - экземпляр класса-обработчика.

Через `$modx->event->returnedValues['data']` можно поправить данные действия, через `$modx->event->returnedValues['error']` — запретить его.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'siOnBeforeUserCabinetAction':
    if ($method === 'cancel' && $object->get('cost') > 50000) {
      $modx->event->returnedValues['error'] = 'Для отмены свяжитесь с менеджером.';
    }
    break;
}
```

:::

#### siOnUserCabinetAction - генерируется после выполнения действия кабинета покупателя

Доступные параметры те же, что у **siOnBeforeUserCabinetAction**, плюс действие *setDefaultAddress*. На этом событии проект обрабатывает заявку на возврат (*requestReturn*).

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'siOnUserCabinetAction':
    if ($method === 'requestReturn') {
      // $data['items'], $data['reason'], $data['comment']
    }
    break;
}
```

:::

### События входа по коду

С версий 2.10.0 (MODX 2) и 3.2.0-pl (MODX 3). Подробнее — в разделе [Вход по коду](/components/sendit/codeauth#events).

---

#### siOnBeforeSendCode - генерируется перед отправкой одноразового кода

Доступные параметры:

* **$recipient** - получатель, как его ввёл пользователь.
* **$code** - сгенерированный код.
* **$params** - параметры пресета.

Через `$modx->event->returnedValues['code']` можно подменить код, через `$modx->event->returnedValues['error']` — запретить отправку.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'siOnBeforeSendCode':
    if (preg_replace('/\D+/', '', $recipient) === '79990000000') {
      $modx->event->returnedValues['code'] = '0000';
    }
    break;
}
```

:::

#### siOnCodeLogin - генерируется после входа или регистрации по коду

Доступные параметры:

* **$method** - *login* или *register*.
* **$user** - объект modUser.
* **$recipient** - получатель, на который был отправлен код.

::: details Пример плагина

```php:line-numbers
switch ($modx->event->name){
  case 'siOnCodeLogin':

    break;
}
```

:::

## События JavaScript

### События SendIt

---

#### si:init - инициализация компонента

Событие возникает после загрузки всех модулей, указанных в JS конфигурации. Не имеет параметров. Не может быть отменено. Чтобы без проблем использовать все модули,
подписывайте на это событие,
так как после его срабатывания объект **SendIt** и его дочерние элементы точно доступны.
::: details Пример использования

```js:line-numbers
document.addEventListener('si:init', (e) => {
  console.log(SendIt);
});
```

:::

### События Отправки (Sending)

---

#### si:send:before - перед отправкой

Событие возникает перед отправкой данных на сервер. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **action** - название действия, служит для удобства дифференцирования логики, т.е. если вам нужно чтобы какая-то функция срабатывала только при отправке формы,
  но не при загрузке файла; менять этот параметр не нужно; возможные значения:
  * *send* - отправка данных;
  * *validate_files* - валидация файлов;
  * *removeFile* - удаление файла;
* **fetchOptions** - параметры запроса (url, method, body), можно изменить, удалить (с осторожностью), добавить свои данные.
* **headers** - заголовки запроса, можно изменить, удалить (с осторожностью), добавить свои данные.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:before', (e) => {
  const {action, target, fetchOptions, headers, Sending} = e.detail;

  // не будем отправлять код подтверждения пока длина номера телефона меньше 11 символов
  if (target.name === 'phone' && target.value.length < 11){
    e.preventDefault();
  }
})
```

:::

#### si:send:after - после получения ответа

Событие возникает сразу после получения ответа от сервера и его преобразование в JSON. Может быть отменено, что прервёт дальнейшее выполнение скрипта, т.е. выполнение методов
**success()** и **error()**.

::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **action** - название действия, служит для удобства дифференцирования логики, т.е. если вам нужно чтобы какая-то функция срабатывала только при отправке формы,
  но не при загрузке файла; менять этот параметр не нужно; возможные значения:
  * *send* - отправка данных;
  * *validate_files* - валидация файлов;
  * *removeFile* - удаление файла;
* **result** - ответ сервера в формате JSON.
* **headers** - заголовки запроса, можно изменить, удалить (с осторожностью), добавить свои данные.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:after', (e) => {
    const {action, target, result, headers, Sending} = e.detail;

    // покажем информационное сообщение
    SendIt.Notify.info('Получен ответ сервера. Ура!');
})
```

:::

#### si:send:success - обработка успешного ответа

Событие возникает при получении успешного ответа от сервера и ДО срабатывания обработчика **success()**. Может быть отменено, что прервёт дальнейшее выполнение скрипта.
::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **action** - название действия, служит для удобства дифференцирования логики, т.е. если вам нужно чтобы какая-то функция срабатывала только при отправке формы,
  но не при загрузке файла; менять этот параметр не нужно; возможные значения:
  * *send* - отправка данных;
  * *validate_files* - валидация файлов;
  * *removeFile* - удаление файла;
* **result** - ответ сервера в формате JSON.
* **headers** - заголовки запроса, можно изменить, удалить (с осторожностью), добавить свои данные.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:success', (e) => {
    const {action, target, result, headers, Sending} = e.detail;

    // установим свой обработчик успешной отправки
    Sending.success = (result, target) => {
        SendIt.Notify.success('Данные отправлены. Спасибо!');
    }
})
```

:::

#### si:send:error - обработка ошибок

Событие возникает при получении ответа от сервера с ошибками и ДО срабатывания обработчика **error()**. Может быть отменено, что прервёт дальнейшее выполнение скрипта.
::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **action** - название действия, служит для удобства дифференцирования логики, т.е. если вам нужно чтобы какая-то функция срабатывала только при отправке формы,
  но не при загрузке файла; менять этот параметр не нужно; возможные значения:
  * *send* - отправка данных;
  * *validate_files* - валидация файлов;
  * *removeFile* - удаление файла;
* **result** - ответ сервера в формате JSON.
* **headers** - заголовки запроса, можно изменить, удалить (с осторожностью), добавить свои данные.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:error', (e) => {
    const {action, target, result, headers, Sending} = e.detail;

    // установим свой обработчик ошибок
    Sending.error = (result, target) => {
        SendIt.Notify.error('Данные не отправлены. Исправьте ошибки!');
    }
})
```

:::

#### si:send:finish - завершение отправки

Событие возникает при получении ответа от сервера и ПОСЛЕ срабатывания обработчиков  **success()** и **error()**. Не может быть отменено.

С версий 2.10.4-pl (MODX 2) и 3.1.10-pl (MODX 3) событие приходит ровно один раз на каждое **si:send:before**, чем бы ни закончилась отправка. Поэтому блокировку формы и спиннер, поставленные на **si:send:before**, снимайте на **si:send:finish**. Если запрос не дошёл до обработки ответа, в **aborted** указана причина, а **result** имеет вид `{success: false, message: '', data: {aborted: '<причина>'}}`. Событие **si:send:after** в этом случае не возникает. Если подписчик отменил **si:send:after**, **si:send:success** или **si:send:error**, обработка ответа по умолчанию не выполняется, но **si:send:finish** приходит.
::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **action** - название действия, служит для удобства дифференцирования логики, т.е. если вам нужно чтобы какая-то функция срабатывала только при отправке формы,
  но не при загрузке файла; менять этот параметр не нужно; возможные значения:
  * *send* - отправка данных;
  * *validate_files* - валидация файлов;
  * *removeFile* - удаление файла;
* **result** - ответ сервера в формате JSON.
* **aborted** - причина, по которой запрос не дошёл до обработки ответа; пустая строка, если ответ получен:
  * `cancelled` - подписчик отменил **si:send:before**;
  * `antibot` - антибот счёл отправку действиями бота (`isBot=1`), запрос не отправлялся;
  * `network` - запрос не выполнен или ответ не JSON;
  * `retry` - сервер отказал по токену, токен обновлён, и отправка повторяется своим циклом **si:send:before** … **si:send:finish**.
* **headers** - заголовки запроса, можно изменить, удалить (с осторожностью), добавить свои данные.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:finish', (e) => {
    const {action, target, result, headers, Sending} = e.detail;

    // выведем все параметры пресета
    console.log(result.data);
})
```

:::

#### si:send:reset - сброс формы

Событие возникает в конце работы метода **success()**, если в пресете указан параметр **clearFieldsOnSuccess**, или при нажатии кнопки **type="reset"**. Может быть отменено,
что прервёт
дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **target** - может быть формой, полем, кнопкой или всем документом.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:reset', (e) => {
    const {target, Sending} = e.detail;

    // отменим сброс формы
    e.preventDefault();
})
```

:::

#### si:send:reset:after - после сброса формы

Событие возникает ПОСЛЕ сброса формы (вызова `target.reset()` или очистки значения поля). Может быть отменено.

::: details Передаваемые параметры

* **target** - может быть формой или полем.
* **Sending** - объект класса *Sending* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:send:reset:after', (e) => {
    const {target, Sending} = e.detail;

    // выполним дополнительные действия после сброса
    target.querySelector('[name="phone"]')?.focus();
})
```

:::

### События Квиза (Quiz)

---

#### si:quiz:init - инициализация опросника

Событие возникает при инициализации каждой формы опросника, ДО сброса формы и настройки прогресс-бара. Не может быть отменено.

::: details Передаваемые параметры

* **items** - массив элементов-шагов.
* **root** - элемент формы.
* **currentIndex** - индекс текущего шага (из cookie или 1 по умолчанию).
* **Quiz** - объект класса *Quiz* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:quiz:init', (e) => {
    const {items, root, currentIndex, Quiz} = e.detail;

    // добавим кастомную нумерацию шагов
    items.forEach((item, i) => {
        item.dataset.stepNumber = i + 1;
    });
})
```

:::

#### si:quiz:change - изменение шага в опроснике

Событие возникает ДО смены шага. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **isTrusted** - передаёт признак автоматического или ручного переключения.
* **btnReset** - элемент кнопки сброса формы.
* **btnSend** - элемент кнопки отправки формы.
* **btnNext** - элемент кнопки переключения *Вперёд*.
* **btnPrev** - элемент кнопки переключения *Назад*.
* **root** - элемент формы.
* **nextIndex** - идентификатор шага, который должен стать видимым (значение атрибута **data-qf-item**).
* **items** - массив элементов-шагов.
* **current** - текущий видимый элемент-шаг.
* **currentQuestion** - элемент отображения текущий порядковый номер шага.
* **totalQuestions** - элемент отображения общее количество шагов.
* **prevIndex** - идентификатор текущего видимого элемента-шага, который станет предыдущим после переключения (значение атрибута **data-qf-item**).
* **nextItem** - элемент-шаг, который станет видимым после переключения (значение атрибута **data-qf-item**).
* **dir** - направление переключения (*prev* - назад, *next* - вперёд).
* **Quiz** - объект класса *Quiz* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:quiz:change', (e) => {
    const {root, nextIndex, items, current, currentQuestion, totalQuestions, prevIndex, nextItem, dir, Quiz} = e.detail;

    // проверим соответствует ли телефон паттерну
    const phoneField = current.querySelector('[name="phone"]');
    if(phoneField && phoneField.value){
        const pattern = new RegExp(/^\+7\(\d{3}\)\d{3}\-\d{2}\-\d{2}$/g);
        if(!pattern.test(phoneField.value)){
            SendIt.Notify.error('Введите телефон в формате +7(999)999-99-99');
            e.preventDefault();
        }
    }
})
```

:::

#### si:quiz:progress - изменение процента в опроснике

Событие возникает ПОСЛЕ установки процентов прогресса. Не может быть отменено.

::: details Передаваемые параметры

* **items** - массив элементов-шагов.
* **progressValue** -  DOM-элемент прогресс-бара.
* **progress** - DOM-элемент обёртка прогресс-бара.
* **itemsComplete** - массив элементов-шагов завершённых.
* **total** - общее число шагов.
* **root** - элемент формы.
* **complete** - количество завершённых вопросов.
* **percent** - процент завершённых вопросов.
* **Quiz** - объект класса *Quiz* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:quiz:progress', (e) => {
    const {root, progressValue, items, progress, itemsComplete, total, percent, Quiz} = e.detail;
})
```

:::

#### si:quiz:reset - сброс опросника на начало

Событие возникает при сбросе опросника. Событие не может прервать сброс.

::: details Передаваемые параметры

* **items** - массив элементов-шагов.
* **btns** - список элементов кнопок.
* **progress** - элемент индикатора прогресса.
* **currentQuestion** - элемент текущего вопроса.
* **totalQuestions** - элемент с общим количеством вопросов.
* **root** - корневой элемент.
* **finishItem** - элемент последнего этапа.
* **pages** - элемент-обертка для отображения количества шагов.
* **Quiz** - объект класса *Quiz* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:quiz:reset', (e) => {
    const {items, btns, progress, currentQuestion, totalQuestions, root, finishItem, pages, Quiz} = e.detail;

    // сбрасываем дополнительную индикацию прогресса
    const steps = root.querySelectorAll('[data-qf-step]');
    steps.length && steps.forEach(el => {
        el.classList.remove('complete');
        el.classList[el.dataset.qfStep !== '1' ? 'remove' : 'add']('active');
    })
})
```

:::

### События Уведомлений (Notify)

---

#### si:notify:before - перед показом уведомления

Событие возникает ПОСЛЕ формирования параметров уведомления, но ДО его отображения. Не может быть отменено.

::: details Передаваемые параметры

* **options** - объект параметров уведомления (`type`, `title`, `upd` и настройки из `handlerOptions`).
* **Notify** - объект класса *Notify* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('si:notify:before', (e) => {
    const {options, Notify} = e.detail;

    // изменим позицию для ошибок
    if (options.type === 'error') {
        options.position = 'bottomCenter';
    }
})
```

:::

### События Загрузки файлов (Fileuploader)

---

#### fu:uploading:start - перед началом загрузки файлов

Событие возникает перед началом загрузки файлов.

::: details Передаваемые параметры

* **form** - элемент формы.
* **field** - элемент поля загрузки.
* **root** - элемент-обёртка для поля загрузки файлов.
* **files** - список файлов для загрузки файлов (объект типа FileList).
* **FileUploader** - объект класса *FileUploader* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('fu:uploading:start', (e) => {
    const {root, form, field, files, FileUploader} = e.detail;

    // можно провести дополнительную проверку файлом перед загрузкой и превать загрузку в случае чего.
})
```

:::

#### fu:uploading:end - после окончания загрузки файлов

Событие возникает после окончания загрузки всех файлов.

::: details Передаваемые параметры

* **form** - элемент формы.
* **field** - элемент поля загрузки.
* **root** - элемент-обёртка для поля загрузки файлов.
* **files** - список файлов для загрузки файлов (объект типа FileList).
* **FileUploader** - объект класса *FileUploader* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('fu:uploading:end', (e) => {
    const {root, form, field, files, FileUploader} = e.detail;

    // можно произвести какие-то манипуляции с документом.
})
```

:::

#### fu:uploading:remove - после удаления превью файла

Событие возникает после удаления превью файла.

::: details Передаваемые параметры

* **path** - путь к удаленному файлу.
* **root** - элемент-обёртка для поля загрузки файлов.
* **preview** - элемент превью.
* **FileUploader** - объект класса *FileUploader* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('fu:preview:remove', (e) => {
    const {root, path, preview, FileUploader} = e.detail;

    // можно произвести какие-то манипуляции с документом.
})
```

:::

### События Сохранения данных (Saveformdata)

---

#### sf:save - перед сохранением данных

Событие возникает ДО сохранения значения поля в localStorage. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **root** - элемент формы.
* **field** - поле, значение которого сохраняем.
* **savedData** - массив сохраняемых данных.
* **SaveFormData** - объект класса *SaveFormData* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('sf:save', (e) => {
    const {root, field, savedData, SaveFormData} = e.detail;

    // отформатируем телефон
    if(field.name === 'phone' && field.value){
        const formatted = field.value.replace(/^\d(\d{3})(\d{3})(\d{2})(\d{2})$/, '8 ($1)$2-$3-$4');
        savedData.phone = field.value = formatted;
    }
})
```

:::

#### sf:set:before - перед установкой сохранённых данных

Событие возникает ПЕРЕД установкой сохранённых данных в соответствующие поля. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **root** - элемент формы.
* **formFields** - коллекция элементов-полей.
* **savedData** - массив сохраняемых данных.
* **SaveFormData** - объект класса *SaveFormData* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('sf:set:before', (e) => {
    const {root, formFields, savedData, SaveFormData} = e.detail;

    // запретим автозаполнение поля с выбором возраста
    for(let k in savedData){
        if(k === 'age'){
            savedData[k] = ''
        }
    }
})
```

:::

#### sf:change - после установки сохранённых данных в конкретное поле

Событие возникает ПОСЛЕ установки сохранённых данных в соответствующее поле. Не может быть отменено.

::: details Передаваемые параметры

* **SaveFormData** - объект класса *SaveFormData* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('sf:change', (e) => {
    const SaveFormData = e.detail.SaveFormData;
    const field = e.target;

    // можно изменить установленное значение, оно не будет сохранено в localStorage
})
```

:::

#### sf:set:after - после установки всех сохранённых данных

Событие возникает ПОСЛЕ установки сохранённых данных в соответствующие поля. Не может быть отменено.

::: details Передаваемые параметры

* **root** - элемент формы.
* **formFields** - коллекция элементов-полей.
* **savedData** - массив сохраняемых данных.
* **SaveFormData** - объект класса *SaveFormData* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('sf:set:after', (e) => {
    const {root, formFields, savedData, SaveFormData} = e.detail;

    // можно производить манипуляции с DOM
})
```

:::

#### sf:remove - перед очисткой сохранённых данных

Событие возникает ПЕРЕД очисткой данных для конкретной формы. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **root** - элемент-обёртка для поля загрузки файлов.
* **formName** - ключ формы (значение атрибута **data-si-form**).
* **SaveFormData** - объект класса *SaveFormData* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('sf:remove', (e) => {
    const {root, formName, SaveFormData} = e.detail;

    // отменим удаление сохраненных данных
    e.preventDefault();
})
```

:::

### События Пагинации (Pagination)

---

#### pn:handle:before - перед обработкой ответа сервера

Событие возникает ПЕРЕД выводом результатов пагинации. Может быть отменено, что прервёт дальнейшее выполнение скрипта.

::: details Передаваемые параметры

* **result** - объект ответа сервера.
* **PaginationHandler** - объект класса *PaginationHandler* для быстрого доступа к методам и свойства этого класса.
  :::

::: details Пример использования

```js:line-numbers
document.addEventListener('pn:handle:before', (e) => {
    const {result, PaginationHandler} = e.detail;

    // отменим удаление сохраненных данных
    e.preventDefault();
})
```

:::

#### pn:handle:after - после обработки ответа сервера

Событие возникает ПОСЛЕ вывода результатов пагинации. Не может быть отменено.

::: details Передаваемые параметры

* **result** - объект ответа сервера.
* **PaginationHandler** - объект класса *PaginationHandler* для быстрого доступа к методам и свойства этого класса.
:::

::: details Пример использования

```js:line-numbers
document.addEventListener('pn:handle:after', (e) => {
    const {result, PaginationHandler} = e.detail;
})
```

:::
