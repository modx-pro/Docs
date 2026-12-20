---
title: Системные настройки
description: Все ключи frontendmanager_* для панели на сайте, iframe менеджера, списков исключений и MiniShop
---

# Системные настройки

Namespace: **`frontendmanager`**. Ключ в БД: `frontendmanager_<name>`. Пакет регистрирует 14 настроек в областях **Frontend** и **Manager**.

Путь в менеджере: **Системные настройки** → фильтр `frontendmanager`. После изменения настроек очистите кэш.

## Область Frontend

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `frontendmanager_frontend_position` | textfield | `top` | Положение панели: `top` или `bottom`. Другие значения заменяются на `top`. |
| `frontendmanager_frontend_index` | numberfield | `1040` | `z-index` панели. Поднимите значение, если панель перекрывают элементы сайта. |
| `frontendmanager_frontend_offset` | combo-boolean | `0` | Сдвигает страницу на высоту панели, чтобы панель не перекрывала контент. Для позиции `bottom` отступ добавляется снизу. |
| `frontendmanager_frontend_hover` | combo-boolean | `0` | Раскрывает скрытую панель при наведении или фокусе. |
| `frontendmanager_frontend_tpl` | textfield | `tpl.frontendmanager` | Чанк панели. |
| `frontendmanager_frontend_css` | textfield | `frontend.css` | Файл стилей панели из `assets/components/frontendmanager/css/web/`. |
| `frontendmanager_frontend_js` | textfield | `frontend.js` | Файл скриптов панели из `assets/components/frontendmanager/js/web/`. |
| `frontendmanager_orders_url` | textfield | _(пусто)_ | Ссылка на заказы. Если пусто, определяется по установленному MiniShop2 или MiniShop3. Без магазина пункт «Заказы» не выводится. |

## Область Manager

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `frontendmanager_contenttypes` | textfield | `1` | Типы содержимого, для которых выводится панель. Через запятую. Пустое значение отключает панель для всех типов. |
| `frontendmanager_active_groups` | textfield | `Administrator` | Группы пользователей, которым показывается панель. Через запятую. Пустое значение: всем пользователям с доступом в менеджер. |
| `frontendmanager_ignore_resources` | textfield | _(пусто)_ | ID ресурсов, на которых панель не выводится. Через запятую. |
| `frontendmanager_ignore_templates` | textfield | _(пусто)_ | ID шаблонов, для которых панель не выводится. Через запятую. |
| `frontendmanager_manager_css` | textfield | `manager.css` | Стили страницы менеджера в iframe. Скрывают лишние блоки и кнопки. |
| `frontendmanager_manager_js` | textfield | `manager.js` | Скрипт страницы менеджера в iframe. Перезагружает верхнюю страницу после сохранения. |

## Форматы значений

- Списки (`contenttypes`, `active_groups`, `ignore_resources`, `ignore_templates`) разделяются запятой. Пробелы вокруг значений обрезаются, пустые элементы отбрасываются.
- `frontendmanager_frontend_position`: только `top` и `bottom`, регистр важен.
- `frontendmanager_frontend_index`: целое больше нуля, иначе `1040`.

## Служебные переопределения

Эти ключи не регистрируются пакетом, но читаются кодом, если создать их вручную:

| Ключ | Назначение |
| --- | --- |
| `frontendmanager_core_path` | Путь к каталогу `core/components/frontendmanager/`. |
| `frontendmanager_assets_url` | URL каталога `assets/components/frontendmanager/`. |
