---
title: Установка и требования
description: Как установить Tickets3 на MODX 3 и какие компоненты нужны
---

# Установка и требования

## Требования

| Компонент | Минимум |
| --- | --- |
| MODX Revolution | 3.2.0 |
| PHP | 8.2 |
| pdoTools | pdoTools3 |
| Jevix | MODX 3 build (`modx-pro/modx-jevix`, ветка `fix/modx3-support`) |

Jevix обязателен для сохранения комментариев: без него сохранение прерывается (fail-closed), исходный текст остаётся в поле `raw`. FormIt необязателен: с MODX 3-совместимым FormIt работает `&validate`, без него сохранение логирует предупреждение и пропускает валидацию.

Пакет задаёт в транспорте требования `modx >= 3.2.0` и `php >= 8.2.0`.

## Установка

![Tickets3 в менеджере пакетов MODX](/components/tickets3/screenshots/installation-packages.png)

1. [Подключите репозиторий ModStore](https://modstore.pro/info/connection).
2. Перейдите в **Extras → Installer** и нажмите **Download Extras**.
3. Найдите **Tickets3** в списке пакетов, нажмите **Download**, затем **Install**.
4. Очистите кэш MODX (**Управление → Очистить кэш**).
5. Создайте [раздел с тикетами](interface/create-ticket-section) в дереве ресурсов и назначьте права ([Политики и права](interface/permissions), [Настройка прав пользователей](interface/setup-permissions)).
6. Проверьте системные настройки namespace `tickets3` ([Системные настройки](settings)).

При установке создаётся источник медиа **Tickets3 Files** и его ID записывается в `tickets3.source_default`.

## Cron-скрипты {#cron}

Файлы лежат в `core/components/tickets3/cron/`:

- `mail_queue.php` — отправка очереди писем, если включена `tickets3.mail_queue`
- `rebuild_rating.php` — полный пересчёт рейтинга авторов: очищает `TicketAuthorAction` и `TicketTotal`, затем восстанавливает их
- `remove_votes.php` — удаление голосов вне окна голосования и пересчёт рейтинга затронутых комментариев

```bash
# Очередь писем (если tickets3.mail_queue = Да)
*/5 * * * * /usr/bin/php /path/to/core/components/tickets3/cron/mail_queue.php

# Полный пересчёт рейтинга авторов
0 3 * * * /usr/bin/php /path/to/core/components/tickets3/cron/rebuild_rating.php

# Очистка голосов вне окна голосования
15 3 * * * /usr/bin/php /path/to/core/components/tickets3/cron/remove_votes.php
```

Замените `/usr/bin/php` и `/path/to/core/` на пути вашего сервера. Добавьте в cron только нужные скрипты.

## Удаление пакета

При удалении пакета очищаются системные настройки, таблицы, меню, чанки, сниппеты, плагин, медиа-источник «Tickets3 Files» и каталог `assets/images/tickets3/`.

Дальше: [Быстрый старт](quick-start).
