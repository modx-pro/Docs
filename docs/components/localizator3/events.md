---
title: События
description: События Localizator3 при сохранении локализаций, поиске языка и построении вкладок
---

# События

## Локализации ресурса

| Событие | Когда | Параметры |
| --- | --- | --- |
| `OnBeforeSaveLocalization` | Перед созданием и обновлением | `mode`, `id`, `data`, `localizatorContent` (объект), `object` |
| `OnSaveLocalization` | После создания и обновления | `mode` (`new` / `upd`), `id`, `localizatorContent` (объект), `object`.<br>Ключей `data` и `objectType` нет. |
| `OnBeforeRemoveLocalization` | Перед удалением | `id`, `localizatorContent`, `object` |
| `OnRemoveLocalization` | После удаления | `id`, `localizatorContent`, `object` |
| `OnLocalizatorContentDuplicate` | После дублирования локализации | `mode` (`duplicate`), `id`, `resource_id`, `source_key`, `key`.<br>Не зарегистрировано в `_build/elements/events.php`. |

## Языки

| Событие | Когда | Параметры |
| --- | --- | --- |
| `OnBeforeSaveLocalizatorLanguage` | Перед созданием и обновлением | `mode`, `id`, `data`, `localizatorLanguage` (объект), `object` |
| `OnSaveLocalizatorLanguage` | После создания и обновления | `mode` (`new` / `upd`), `id`, `localizatorLanguage` (объект), `object`.<br>Ключей `data` и `objectType` нет. |

## Определение языка и ресурса

| Событие | Когда | Параметры |
| --- | --- | --- |
| `OnBeforeFindLocalization` | Перед поиском языка по хосту и URL | `language`, `http_host`, `request`.<br>Непустая строка из плагина обрывает поиск.<br>`return false` поиск не останавливает.<br>Сообщение на страницу не выводится. |
| `OnFindLocalization` | После попытки поиска, в том числе без языка | `language`, `http_host`, `request`.<br>Не вызывается при обрыве `OnBeforeFindLocalization` и при редиректе 302 автоопределения. |
| `OnToggleLocalizatorLanguage` | После установки текущего языка | `language`, `language_key`, `http_host`, `request`.<br>С полной страницы и через коннектор (Referer) вызывается при каждом найденном языке.<br>Пропуск при тех же ключе и `cultureKey` — только у повторной установки через параметр `language` или cookie. |
| `OnFindLocalizatorResource` | При поиске ресурса | `resource` (старт `false`), `request`.<br>Если плагин заполнил `resource`, штатный `findResource()` не вызывается. |
| `OnHasLocalizatorError404` | Перед 404 при отсутствии локализации | `resource`, `language_key`.<br>Только при включённой `localizator3_404_if_no_localization`, непустом ключе языка и когда поля берутся не из ресурса базового языка. |

::: warning
Верните `false` из обработчика `OnHasLocalizatorError404`, чтобы не отдавать страницу ошибки. Ядро при этом может записать в журнал, что плагин failed.
:::

```mermaid
flowchart TD
  A[OnBeforeFindLocalization] --> B[findLocalization]
  B --> C[applyLanguage]
  C --> D[OnToggleLocalizatorLanguage]
  B --> E[OnFindLocalization]
  F[findResource] --> G[OnFindLocalizatorResource]
```

## Интеграции

| Событие | Когда | Поведение |
| --- | --- | --- |
| `OnSaveLocalization` | После сохранения локализации | Если установлен mSearch (`\MSearch\MSearch`) и ресурс опубликован, не удалён и доступен для поиска, плагин переиндексирует ресурс через `$msearch->index()`. Ошибки индексации пишутся в журнал и не прерывают сохранение. |
| `OnMFilterInit` | Создание mFilter | Регистрирует тип фильтра `localizator` и числовой тип с `"localizator": true`, подменяет сборщик URL и загрузчик ярлыков. Загружает топик лексикона из `localizator3_mfilter_lexicon`. Без установленного mFilter обработчик завершается. |
| `mseOnBeforeIndex` | Перед индексацией в mSearch | Добавляет локализованные поля в индекс. |
| `mseOnGetWorkFields` | Сбор полей для индексации | Добавляет локализованные поля в список полей `mse_index_fields`. |

## Форма локализации

| Событие | Когда | Параметры |
| --- | --- | --- |
| `OnBuildLocalizationTabs` | Построение вкладок формы | Зависит от вызывающего процессора |

### Активный путь: `mgr/content/getformconfig`

- `localizatorContent` — всегда `null`.
- `tabs` — по ссылке.
- `resource`, `user`.
- `customization` — по ссылке, ключи `user_id`, `resource_id`, `context_key`, `class_key`.

Через `tabs` и `customization` можно добавить поля, если изменение попало в `$modx->event->returnedValues` и вывод плагина пустой.

### Устаревший процессор: `mgr/fields`

- `localizatorContent` — по ссылке.
- `tabs`, `customization` — без ссылки.
- `customization` — только `user_id`, `resource_id`.

После события форма читает только `tabs` через `$modx->event->returnedValues['tabs']`, если вывод плагина пустой. `customization` в форму не подставляется.

Плагин может добавить вкладку со своим полем:

```php
<?php
if ($modx->event->name !== 'OnBuildLocalizationTabs') {
    return;
}

$tabs = $modx->event->params['tabs'] ?? [];
$tabs['mine'] = [
    'id' => 'mine',
    'caption' => 'Мои поля',
    'fields' => ['myfield'],
];
$modx->event->returnedValues['tabs'] = $tabs;
```

Вывод плагина должен быть пустым: форма берёт `$modx->event->returnedValues['tabs']` только при пустом выводе.
