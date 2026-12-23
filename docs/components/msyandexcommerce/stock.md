---
title: Остатки
description: Откуда msYandexCommerce читает remains и как проверять basket/check
---

# Остатки (stock)

Цепочка в `Ms2Gateway::getStock()`:

1. Поле `remains` у `msProductData` (стандартный miniShop2): если значение **> 0**, оно авторитетно.
2. Иначе сумма `remains` из таблицы `ms2_product_remains` (дополнение msProductRemains), если сумма **> 0**.
3. Иначе явный ноль из Data (если ключ был) или `0` (нет таблицы / запрос упал).

Так `Data.remains = 0` на сайтах с msProductRemains не блокирует чтение таблицы Remains. Положительный остаток в Data всегда побеждает.

Soft-reserve живёт в `ms_yandexcommerce_reservations`. Пакет не уменьшает `remains` в каталоге. Доступно = склад минус активный резерв. Подробнее: [checkout](checkout).

```mermaid
flowchart TB
  Data["msProductData.remains > 0"] -->|да| Stock[остаток]
  Data -->|нет / 0| Remains["ms2_product_remains > 0"]
  Remains -->|да| Stock
  Remains -->|нет| Zero[0 или явный ноль Data]
  Zero --> Stock
  Stock --> Soft[минус soft-reserve]
  Soft --> Available[available_quantity в basket/check]
```

## Обычный miniShop2

Остаток в карточке товара MS2 (`msProductData.remains`). Для YCP этого достаточно: в фиде и в API `offer_id` = id ресурса `msProduct`, остаток > 0.

## msProductRemains

На части сайтов склад лежит в `modx_ms2_product_remains`, а в Data `remains` = 0 или не используется. Пакет 0.1.1+ при нуле/отсутствии положительного Data читает сумму по `product_id` из этой таблицы.

Если таблицы нет, ошибка SQL глотается и stock = 0. В лог это может не попасть. Симптом: `422` / insufficient stock при живом товаре на витрине.

## TV-поле

Пакет TV не читает. Корзина и кнопка считают товар недоступным, если склад только в TV.

| Как храните склад | Что сделать |
|-------------------|-------------|
| `msProductData.remains` | Ничего: работает из коробки |
| `ms2_product_remains` | Нужен пакет 0.1.1+: при `Data.remains = 0` он читает таблицу Remains |
| Только TV | Пока не поддерживается. Пишите остаток в `remains` или в таблицу Remains, либо дождитесь настройки `stock_tv` (её ещё нет) |

## Проверка

```bash
# Успех: HTTP 200, тело {"items":[...]}
curl -sS -X POST "$BASE/api/v1/checkout/basket/check" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"items\":[{\"offer_id\":$OFFER,\"count\":1}]}"
```

Пример успешного фрагмента ответа (цены в рублях):

```json
{
  "items": [
    {
      "id": "42",
      "name": "Товар",
      "regular_price": 1999,
      "decimal_regular_price": "1999.00",
      "final_price": 1799,
      "decimal_final_price": "1799.00",
      "warehouses": [
        { "id": "main", "available_quantity": 5 }
      ],
      "dimensions": { "weight": 500 },
      "characteristics": [],
      "variations": []
    }
  ]
}
```

У item нет полей `available`, `price`, `valid` и `currency`. Цены: `final_price` и `regular_price` — целые рубли (floor), `decimal_*` — строки с копейками. Остаток — `warehouses[].available_quantity` (склад минус активный резерв). Корень ответа содержит только `items`.

При нехватке остатка или отсутствии товара ответ 422 `{"error":"Basket validation failed"}`. Коды `PRODUCT_NOT_FOUND` и `INSUFFICIENT_STOCK` с числом доступного пишутся в лог пакета. В менеджере MS2 сравните остаток каталога с логом. Если на витрине «есть», а check падает, смотрите TV / Remains / поле Data.

См. также [Устранение неисправностей](troubleshooting) (`BASKET_CHECK_FAILED`).
