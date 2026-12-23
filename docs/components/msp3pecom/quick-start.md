---
title: Быстрый старт
description: Установка msp3Pecom, ключи API ПЭК, способ доставки и виджет на чекауте
---

# Быстрый старт

## Что нужно заранее

- MODX Revolution 3.0.3+ и MiniShop3 1.14.0-beta1+.
- PHP 8.2+.
- VueTools 1.2+ для CMP.
- Логин личного кабинета ПЭК и активный ключ API.

## Установка

1. Подключите провайдер [modstore.pro](https://modstore.pro/extras/) в **Extras → Installer → Download Extras**, если transport зашифрован. Без провайдера установка падает с `Package provider not found`.
2. Скачайте и установите **msp3Pecom** через Package Manager.
3. Очистите кэш MODX.

После установки resolver создаёт неактивный способ доставки **«ПЭК»** с классом `Ibochkarev\Msp3Pecom\Delivery\PecomDelivery`, namespace `msp3pecom`, системные настройки и фрагменты маршрутов MiniShop3. Если настройка `ms3_shipment_enabled` была пустой, resolver ставит `1`.

## Ключи и способ доставки

1. Откройте **MiniShop3 → Настройки → Способы доставки** и активируйте «ПЭК».
2. Заполните поле `properties` способа доставки (JSON) или системные настройки `msp3pecom_*`:

   ```json
   {
     "api_login": "login@example.ru",
     "api_key": "api-key-from-cabinet",
     "sender_warehouse_id": "dc6c746d-812d-11e4-bbfc-001999d8b3c5",
     "types": "3",
     "insurance": true
   }
   ```

   `properties` способа доставки приоритетнее системных настроек. Пустое значение свойства не перекрывает системную настройку.

3. `sender_warehouse_id` возьмите из ПЭК: UUID склада отправителя возвращают `/branches/all/` или `/branches/findzonebyaddress/` (поле `mainWarehouseId`).
4. Для тестового контура включите `test_mode` и оставьте `api_url` пустым: пакет подставит `https://test-kabinet.pecom.ru/preweb/api/v1/`.

Полный список ключей: [Системные настройки](settings).

## Виджет на чекауте

Вставьте сниппет внутрь формы заказа на странице оформления:

::: code-group

```modx
[[msp3pecom]]
```

```fenom
{'msp3pecom' | snippet}
```

:::

Сниппет подключает CSS/JS виджета и выводит чанк `tplMsp3pecom` с скрытыми полями `pecom_warehouse_id` и `pecom_tariff`. Покупатель выбирает отделение и тариф, виджет сохраняет выбор в черновике заказа. Подробно: [Чекаут и виджет](checkout).

## Первая проверка {#first-check}

1. Оформите тестовый заказ: выберите способ доставки «ПЭК», заполните адрес.
2. Виджет должен показать отделения и тарифы с ценой и сроком.
3. В менеджере откройте заказ → вкладку **«Отправление ПЭК»**: создайте отправление, обновите статус.
4. В **Компоненты → msp3Pecom** проверьте тестовый расчёт, справочник, журнал и кэш.
