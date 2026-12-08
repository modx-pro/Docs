---
title: controlErrorLog
description: Журнал ошибок MODX в окне админки и на сайте. Просмотр, копии, скачивание, очистка, уведомления на почту
logo: https://modstore.pro/assets/extras/controlerrorlog/logo-md.png
author: sergant210
categories: utilities
modstore: https://modstore.pro/packages/utilities/controlerrorlog
repository: https://github.com/sergant210/controlErrorLog
compatibility:
  - modx2
  - modx3
items:
  - text: Быстрый старт
    link: quick-start
  - text: Настройки
    link: settings
  - text: Панель на сайте
    link: frontend
  - text: Уведомления по cron
    link: cron
  - text: Точки входа и процессоры
    link: integration
---

# controlErrorLog

controlErrorLog показывает журнал ошибок MODX в админке: иконка в меню пользователя, окно с журналом, копии, скачивание и очистка. Письма об изменениях журнала отправляет cron-скрипт. На время разработки панель журнала можно включить и на сайте.

![Окно журнала ошибок в админке](/components/controlerrorlog/screenshots/mgr-window.jpg)

## Возможности

- Иконка состояния в меню пользователя: жёлтый треугольник с восклицательным знаком, когда в журнале есть записи; галочка, когда журнал пуст.
- Окно журнала: форматированный или исходный текст, выбор копии, обновление, создание копии, очистка или удаление, скачивание.
- Большой журнал: показываются последние строки (по умолчанию 15), полный файл скачивается кнопкой.
- Панель журнала на сайте: для пользователей, авторизованных в менеджере и текущем контексте.
- Уведомления на почту при изменении журнала отправляет cron.
- Кэш готового вывода журнала: сбрасывается, когда меняются файл, шаблон, формат даты, язык, вид вывода и форма разобранных сообщений.

## Требования

- MODX Revolution 2.x или 3.x.
- PHP 7.4–8.5.

## Установка

Установите через Менеджер пакетов: [modstore.pro](https://modstore.pro/packages/utilities/controlerrorlog). Настройки компонента лежат в «Системных настройках», пространство имён `controlerrorlog`.

Дальше: [Быстрый старт](/components/controlerrorlog/quick-start).

## Права доступа

| Право | Что разрешает |
| --- | --- |
| `error_log_view` | Видеть иконку журнала, открывать окно, скачивать файл |
| `error_log_erase` | Очищать основной журнал |
| `error_copy_erase` | Очищать и удалять копии |
| `error_log_copy` | Создавать копию журнала |

`error_log_view` и `error_log_erase` есть в MODX изначально. `error_log_copy` и `error_copy_erase` компонент проверяет, но установщик их в ACL не добавляет. Пока право не задано, копии и их удаление доступны только администраторам с `sudo`.
