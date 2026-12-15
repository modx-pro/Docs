---
title: Tickets
description: "Компонент для блога и комментариев в MODX Revolution 2: разделы и тикеты, формы с фронта, древовидные и плоские комментарии, голосование, избранное, подписки и загрузка файлов"
categories: users
popular: true
logo: https://modstore.pro/assets/extras/tickets/logo-lg.jpg
author: bezumkin
modstore: https://modstore.pro/packages/users/tickets
repository: https://github.com/modx-pro/Tickets

items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  {
    text: 'Интерфейс',
    items: [
      { text: 'Создание раздела с тикетами', link: 'interface/create-ticket-section' },
      { text: 'Создание тикета', link: 'interface/create-ticket' },
      { text: 'Настройка прав пользователей', link: 'interface/setup-permissions' },
      { text: 'Политики и права', link: 'interface/permissions' },
    ],
  },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Чанки', link: 'chunks' },
  { text: 'Фронтенд и AJAX', link: 'frontend' },
  {
    text: 'Сниппеты',
    items: [
      { text: 'getTickets', link: 'snippets/gettickets' },
      { text: 'getTicketsSections', link: 'snippets/getticketssections' },
      { text: 'getComments', link: 'snippets/getcomments' },
      { text: 'getStars', link: 'snippets/getstars' },
      { text: 'TicketComments', link: 'snippets/ticketcomments' },
      { text: 'TicketForm', link: 'snippets/ticketform' },
      { text: 'TicketLatest', link: 'snippets/ticketlatest' },
      { text: 'TicketMeta', link: 'snippets/ticketmeta' },
      { text: 'subscribeAuthor', link: 'snippets/subscribeauthor' },
    ],
  },
  { text: 'TicketFormit', link: 'ticketformit' },
  { text: 'FAQ', link: 'faq' },
]
---
# Tickets

Компонент публикует пользовательские страницы (тикеты) и комментарии к ним. Актуальная версия пакета: **1.14.2**.

## Что умеет

- Разделы и тикеты в админке со своими формами, вкладками и счётчиками комментариев.
- Создание и редактирование тикетов с фронтенда с проверкой прав.
- AJAX-комментарии к тикетам и к любым ресурсам MODX.
- Несколько веток комментариев на одной странице (обёртка `.comments-thread`).
- Плоский список комментариев: `` &tree=`0` ``, пагинация `&limit` / `&offset`.
- Права на публикацию в раздел (`section_add_children`) и на комментирование.
- Кэш тикетов, фильтрация Jevix при выводе, MarkItUp на фронтенде.
- Почтовые уведомления автору, ответившим и подписчикам, а также BCC администраторам.
- Загрузка файлов к тикетам и комментариям, описание изображений на странице тикета.
- Лента последних тикетов и комментариев (`TicketLatest`), избранное (`getStars`).
- Меню **Компоненты → Tickets**: сводная страница с вкладками **Комментарии**, **Ветки**, **Тикеты**, **Авторы**.

## Быстрый старт

1. [Раздел с тикетами](interface/create-ticket-section) и [права](interface/setup-permissions).
2. [Системные настройки](settings) namespace `tickets`.
3. Шаблоны с `getTickets`, `TicketMeta`, `TicketComments` или `TicketForm`.

Пошаговая выкладка: [Быстрый старт](quick-start).

## Зависимости

- [pdoTools](/components/pdotools/): выборки в сниппетах списков.
- [Jevix](https://modstore.pro/packages/users/jevix): обязательна с 1.14.2 для сохранения комментариев — без неё сохранение прерывается (fail-closed), исходный текст хранится в `raw`.
- [FormIt](https://docs.modx.com/current/ru/extras/formit): опционально, для `&validate` в [TicketFormit](ticketformit).
- **PHP 8+**. В транспорте пакета требования к PHP нет. Это договорённость релиза 1.14.
