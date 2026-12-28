---
title: Tickets3
description: "Blog and comments for MODX 3: sections and tickets, frontend forms, threaded and flat comments, voting, favorites, subscriptions, and file uploads"
categories: users
popular: true
logo: https://modstore.pro/assets/extras/tickets3/logo.png
author: Ibochkarev
repository: https://github.com/modx-pro/Tickets3
dependencies: [pdoTools3, Jevix]

items: [
  { text: 'Quick start', link: 'quick-start' },
  { text: 'Installation and requirements', link: 'installation' },
  {
    text: 'Interface',
    items: [
      { text: 'Creating a ticket section', link: 'interface/create-ticket-section' },
      { text: 'Ticket in the manager', link: 'interface/create-ticket' },
      { text: 'Policies and permissions', link: 'interface/permissions' },
      { text: 'User permission setup', link: 'interface/setup-permissions' },
    ],
  },
  { text: 'System settings', link: 'settings' },
  { text: 'Chunks', link: 'chunks' },
  { text: 'Frontend and AJAX', link: 'frontend' },
  { text: 'Events', link: 'events' },
  {
    text: 'Snippets',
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
  { text: 'FormIt integration', link: 'ticketformit' },
  { text: 'FAQ', link: 'faq' },
]
---
# Tickets3

The component publishes user pages (tickets) and comments. Package version: **1.0.0-beta**.

## What it does

- Ticket sections and tickets in the MODX 3 manager with dedicated forms, tabs, and comment counters.
- Create and edit tickets from the frontend with permission checks.
- AJAX comments for tickets and any MODX resource, multiple threads on one page (`.comments-thread` wrapper).
- Flat comment list: `` &tree=`0` ``, pagination with `&limit` / `&offset`.
- Permissions for publishing in a section (`section_add_children`) and for commenting.
- Ticket cache, Jevix filtering on output, built-in Tickets3Editor on the frontend.
- `@username` mentions in comments and tickets (`tickets3.mentions`).
- Extra comment form fields via `&fields` (for example, a review rating) stored in comment `properties`.
- Email notifications for the author, replies, subscribers, and admin BCC; message queue via cron.
- File uploads for tickets and comments, image descriptions on the ticket page; optional Gallery3x sync (`tickets3.gallery3x_sync`).
- Latest tickets and comments feed (`TicketLatest`), favorites (`getStars`), author subscriptions.
- Author rating with configurable points.
- **Components → Tickets3** menu: a summary page with **Comments**, **Threads**, **Tickets**, and **Authors** tabs.

## Where to start

Minimum setup: a ticket section, permissions, system settings in the `tickets3` namespace, and templates with `getTickets3`, `TicketMeta`, `TicketComments`, `TicketForm`. Step by step: [Quick start](quick-start).

## Dependencies

- [pdoTools3](/en/components/pdotools/): selections in list snippets.
- [Jevix](https://github.com/modx-pro/modx-jevix) (`fix/modx3-support` branch): required. Without it, comment saving is blocked (fail-closed) and the original text stays in `raw`.
- [FormIt](https://docs.modx.com/current/en/extras/formit): optional, for `&validate` in [TicketFormit](ticketformit).
- **MODX 3.2+**, **PHP 8.2+**.
