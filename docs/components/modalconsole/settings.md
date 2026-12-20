---
title: Системные настройки
description: Ключи modalconsole_* для включения консоли, истории, CSS/JS и каталога сохранённых файлов
---

# Системные настройки

Namespace: **`modalconsole`**. Ключ в БД: `modalconsole_<name>`. Пакет регистрирует 5 настроек в области **Основные**.

Путь в менеджере: **Системные настройки** → фильтр `modalconsole`.

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `modalconsole_enable` | combo-boolean | `Да` | Показывает иконку консоли и подключает её CSS/JS на страницах менеджера. |
| `modalconsole_history_limit` | numberfield | `20` | Сколько запросов хранить в истории. `0` отключает сохранение истории. |
| `modalconsole_cssUrl` | textfield | `{assets_url}components/modalconsole/css/mgr/modalconsole.css` | Файл стилей консоли. Пустое значение отключает загрузку. |
| `modalconsole_jsUrl` | textfield | `{assets_url}components/modalconsole/js/mgr/modalconsole.js` | Файл скриптов консоли. Пустое значение отключает загрузку. |
| `modalconsole_files_path` | textfield | `{core_path}components/modalconsole/files/` | Каталог сохранённых `.php`-файлов. Можно задать отдельно для пользователя или группы пользователей. |

## Плейсхолдеры

MODX не разворачивает плейсхолдеры в значениях системных настроек, поэтому консоль заменяет их сама:

| Настройка | Поддерживает |
| --- | --- |
| `modalconsole_cssUrl`, `modalconsole_jsUrl` | `{assets_url}`, `{base_url}`, `{manager_url}`, `{core_path}`, `{base_path}`, `{assets_path}` |
| `modalconsole_files_path` | `{core_path}`, `{base_path}`, `{assets_path}` |

В `modalconsole_cssUrl` и `modalconsole_jsUrl` плагин заменяет все шесть плейсхолдеров, хотя лексикон описывает три основных. В `modalconsole_files_path` заменяются только пути файловой системы.

## Каталог файлов

`modalconsole_files_path` можно задать отдельно в настройках пользователя или группы пользователей: значение пользователя имеет приоритет. Каталог создаётся при первом сохранении, если его нет.

Не указывайте каталог, доступный из веба: сохранённые файлы содержат исполняемый PHP и могут быть выполнены по прямому URL.

## Служебные переопределения

Эти ключи не регистрируются пакетом, но читаются кодом, если создать их вручную:

| Ключ | Где читается | Назначение |
| --- | --- | --- |
| `modalconsole_assets_url` | Плагин | Базовый URL ассетов консоли. По умолчанию значение настройки `assets_url` + `components/modalconsole/`. Поддерживает те же шесть плейсхолдеров, что `modalconsole_cssUrl`. |
| `modalconsole_cssFile`, `modalconsole_jsFile` | Плагин | Устаревшие имена CSS/JS. Используются, только если `modalconsole_cssUrl` / `modalconsole_jsUrl` не заданы. |
| `modalconsole_core_path` | Коннектор | Путь к каталогу `core/components/modalconsole/`. |
