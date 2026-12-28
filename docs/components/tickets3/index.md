---
title: Tickets3
description: "Блог и комментарии для MODX 3: разделы и тикеты, формы с фронта, древовидные и плоские комментарии, голосование, избранное, подписки и загрузка файлов"
categories: users
popular: true
logo: https://modstore.pro/assets/extras/tickets3/logo.png
author: Ibochkarev
repository: https://github.com/modx-pro/Tickets3
dependencies: [pdoTools3, Jevix]

items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  { text: 'Установка и требования', link: 'installation' },
  {
    text: 'Интерфейс',
    items: [
      { text: 'Создание раздела с тикетами', link: 'interface/create-ticket-section' },
      { text: 'Тикет в админке', link: 'interface/create-ticket' },
      { text: 'Политики и права', link: 'interface/permissions' },
      { text: 'Настройка прав пользователей', link: 'interface/setup-permissions' },
    ],
  },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Чанки', link: 'chunks' },
  { text: 'Фронтенд и AJAX', link: 'frontend' },
  { text: 'События', link: 'events' },
  {
    text: 'Сниппеты',
    items: [
      { text: 'getTickets3', link: 'snippets/gettickets3' },
      { text: 'getTickets3Sections', link: 'snippets/gettickets3sections' },
      { text: 'getComments', link: 'snippets/getcomments' },
      { text: 'getStars', link: 'snippets/getstars' },
      { text: 'TicketComments', link: 'snippets/ticketcomments' },
      { text: 'TicketForm', link: 'snippets/ticketform' },
      { text: 'TicketLatest', link: 'snippets/ticketlatest' },
      { text: 'TicketMeta', link: 'snippets/ticketmeta' },
      { text: 'subscribeAuthor', link: 'snippets/subscribeauthor' },
    ],
  },
  { text: 'Интеграция с FormIt', link: 'ticketformit' },
  { text: 'FAQ', link: 'faq' },
]
---
# Tickets3

Компонент публикует пользовательские страницы (тикеты) и комментарии к ним. Версия пакета: **1.0.0-beta**.

## Что умеет

- Разделы и тикеты в админке MODX 3 со своими формами, вкладками и счётчиками комментариев.
- Создание и редактирование тикетов с фронтенда с проверкой прав.
- AJAX-комментарии к тикетам и к любым ресурсам MODX, несколько веток на одной странице (обёртка `.comments-thread`).
- Плоский список комментариев: `` &tree=`0` ``, пагинация `&limit` / `&offset`.
- Права на публикацию в раздел (`section_add_children`) и на комментирование.
- Кэш тикетов, фильтрация Jevix при выводе, встроенный редактор Tickets3Editor на фронтенде.
- Упоминания `@username` в комментариях и тикетах (`tickets3.mentions`).
- Дополнительные поля формы комментария через `&fields` (например, оценка отзыва) с сохранением в `properties` комментария.
- Почтовые уведомления автору, ответившим и подписчикам, а также BCC администраторам; очередь сообщений через cron.
- Загрузка файлов к тикетам и комментариям, описание изображений на странице тикета; опциональная синхронизация с Gallery3x (`tickets3.gallery3x_sync`).
- Лента последних тикетов и комментариев (`TicketLatest`), избранное (`getStars`), подписки на авторов.
- Рейтинг авторов по настраиваемым баллам.
- Меню **Компоненты → Tickets3**: сводная страница с вкладками **Комментарии**, **Ветки**, **Тикеты**, **Авторы**.

## С чего начать

Минимальная выкладка: раздел с тикетами, права, системные настройки namespace `tickets3` и шаблоны со сниппетами `getTickets3`, `TicketMeta`, `TicketComments`, `TicketForm`. Пошагово: [Быстрый старт](quick-start).

## Зависимости

- [pdoTools3](/components/pdotools/): выборки в сниппетах списков.
- [Jevix](https://github.com/modx-pro/modx-jevix) (ветка `fix/modx3-support`): обязателен. Без него сохранение комментариев прерывается (fail-closed), исходный текст остаётся в `raw`.
- [FormIt](https://docs.modx.com/current/ru/extras/formit): опционально, для `&validate` в [TicketFormit](ticketformit).
- **MODX 3.2+**, **PHP 8.2+**.
