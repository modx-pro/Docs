---
title: Системные настройки
description: Все 49 ключей msp3pecom_*, properties способа доставки и служебные переопределения
---

# Системные настройки

Namespace: **`msp3pecom`**. Ключ в БД: `msp3pecom_<name>`. Пакет создаёт **49** настроек transport.

Приоритет источников: **`msDelivery.properties`**, затем системные настройки **`msp3pecom_*`**. Пустое значение свойства не перекрывает системную настройку.

Путь в менеджере: **Системные настройки** → пространство имён `msp3pecom`.

## msDelivery.properties

Поле `properties` в карточке способа доставки MiniShop3 (JSON). Секреты держите здесь: `properties` не попадают в публичный список способов доставки на витрине.

```json
{
  "api_url": "",
  "api_login": "login@example.ru",
  "api_key": "api-key-from-cabinet",
  "test_mode": false,
  "timeout": 10,
  "debug": false,
  "sender_warehouse_id": "dc6c746d-812d-11e4-bbfc-001999d8b3c5",
  "receiver_warehouse_id": "",
  "types": "3",
  "insurance": true,
  "pickup": false,
  "delivery": false
}
```

Типы в таблицах: `textfield`, `text-password`, `textarea`, `numberfield`, `combo-boolean`. Значение `combo-boolean` в MODX отображается как «Да» / «Нет».

## API

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `api_url` | textfield | _(пусто)_ | Базовый URL API. Пусто: production `https://kabinet.pecom.ru/api/v1/` или тестовый контур при `test_mode` |
| `api_login` | textfield | _(пусто)_ | Логин личного кабинета ПЭК (HTTP Basic) |
| `api_key` | text-password | _(пусто)_ | Активный ключ API (пароль HTTP Basic) |
| `test_mode` | combo-boolean | `false` | Использовать тестовый контур, если `api_url` не задан |
| `timeout` | numberfield | `10` | Таймаут HTTP, секунды. Значение меньше 1 заменяется на 10 |
| `debug` | combo-boolean | `false` | Отладочный лог с маскированием секретов |
| `cache_ttl` | numberfield | `3600` | Время жизни кэша расчётов и справочников, секунды. `0` отключает кэш |

## Склады и расчёт

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `sender_warehouse_id` | textfield | _(пусто)_ | UUID склада отправителя |
| `receiver_warehouse_id` | textfield | _(пусто)_ | UUID склада получателя по умолчанию, если виджет не сохранил выбор |
| `sender_address` | textarea | _(пусто)_ | Адрес отправителя для забора |
| `types` | textfield | `3` | Продукты ПЭК через запятую: 1 Express Авиа, 3 LTL, 5 Express Авто, 7 ДТС Автоперевозка, 12 EasyWay. Первый id используется для поиска отделений и как тип груза отправления |
| `insurance` | combo-boolean | `true` | Передавать `isInsurance` |
| `insurance_price` | numberfield | `0` | Фиксированная страховая сумма. `0` = стоимость корзины |
| `pickup` | combo-boolean | `false` | Заказывать забор от адреса отправителя |
| `delivery` | combo-boolean | `false` | Заказывать доставку до адреса получателя вместо выдачи в отделении |
| `pickup_loading` | combo-boolean | `false` | Погрузка при заборе |
| `pickup_floor` | numberfield | `0` | Этаж при заборе |
| `pickup_distance` | numberfield | `0` | Перенос груза при заборе, м |
| `pickup_elevator` | combo-boolean | `false` | Лифт при заборе |
| `pickup_period_from` | textfield | `10:00:00` | Начало интервала забора |
| `pickup_period_to` | textfield | `15:00:00` | Конец интервала забора |
| `delivery_loading` | combo-boolean | `false` | Погрузка при доставке |
| `delivery_floor` | numberfield | `0` | Этаж при доставке |
| `delivery_distance` | numberfield | `0` | Перенос груза при доставке, м |
| `delivery_elevator` | combo-boolean | `false` | Лифт при доставке |
| `planned_datetime` | textfield | _(пусто)_ | `plannedDateTime`, формат `2026-01-31T14:00:00`. Дата используется и в заявке отправления |
| `counterpart_inn` | textfield | _(пусто)_ | ИНН контрагента для спецусловий расчёта |
| `counterpart_kpp` | textfield | _(пусто)_ | КПП контрагента |
| `counterpart_client_card` | textfield | _(пусто)_ | Номер карты клиента ПЭК |
| `who_makes_calculation` | textfield | _(пусто)_ | Роли через запятую: 1 отправитель, 2 получатель, 3 плательщик, 4 не участник перевозки |
| `weight_unit` | textfield | `g` | Единица веса MiniShop3: `g` или `kg`. В ПЭК вес передаётся в килограммах |
| `default_weight` | numberfield | `1000` | Вес места, если у товара нет веса, в единицах `weight_unit` |
| `default_dimensions` | textfield | `30x20x10` | Габариты места по умолчанию, ДxШxВ |
| `dimensions_unit` | textfield | `cm` | Единица габаритов: `cm` или `m`. В ПЭК габариты уходят в метрах |
| `search_radius` | numberfield | `50` | Радиус поиска отделений, км |
| `departments_limit` | numberfield | `10` | Сколько отделений показывать. Максимум 50 |
| `rate_limit_attempts` | numberfield | `30` | Запросов виджета в минуту с одного адреса |

## Отправления

| Ключ | Тип | По умолчанию | Назначение |
| --- | --- | --- | --- |
| `docflow_type` | textfield | `FFS` | `FFS`, `FFS_EDI` или `COURIER`. С 01.09.2026 обязательное поле заявки ПЭК |
| `order_type` | numberfield | `0` | 0 самопривоз, 3/4/14 забор от отправителя |
| `sender_title` | textfield | _(пусто)_ | Наименование отправителя. Пусто: в заявке подставляется «Интернет-магазин» |
| `sender_legal_form` | numberfield | `1` | 1 юрлицо, 2 ИП, 3 физлицо |
| `sender_inn` | textfield | _(пусто)_ | ИНН отправителя |
| `sender_kpp` | textfield | _(пусто)_ | КПП отправителя |
| `sender_fs` | textfield | _(пусто)_ | Форма собственности из справочника ПЭК: ООО, АО, ИП и т.п. |
| `sender_person` | textfield | _(пусто)_ | Контактное лицо. Пусто: подставляется `sender_title` |
| `sender_phone` | textfield | _(пусто)_ | Телефон в международном формате. Обязателен для заявки |
| `sender_email` | textfield | _(пусто)_ | E-mail для уведомлений |
| `payer_type` | numberfield | `1` | 1 отправитель, 2 получатель, 3 третье лицо |
| `payment_city` | textfield | _(пусто)_ | Филиал оплаты. Нужен, если плательщик третье лицо |

## Служебные переопределения

Создайте ключи вручную в системных настройках, если стандартные пути не подходят. В transport они не входят.

| Ключ | По умолчанию | Назначение |
| --- | --- | --- |
| `msp3pecom_core_path` | `{core_path}components/msp3pecom/` | Каталог пакета в ядре |
| `msp3pecom_assets_url` | `{assets_url}components/msp3pecom/` | URL статики |
| `msp3pecom_api_base_url` | `{assets_url}components/minishop3/api.php` | Базовый URL публичного Web API для виджета |

## Особенности чтения

- Маршруты читают `rate_limit_attempts` из системных настроек при регистрации. Значение в `properties` способа доставки на лимит не влияет.
- Отладочный вывод виджета в консоль браузера включает только системная настройка `msp3pecom_debug`. Журнал PHP-запросов учитывает `debug` из `properties`.
- `types` нормализуется: пустые и нечисловые значения отбрасываются, дубликаты удаляются, при пустом результате остаётся `[3]`.
- `who_makes_calculation` принимает только роли 1–4.
- `docflow_type` принимает только `FFS`, `FFS_EDI`, `COURIER`. `order_type` — только 0, 3, 4, 14. `sender_legal_form` и `payer_type` — только 1–3.
- Недопустимое значение заменяется значением по умолчанию.

## Безопасность

`SafeLogger` маскирует `api_key`, `secret`, `authorization`, телефон, email и адрес. Журнал с ротацией лежит в `core/cache/msp3pecom/requests.log` и очищается из CMP.
