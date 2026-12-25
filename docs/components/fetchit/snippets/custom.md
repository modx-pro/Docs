---
title: Обработка своим сниппетом
description: Кастомный сниппет вместо FormIt, JSON-ответ success/message/data и FetchIt::service()
---

# Обработка своим сниппетом

Вместо FormIt можно указать свой сниппет в параметре `snippet`. Он получает поля формы и должен вернуть JSON с ключами:

| Ключ | Тип | Описание |
| --- | --- | --- |
| `success` | `bool` | Успех или ошибка |
| `message` | `string` | Текст для уведомления и блоков `[data-success]` / `[data-validation-error]` |
| `data` | `object` | При ошибке: имя поля → текст ошибки (для `[data-error]` и классов invalid). При успехе любые данные для своего кода |

Собрать такой ответ помогают методы `error()` и `success()` сервиса. Сам сервис возьмите через `FetchIt::service()` — он работает и на MODX 2, и на MODX 3:

```php
<?php
/** @var modX $modx */
/** @var array $fields */
$FetchIt = FetchIt::service($modx);

if (empty($fields)) {
    // Вывод формы, а не отправка: сниппет вызывается и при каждом выводе.
    return '';
}

$name = trim((string) ($fields['name'] ?? ''));
if ($name === '') {
    return $FetchIt->error('Ошибки в форме', [
        'name' => 'Вы не заполнили имя',
    ]);
}

// ... сохранить, отправить письмо
return $FetchIt->success('Форма прошла проверку');
```

::: warning
Проверка `empty($fields)` обязательна: сниппет вызывается и при каждом выводе формы, с пустым `$fields`. Без неё он, например, отправит пустое письмо на каждый просмотр страницы.
:::

Можно вернуть и массив вручную с теми же ключами. Не заканчивайте сниппет вызовом `die(json_encode(…))`: посетитель ответ увидит, но с [повторами отправки](/components/fetchit/snippets/fetchit#taymaut-i-povtory) сервер не сможет его сохранить, а событие [`OnFetchItAfterProcess`](/components/fetchit/protection#posle-obrabotki) не сработает.

После успеха посетителя можно перевести на другую страницу параметром `redirectTo` или вызовом `$modx->sendRedirect()` в сниппете: [Переход после отправки](/components/fetchit/snippets/fetchit#perehod-posle-otpravki).

## Вызов

::: code-group

```modx
[[!FetchIt?
  &snippet=`MySnippet`
  &form=`tpl.FetchIt.example`
]]
```

```fenom
{'!FetchIt' | snippet : [
  'snippet' => 'MySnippet',
  'form' => 'tpl.FetchIt.example',
]}
```

:::

## Что приходит в сниппет

В `$scriptProperties` попадают сохранённые параметры вызова FetchIt и ключ `fields` — ассоциативный массив отправленных полей. В нём данные из `$_POST` и файлы в том виде, в каком они лежат в `$_FILES`. До версии 4.1.0 при обычной отправке без JavaScript файлов в `fields` не было.

Если в форме несколько кнопок отправки, с версии 4.1.0 в `fields` есть имя и значение нажатой, как и без JavaScript.

Служебные поля [защиты](/components/fetchit/protection) из `fields` убраны. GET-параметров и cookies в `fields` нет: до FetchIt 4 сниппет получал `$_REQUEST`.

Не кладите в параметры вызова объекты PHP: перед записью в сессию или кеш они отбрасываются.

Клиент передаёт `pageId`, ID страницы с формой, и сниппет выполняется в её контексте.

## Отправка без JavaScript

Ответ сниппета при обычной отправке не выводится: сообщение на странице покажется, только если сниппет сам поставит плейсхолдеры.

## Прежние способы получить сервис

Работают и они — возвращают тот же объект:

```php
// способ FetchIt 1.x — работает и на MODX 2, и на MODX 3
$FetchIt = $modx->getService('fetchit', 'FetchIt', MODX_CORE_PATH . 'components/fetchit/model/');

// способ FetchIt 3.x — только на MODX 3
$FetchIt = $modx->services->get('FetchIt');
```

Подробнее: [Переход на FetchIt 4](/components/fetchit/upgrade).
