---
title: Настройка прав пользователей
description: Назначение политик TicketUserPolicy и TicketSectionPolicy
---

# Настройка прав пользователей

Пользователи фронтенда должны входить в группу с политикой `TicketUserPolicy` в контексте `web`. Таблица всех ключей: [Политики и права](permissions).

## Создание группы

**Безопасность** → **Контроль доступа** → **Создать группу пользователей**

- **Название**: *Member*
- **Политика системы управления**: *(нет политики)*

![Создание группы пользователей](/components/tickets3/screenshots/usergroup-create.png)

Откройте созданную группу → **Права доступа** → **Контексты**, нажмите **Добавить контекст**:

- **Контекст**: *Web*
- **Минимальная роль**: *Member - 9999*
- **Политика доступа**: *TicketUserPolicy*

![Добавление доступа к контексту с политикой TicketUserPolicy](/components/tickets3/screenshots/usergroup-context-access-modal.png)

![Политика TicketUserPolicy в настройках группы](/components/tickets3/screenshots/usergroup-context-access.png)

Новых пользователей добавляйте в группу Member (или свою). Для регистрации на сайте удобен [HybridAuth](/components/hybridauth/snippets/hybridauth).
