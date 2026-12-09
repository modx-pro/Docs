---
title: Настройки
description: Системные настройки AdminTools по разделам, значения по умолчанию и форматы
---

# Настройки

Все ключи имеют префикс `admintools_` и пространство имён `admintools`. Найти их можно в «Система → Системные настройки» через фильтр по пространству имён.

## Основные

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `admintools_favorites_icon` | строка | пусто | Класс иконки избранного элемента, например `icon-star` |
| `admintools_enable_favorite_elements` | да/нет | да | Включить избранные элементы |
| `admintools_enable_elements_log` | да/нет | да | Кнопка журнала изменённых элементов в дереве |
| `admintools_enable_notes` | да/нет | да | Включить заметки |
| `admintools_remember_system_settings` | да/нет | да | Запоминать фильтр системных настроек |
| `admintools_plugins_events` | да/нет | да | Интерфейс плагинов и событий |
| `admintools_template_resource_relationship` | да/нет | да | Вкладка ресурсов у шаблона и ссылка на шаблон у ресурса |
| `admintools_clear_only_resource_cache` | да/нет | нет | При сохранении ресурса чистить только его кэш |
| `admintools_hide_component_description` | да/нет | нет | Скрыть описания в меню «Приложения» |
| `admintools_animate_menu` | да/нет | да | Анимация главного меню |
| `admintools_theme` | строка | `default` | Тема: `default`, `dark`, `purple` или пусто |
| `admintools_modx_tree_position` | строка | `left` | Позиция дерева ресурсов: `left` или `right` |
| `admintools_custom_css` | строка | пусто | Свои файлы стилей через запятую |
| `admintools_custom_js` | строка | пусто | Свои файлы скриптов через запятую |
| `admintools_package_actions` | строка | пусто | Запрет действий в Менеджере пакетов |
| `admintools_only_current_context_user` | да/нет | нет | Не подгружать пользователя из `mgr` на сайте, если он не вошёл в текущий контекст |

## Аутентификация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `admintools_email_authorization` | да/нет | нет | Вход в менеджер по ссылке из письма |
| `admintools_authorization_ttl` | число | `600` | Сколько секунд действует ссылка |
| `admintools_loginform_resource` | число | пусто | ID ресурса с вызовом `[[!adminLogin]]` |

## Права доступа

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `admintools_alternative_permissions` | да/нет | да | Вкладка «Права доступа» в форме ресурса |
| `admintools_check_elements_permissions` | да/нет | да | Проверять права при построении дерева для администраторов с `sudo`; выключение ускоряет загрузку |

## Безопасность

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `admintools_show_lockmenu` | да/нет | да | Пункт блокировки в меню пользователя |
| `admintools_lock_timeout` | число | `0` | Минуты бездействия до блокировки; `0` отключает |
| `admintools_unlock_code` | строка | пусто | Код разблокировки; пусто — разблокировка по паролю |

## Форматы значений

`admintools_custom_css` и `admintools_custom_js` принимают адреса файлов через запятую. Маска `{adminToolsCss}` заменяется на `assets/components/admintools/css/mgr/`, маска `{adminToolsJs}` — на `assets/components/admintools/js/mgr/`.

`admintools_package_actions` задаёт запреты в формате объекта JavaScript. Имя пакета чувствительно к регистру:

```javascript
{Ace: {remove: false, message: "Не удалять!"}}
// то же самое
{Ace: {remove: "Не удалять!"}}
```

Действия: `install`, `reinstall`, `uninstall`, `update`, `remove`, `checkupdate`, `details`, `all`.

Значения:

- `true` разрешает действие;
- `false` запрещает с общим сообщением;
- строка запрещает с указанным текстом.

Ключ `message` задаёт сообщение по умолчанию.

## Ключи, которые установщик не создаёт

Код читает ещё три ключа:

| Ключ | Что делает | По умолчанию |
| --- | --- | --- |
| `admintools_messages` | Индикатор непрочитанных сообщений | включён |
| `admintools_rememberme` | Запомнить вход | `0` |
| `admintools_create_resource_cache` | Галочка «Создать кэш» | выключена |

Чтобы изменить такой ключ, создай запись вручную.
