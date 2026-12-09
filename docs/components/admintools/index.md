---
title: AdminTools
description: Инструменты администратора MODX. Избранное, журнал элементов, заметки, права на ресурсы, вход по email и оформление админки
logo: https://modstore.pro/assets/extras/admintools/logo-md.jpg
author: sergant210
categories: utilities
modstore: https://modstore.pro/packages/utilities/admintools
repository: https://github.com/sergant210/AdminTools
compatibility:
  - modx2
  - modx3
items:
  - text: Быстрый старт
    link: quick-start
  - text: Настройки
    link: settings
  - text: Избранные элементы
    link: favorites
  - text: Журнал и плагины
    link: elements
  - text: Заметки
    link: notes
  - text: Права на ресурсы
    link: permissions
  - text: Вход и блокировка
    link: authorization
  - text: Интерфейс менеджера
    link: interface
---

# AdminTools

AdminTools расширяет админку MODX инструментами для администраторов и разработчиков. Большинство возможностей включается и выключается системной настройкой, часть по умолчанию выключена.

## Возможности

- [Избранные элементы](/components/admintools/favorites): звёздочка в дереве и пункты контекстного меню, у каждого пользователя свой список.
- [Журнал изменённых элементов и интерфейс плагинов](/components/admintools/elements): кнопки в панели дерева элементов.
- [Заметки](/components/admintools/notes): личные и общие записи в меню пользователя, поиск по заголовку, тексту и тегам.
- [Права на ресурсы](/components/admintools/permissions): вкладка «Права доступа» в форме ресурса для гостей, групп и пользователей.
- [Вход по email и блокировка панели](/components/admintools/authorization): ссылка для аутентификации и экран блокировки.
- [Интерфейс менеджера](/components/admintools/interface): темы, позиция дерева, связь шаблонов и ресурсов, свои стили и скрипты, действия с пакетами.
- Ускорение построения дерева элементов: проверку прав на элементы можно отключить.

## Требования

- MODX Revolution 2.8.x или 3.2.x.
- PHP 8.1–8.3.

## Установка

С 1.16.0 один код поддерживает MODX 2 и MODX 3. Пакетов при этом два: `admintools-<версия>-pl-modx2.transport.zip` и `admintools-<версия>-pl-modx3.transport.zip`. Ставь пакет под свою версию MODX.

- [modstore.pro](https://modstore.pro/packages/utilities/admintools) — через Менеджер пакетов.
- [GitHub Releases](https://github.com/sergant210/AdminTools/releases) — два архива на выпуск.

Настройки компонента лежат в «Системных настройках», пространство имён `admintools`.

Дальше: [Быстрый старт](/components/admintools/quick-start).

## Права доступа

AdminTools не заводит своих прав в MODX, а использует стандартные права менеджера:

| Право | Где нужно |
| --- | --- |
| `element_tree` | Инструменты дерева элементов: избранное, журнал, плагины |
| `settings` | Запоминание фильтра системных настроек |
| `access_permissions` | Вкладка «Права доступа» в форме ресурса |
| `frames` | Вход в менеджер по ссылке из письма |
