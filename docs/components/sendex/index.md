---
title: Sendex
description: Email-рассылки в MODX — подписчики, очередь писем и форма подписки на сайте
categories: notifications
logo: https://modstore.pro/assets/extras/sendex/logo-lg.jpg
author: modx-pro
modstore: https://modstore.pro/packages/alerts-mailing/sendex
repository: https://github.com/modx-pro/Sendex
dependencies: pdoTools

compatibility:
  - modx2
  - modx3
  - php74
items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  {
    text: 'Сниппеты',
    items: [
      { text: 'Sendex', link: 'snippets/sendex' },
    ],
  },
  {
    text: 'Интерфейс',
    items: [
      { text: 'Подписки', link: 'interface/subscriptions' },
      { text: 'Очередь писем', link: 'interface/queue' },
    ],
  },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'События', link: 'integration/events' },
  { text: 'PHP API', link: 'integration/api' },
  { text: 'FAQ', link: 'faq' },
]
---
# Sendex

Компонент для email-рассылок в MODX Revolution: рассылки и подписчики в менеджере, очередь писем и форма подписки на сайте через сниппет `Sendex`.

## Возможности

- **Рассылки в менеджере**: шаблон письма, тема, отправитель, подписчики.
- **Подписка на сайте**: авторизованные пользователи подписываются в один клик. Гости по умолчанию подтверждают email. Подтверждение отключается `&confirmEmail=0` или настройкой `sendex_confirm_email`. Ссылки подтверждения и отписки из писем открывают форму: действие выполняется после её отправки, а не при открытии ссылки.
- **Групповая подписка**: добавление активных незаблокированных пользователей из группы MODX.
- **Очередь писем**: формирование и пакетная отправка из менеджера с индикатором прогресса или через cron.
- **Экспорт подписчиков**: CSV из менеджера.
- **Права менеджера**: пакет устанавливает политику `SendexPolicy` с правами `sendex_view`, `sendex_manage`, `sendex_send` и `sendex_export`.
- **Слияние guest → user**: при регистрации или активации аккаунта с тем же email.

## Системные требования

| Требование | Описание |
| --- | --- |
| MODX Revolution | 2.8+ или 3.x |
| PHP | 7.4–8.5 |
| pdoTools | 2.1.0-pl или новее; если пакета нет, установщик предлагает скачать его автоматически |
| ExtJS | менеджер MODX (MODX 3: namespace + action) |

Интеграционные проверки в CI проходят на MODX **2.8.8** и **3.2.4**: установка и переустановка пакета, миграции, пункты меню и все действия менеджера. Модели xPDO глобальные: классы `sx*`, без пространства имён.

## Установка

### Через ModStore

1. [Подключите репозиторий ModStore](https://modstore.pro/info/connection)
2. Перейдите в **Extras → Installer** и нажмите **Download Extras**
3. Найдите **Sendex** и нажмите **Download**, затем **Install**
4. **Управление → Очистить кэш**

Пакет доступен в каталоге [modstore.pro](https://modstore.pro/packages/alerts-mailing/sendex).

При установке и обновлении резолвер `migrations` запускает Phinx-миграции схемы БД. Таблицы при удалении пакета **не удаляются**.

### После установки

Откройте **Компоненты → Sendex**. Создайте рассылку, разместите `[[!Sendex]]` на странице и настройте cron для очереди.

Подробнее: [Быстрый старт](quick-start) и [Системные настройки](settings).

## Быстрые ссылки

| Раздел | Описание |
| --- | --- |
| [Быстрый старт](quick-start) | Первая рассылка и тест подписки |
| [Сниппет Sendex](snippets/sendex) | Параметры, чанки, AJAX |
| [Подписки](interface/subscriptions) | Рассылки и подписчики в менеджере |
| [Очередь писем](interface/queue) | Отправка и cron |
| [Системные настройки](settings) | Ключи `sendex_*` |
| [События](integration/events) | Хуки `sxOn*` |
| [PHP API](integration/api) | Подписка и очередь из кода |
| [FAQ](faq) | Типичные проблемы |

## История

Компонент изначально написан как учебный пример на bezumkin.ru. Текущая версия поддерживается в репозитории [modx-pro/Sendex](https://github.com/modx-pro/Sendex).

Версии 2.x:

- 2.0.0-pl (2026-07-25)
- 2.0.1-pl (2026-07-30)
- 2.0.2-pl (2026-12-03)
- 2.0.3-pl (2026-12-07)
- 2.1.0-pl (2026-12-11)

Полный список изменений: [changelog.txt](https://github.com/modx-pro/Sendex/blob/master/core/components/sendex/docs/changelog.txt).
