---
title: msp3Pecom
description: "Доставка ПЭК для MiniShop3: расчёт стоимости, отделения на чекауте, отправления и статусы"
author: Ibochkarev
dependencies: miniShop3
categories: delivery
compatibility:
  - modx3
  - php82
  - minishop3
  - vue3
items: [
  { text: 'Быстрый старт', link: 'quick-start' },
  { text: 'Системные настройки', link: 'settings' },
  { text: 'Чекаут и виджет', link: 'checkout' },
  { text: 'Отправления', link: 'shipment' },
  { text: 'CMP и журнал', link: 'manager' },
  { text: 'Тестирование', link: 'testing' },
  { text: 'FAQ', link: 'faq' },
]
---

# msp3Pecom

**msp3Pecom** подключает транспортную компанию **ПЭК** к [MiniShop3](/components/minishop3/) на MODX Revolution 3: считает стоимость и сроки доставки, подбирает отделение на чекауте, создаёт отправления и синхронизирует их статусы.

Пространство имён: **`msp3pecom`**. Класс доставки: `Ibochkarev\Msp3Pecom\Delivery\PecomDelivery`. У ПЭК нет webhook-уведомлений: статусы груза пакет забирает методом `/cargos/status/`.

С чего начать: [Быстрый старт](quick-start).

## Возможности

- Расчёт доставки через `/calculator/calculateprice/`: продукты и тарифы, страхование, забор и доставка до адреса, ПРР, грузоместа по позициям заказа.
- Виджет на чекауте: ближайшие отделения по адресу заказа (`/branches/nearestdepartments/`), выбор склада и тарифа, сохранение выбора в черновике заказа.
- Отправления: заявка (`/preregistration/submit/`), статусы (`/cargos/status/`), возврат (`/cargos/cancelandreturncargo/`).
- Вкладка «Отправление ПЭК» в карточке заказа и CMP `Компоненты → msp3Pecom`: тестовый расчёт, справочник отделений и тарифов, журнал запросов, очистка кэша.
- Маскирование секретов и персональных данных в журналах, кэш с TTL.

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | >= 3.0.3 |
| PHP | >= 8.2 |
| MiniShop3 | >= 1.14.0-beta1 |
| VueTools | 1.2+ для CMP |

## Установка

1. Установите пакет через Package Manager. Если transport зашифрован, подключите провайдер [modstore.pro](https://modstore.pro/extras/).
2. Активируйте способ доставки «ПЭК» и заполните `api_login`, `api_key`, `sender_warehouse_id`.
3. Вставьте `[[msp3pecom]]` внутрь формы заказа.

Пошагово с ключами и первой проверкой: [Быстрый старт](quick-start). Все ключи: [Системные настройки](settings).

## Разделы

| Страница | Содержание |
| --- | --- |
| [Быстрый старт](quick-start) | Установка, ключи API, способ доставки, виджет, первая проверка |
| [Системные настройки](settings) | Все ключи `msp3pecom_*`, `properties` способа доставки, служебные переопределения |
| [Чекаут и виджет](checkout) | Сниппет `msp3pecom`, чанк `tplMsp3pecom`, расчёт доставки, публичные маршруты Web API |
| [Отправления](shipment) | Вкладка заказа, статусы отправления, права, маршруты отправления |
| [CMP и журнал](manager) | Панель управления, маршруты администратора, журнал запросов, кэш |
| [Тестирование](testing) | Тестовый контур ПЭК, публичный калькулятор |
| [FAQ](faq) | Частые ошибки и диагностика |

## Поддержка

- Автор: [Ibochkarev](https://modstore.pro/authors/ibochkarev)
- Документация API ПЭК: [kabinet.pecom.ru/api/v1/help](https://kabinet.pecom.ru/api/v1/help/)
- Сайт ПЭК: [pecom.ru](https://pecom.ru/)

Лицензия: GPL-2.0-or-later.
