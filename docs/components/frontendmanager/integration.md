---
title: Интеграция
description: Событие OnFrontendManagerPanelItems, JS-метод frontendManager.open, свой чанк панели и коннектор очистки кэша
---

# Интеграция

## Свой пункт в панели: OnFrontendManagerPanelItems

Событие вызывается при сборке меню панели. Ядро передаёт массив уже добавленных пунктов, плагин возвращает свои.

```php
<?php
if ($modx->event->name !== 'OnFrontendManagerPanelItems') {
    return;
}

return [[
    'url' => $modx->getOption('site_url') . 'my-section',
    'icon' => 'user',
    'label' => 'my_custom_item',
    'action' => 'iframe',
]];
```

Параметр события `items` содержит текущий массив пунктов.

Ключи пункта:

| Ключ | Обязателен | По умолчанию | Значение |
| --- | --- | --- | --- |
| `url` | Да | — | Адрес страницы |
| `label` | Да | — | Ключ лексикона или текст подписи |
| `icon` | Нет | `edit` | Имя иконки: CSS-класс `fm-icon-{icon}` |
| `action` | Нет | `iframe` | `iframe` открывает адрес в модальном окне, `cache` запускает очистку кэша |

Пункт без `url` или `label` отбрасывается.

## Открыть раздел менеджера из кода страницы

```html
<a href="/manager/?a=resource/update&id=111"
   onclick="event.preventDefault();frontendManager.open(this.href)">Редактировать</a>
```

`frontendManager.open(url)` открывает адрес в модальном iframe. К URL добавляется `&frame=1`, поэтому в адресе уже должен быть query-параметр, например `?a=...`.

## Свой чанк панели

Настройка `frontendmanager_frontend_tpl` указывает чанк панели. Fenom отрисовывает чанк независимо от `pdotools_fenom_default`. Чанк получает переменные:

| Переменная | Содержимое |
| --- | --- |
| `items` | Массив пунктов меню (`url`, `icon`, `label`, `action`) |
| `orders_url` | Ссылка на заказы или пустая строка. Оставлена для чанков старых версий. |
| `can_clear_cache` | `true`, если у пользователя есть право `empty_cache` |

Стандартный чанк обходит `items` циклом:

```html
{foreach $items as $item}
    <a href="{$item.url|escape}" data-action="{$item.action}" aria-label="{$item.label | lexicon}">
        <span class="fm-icon-{$item.icon}"></span>
        <span class="fm-link-text">{$item.label | lexicon}</span>
    </a>
{/foreach}
```

Если ваш чанк выводит ссылку на заказы отдельно, оберните её в `{if $orders_url}`.

Если настройка `frontendmanager_frontend_tpl` отсутствует, класс ищет чанк `tpl.frontendmanager.panel`, а установленный чанк называется `tpl.frontendmanager`. Не удаляйте настройку, пока не переименуете чанк.

## JavaScript API

| Метод | Назначение |
| --- | --- |
| `frontendManager.open(url)` | Открывает адрес в модальном iframe (добавляет `&frame=1`). |
| `frontendManager.close()` | Закрывает окно, снимает `inert` с фона и возвращает фокус. |
| `frontendManager.clearCache()` | Очищает кэш через коннектор и перезагружает страницу. |

Остальные методы (`setCookie`, `getCookie`, `updatePanelHeight`, `initHoverReveal`) обслуживают саму панель и не предназначены для внешнего вызова.

## PHP-методы класса

| Метод | Назначение |
| --- | --- |
| `frontendManager::parseList($value)` | Разбирает список через запятую: обрезает пробелы, отбрасывает пустые элементы. |
| `frontendManager::normalizePosition($position)` | Возвращает `top` или `bottom`, остальные значения заменяет на `top`. |
| `frontendManager::normalizeIndex($index)` | Целое больше нуля, иначе `1040`. |
| `frontendManager::versionAssetUrl($url, $path)` | Добавляет `?v=filemtime` к URL, если файл существует. |

## Коннектор очистки кэша

`assets/components/frontendmanager/connector.php` принимает POST `action=clearCache`.

Проверки:

- метод POST, иначе `405`;
- заголовок `X-Requested-With: XMLHttpRequest`, иначе `403`;
- сессия менеджера и право `empty_cache`, иначе `403`;
- известное действие, иначе `400`.

При успехе коннектор вызывает `OnBeforeCacheUpdate`, очищает кэш и вызывает `OnSiteRefresh`, затем возвращает `{success: true, message: ''}`.

## Режим iframe в менеджере

Страницы менеджера внутри панели открываются с параметром `&frame=1`. По нему плагин подключает `manager.css` и `manager.js` из настроек `frontendmanager_manager_css` и `frontendmanager_manager_js`. Эти файлы прячут лишние блоки админки и перезагружают верхнюю страницу после сохранения.
