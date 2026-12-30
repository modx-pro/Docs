---
title: Чекаут и сниппеты
description: Подключение ms3Dellin, чанков, событий и JS API на странице оформления заказа MiniShop3
---

# Чекаут и сниппеты

Сниппет **`ms3Dellin`** и набор чанков внутри обёртки `.ms3dellin__wrapper` (или атрибута `data-msdl-widget`) подключают виджет расчёта «Деловыми линиями».

![Виджет ms3Dellin на чекауте: тариф, стоимость и срок доставки, сводка по терминалу](/components/ms3dellin/screenshots/checkout-widget.png)

## Быстрый пример

В чанк [`tpl.msOrder`](/components/minishop3/frontend/order) **после блока выбора доставки** добавьте:

::: code-group

```modx
[[!ms3Dellin]]
<div class="ms3dellin__wrapper" data-msdl-widget>
    [[$tplDellinStatus]]
    [[$tplDellinMethods]]
</div>
```

```fenom
{'ms3Dellin' | snippet}
<div class="ms3dellin__wrapper" data-msdl-widget>
    {'tplDellinStatus' | chunk}
    {'tplDellinMethods' | chunk}
</div>
```

:::

Обёртка обязательна: `dellin.js` показывает и скрывает её при смене способа доставки. Сниппет `ms3Dellin` вызывают **один раз** на странице.

## Сниппет ms3Dellin

Подключает CSS, JavaScript, **`window.ms3DellinConfig`** и **`window.msdlLexicon`** (переводы интерфейса для JS).

### Параметры

| Параметр | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `connectorUrl` | string | URL коннектора пакета | URL AJAX-коннектора. По умолчанию `{assets_url}/components/ms3dellin/connector.php`. |
| `kladrSelector` | string | автопоиск | CSS-селектор поля **КЛАДР** получателя. |
| `indexSelector` | string | — | CSS-селектор поля **индекса**. Используется только если `kladrSelector` пуст. |
| `postalSelector` | string | — | CSS-селектор поля **индекса** для автоподстановки КЛАДР через mxDadata. |
| `derivalCity` | string | — | Город отправления: JS передаёт его серверу как `arrival_city` для списка терминалов отправления. |
| `map` | string | из `ms3dellin_map_enabled` | `1`/`true` включает карту КЛАДР, `0`/`false` выключает. |
| `geoLocation2` | string | — | `1` добавляет город и координаты из службы GeoLocation2 в конфиг виджета. |
| `geoLocation2MapCenter` | string | — | `1` задаёт центром карты координаты из GeoLocation2. |
| `arrivalCitySelector` | string | — | CSS-селектор поля города прибытия (для фильтра терминалов). |
| `terminalsRequireArrivalCity` | string | `0` | `1` не запрашивает терминалы прибытия, пока не заполнено поле города. На селект отправления не влияет. |
| `resolveKladrMxDadata` | string | из настройки | `1`/`0` включает или выключает автоподстановку КЛАДР через mxDadata (приоритет над настройкой). |
| `resolveKladrDebounceMs` | string | `500` (JS) | Задержка в мс для автоподстановки КЛАДР. Значение меньше 200 скрипт поднимает до 200. |
| `debug` | string | — | `1`/`true`/`yes` включает отладочный вывод. Также работает GET-параметр `msdl_debug=1`. |

### Автопоиск поля КЛАДР (по приоритету)

1. `config.kladrSelector` (параметр сниппета).
2. `config.indexSelector`, если `kladrSelector` пуст.
3. Поле индекса (`postalSelector` или index-поля MS3), если в нём 6 цифр.
4. Поля MS3 КЛАДР: `dellin_kladr`, `order[data][dellin_kladr]`.
5. Узел `[data-msdl-kladr]`.
6. Index-поля MS3.

### Скрипты и конфиг на странице

```html
<link rel="stylesheet" href="/assets/components/ms3dellin/css/dellin.css?v=...">
<script>window.msdlLexicon={"ms3dellin_calculating":"Рассчитываем стоимость доставки...",...};</script>
<script>window.ms3DellinConfig={"connectorUrl":"/assets/components/ms3dellin/connector.php","deliveryIds":[...],"deliveryIdsSource":"auto",...};</script>
<script src="/assets/components/ms3dellin/js/dellin.js?v=..." defer></script>
<script src="/assets/components/ms3dellin/js/dellin-checkout-summary.js?v=..." defer></script>
```

Условия подключения:

- Сниппет подключает скрипты `dellin.js` и `dellin-checkout-summary.js` всегда.
- Сниппет подключает `dellin-map.js`, только если `config.mapEnabled = true` (карта включена, задан `ms3dellin_yandex_map_api_key` и КЛАДР-карта не скрыта терминальным режимом).
- Сниппет подключает `dellin-terminals.js` при `ms3dellin_terminal_ui_enabled = 1` независимо от выбранной доставки (блок терминалов виден только для доставок Dellin).

Версия в `?v=` берётся из `full_version` MODX или максимального `mtime` файлов пакета.

Основные ключи `window.ms3DellinConfig`: `connectorUrl`, `deliveryIds`, `deliveryIdsSource` (`setting` / `auto` / `any`), `deliveryMethods`, `debug`, `mapEnabled`, `yandexMapApiKey`, `mapDefaultCenter`, `mapZoom`, `mapHeightRem`, `terminalFlowDeliveryIds`, `hideKladrMapForTerminalDelivery`, `terminalUiEnabled`, `terminalsMapUrl`, `terminalArrivalField`, `terminalDerivalField`, `derivalPoint`, `derivalCity`, `dellinAppKey`, `apiMode`, `terminalsRequireArrivalCity`, `resolveKladrMxDadata` и опциональные `resolveKladrDebounceMs`, `postalSelector`, `arrivalCitySelector`, `kladrSelector`, `indexSelector`.

## Чанки

### tplDellinStatus: контейнер статуса

```html
<div class="ms3dellin__status" role="status" aria-live="polite" aria-atomic="true"></div>
```

Текст загрузки, ошибки и итога пишет `dellin.js`.

::: code-group

```modx
[[$tplDellinStatus]]
```

```fenom
{'tplDellinStatus' | chunk}
```

:::

### tplDellinMethods: список методов

```html
<fieldset class="ms3dellin__methods">
    <legend class="ms3dellin__visually-hidden">Выберите способ доставки</legend>
    <div class="ms3dellin__methods-list"></div>
</fieldset>
```

Радиокнопки и цены рисует `dellin.js` в `.ms3dellin__methods-list`.

::: code-group

```modx
[[$tplDellinMethods]]
```

```fenom
{'tplDellinMethods' | chunk}
```

:::

### tplDellinMap: карта КЛАДР (опционально)

Корень `.ms3dellin__map-section` с атрибутом `data-msdl-map-section` и изначально `hidden`. Внутри подсказка `[data-msdl-map-hint]`, контейнер карты `.ms3dellin__map[role=application]` и правовая подпись `[data-msdl-map-legal]`.

Карта активна при `ms3dellin_map_enabled` и ключе `ms3dellin_yandex_map_api_key`. Положите чанк **внутри** `.ms3dellin__wrapper`.

::: code-group

```modx
[[$tplDellinMap]]
```

```fenom
{'tplDellinMap' | chunk}
```

:::

При выбранной доставке с терминальным `dellin_mode` `dellin.js` скрывает секцию, если включено `ms3dellin_hide_kladr_map_for_terminal_delivery`.

### tplDellinTerminalSelectForm: селекты терминалов в форме заказа

Выводите **в форме заказа** (обычно `tpl.msOrder`). Чанк выводит оба скрытых поля и оба селекта (прибытие и отправление). Видимость селектов переключает `dellin-terminals.js` по `data-terminal-mode`:

- корень `.ms3dellin__terminals.ms3dellin__terminals-form[data-msdl-dellin-only="1"][hidden]`;
- скрытые `input` `#msdlHiddenArrivalTerminalId[data-msdl-hidden-terminal="arrival"]` и `#msdlHiddenDerivalTerminalId[data-msdl-hidden-terminal="derival"]` с именами из `ms3dellin_arrival_terminal_field` / `ms3dellin_derival_terminal_field`;
- заголовок `#msdlDeliveryTerminalHeading`, подсказка, ошибка `#msdlDeliveryTerminalError[data-msdl-terminal-error][role=alert][aria-live=assertive][hidden]`;
- `#msdlDeliveryTerminalSelect[data-msdl-terminal-select="arrival"]` в обёртке `[data-msdl-terminal-select-wrap="arrival"]`;
- `#msdlDeliveryDerivalTerminalSelect[data-msdl-terminal-select="derival"]` в обёртке `[data-msdl-terminal-select-wrap="derival"]` (изначально `hidden`).

Полная сборка с терминалами: [Терминалы и карта](terminals#polnaya-sborka-s-terminalami).

::: code-group

```modx
[[$tplDellinTerminalSelectForm]]
```

```fenom
{'tplDellinTerminalSelectForm' | chunk}
```

:::

### tplDellinTerminalMapBlock: карта терминала и подпись

Выводите **внутри виджета**. Корень `[data-ms3dellin-terminals="1"]` с `data-terminal-mode`, `data-msdl-terminal-select-ref="#msdlDeliveryTerminalSelect"` и `data-msdl-terminal-error-ref="#msdlDeliveryTerminalError"`. Внутри: `[data-msdl-terminal-info]`, `iframe[data-msdl-terminal-map]` (`title="Dellin terminals map"`, `loading="lazy"`, `referrerpolicy="strict-origin-when-cross-origin"`) и скрытая ссылка `[data-msdl-terminal-map-external][hidden]` → `a[data-msdl-terminal-map-external-link][target=_blank][rel=noopener noreferrer]`.

::: code-group

```modx
[[$tplDellinTerminalMapBlock]]
```

```fenom
{'tplDellinTerminalMapBlock' | chunk}
```

:::

### tplDellinCheckoutSummary: сводка «доставка / терминал» (опционально)

Корень `[data-msdl-checkout-summary="1"]` с двумя секциями: «Доставка» (`ms3dellin_checkout_delivery_section`) и «Терминал» (`ms3dellin_checkout_terminal_section`). Значения подставляются в `[data-msdl-delivery-summary-cost]`, `[data-msdl-delivery-summary-period]`, `[data-msdl-terminal-summary-name]`, `[data-msdl-terminal-summary-address]` и строку города `[data-msdl-terminal-summary-city-row]` / `[data-msdl-terminal-summary-city]`.

Разместите **внутри той же формы**, что и виджет (перед `tplDellinMethods`).

::: code-group

```modx
[[$tplDellinCheckoutSummary]]
```

```fenom
{'tplDellinCheckoutSummary' | chunk}
```

:::

## Базовая сборка (Fenom)

```html
<form class="ms3_order_form" method="post">
    {* ... адрес, доставка ... *}
</form>
<div class="ms3dellin__wrapper" data-msdl-widget>
    {'ms3Dellin' | snippet}
    {'tplDellinStatus' | chunk}
    {'tplDellinMap' | chunk}
    {'tplDellinCheckoutSummary' | chunk}
    {'tplDellinMethods' | chunk}
</div>
```

**Порядок чанков в виджете:** status → map → checkout summary → methods. Терминальные чанки (`tplDellinTerminalSelectForm`, `tplDellinTerminalMapBlock`) описаны в [Терминалах](terminals).

## Удалённые элементы (1.2.0)

Не используйте в новых интеграциях (история изменений пакета подтверждает это):

- сниппет **`msdlLexiconScript`**: лексикон выводит **`ms3Dellin`**;
- чанк **`tplDellinTerminalBlock`**: заменён парой **`tplDellinTerminalSelectForm`** + **`tplDellinTerminalMapBlock`**;
- действие коннектора **`get_methods`**: методы приходят в ответе **`calculate`**;
- Leaflet/OSM на карте терминалов: карта терминалов теперь iframe Dellin;
- автоматическую миграцию устаревшей доставки и блок **`ms3dellin3`** в resolver.

## Дополнительные сниппеты

| Сниппет | Назначение | Параметры |
| --- | --- | --- |
| `ms3Dellin.Order` | Выполняет цепочку сниппетов оформления по порядку и собирает вывод. | `elements` (имена через запятую), `pointName` (кладётся в сессию `ms3dellin_point_name`) |
| `ms3Dellin.Product.cost` | Примерный расчёт для карточки товара. | `product`, `delivery`, `arrival_kladr`, `pointName`, `weight`, `price`, `tpl` |

`ms3Dellin.Product.cost`: если `weight` пуст, сниппет берёт вес товара из `msProductData.weight` × `ms3dellin_weight_coefficient`, иначе `ms3dellin_default_weight`. `price` — стоимость товара в копейках. При невалидном КЛАДР или пустом списке тарифов сниппет возвращает пустую строку. Без `tpl` возвращает только `cost` первого тарифа, с `tpl` отдаёт чанк с полями `name`, `cost`, `min_days`, `max_days`.

## Интеграция с ms3Hooks

`dellin.js` регистрирует хук `afterAddOrder` в MiniShop3 (`bindMs3AfterAddOrderHook`). Пересчёт запускается при изменении:

- поля КЛАДР (`dellin_kladr`, `order[data][dellin_kladr]`, узел с `data-msdl-kladr`);
- `city` — город;
- `index` / почтового индекса;
- `delivery` — способ доставки (также событие `ms3:order:delivery-change`).

Дополнительно слушаются DOM-события `input`/`change` и радиокнопки `.ms3dellin__method-input`. При старте скрипт ищет форму с повторами через `[0, 200, 600]` мс.

Если `ms3Hooks` недоступен (своя форма), вызывайте пересчёт вручную:

```javascript
document.querySelector('#my-kladr').addEventListener('change', function() {
    window.ms3Dellin.recalculate();
});
```

## События JavaScript

| Событие | `detail` | Когда |
| --- | --- | --- |
| `ms3dellin:calculated` | `methods`, `emptyReason`, `message` | После ответа `calculate`. При ошибке `methods: []`. |
| `ms3dellin:kladr-resolved` | `kladr`, `source: 'mxdadata'` | После успешной автоподстановки КЛАДР. |
| `ms3dellin:method-selected` | `code` | После `select_method`. |
| `ms3dellin:terminal-mode-synced` | `mode` (`both` / `derival` / `arrival`), `deliveryId` | После переключения режима терминалов. |
| `ms3dellin:terminal-changed` | `id`, `name`, `address`, `city`, `lat`, `lon` | При выборе терминала в селекте. |

События `ms3dellin:error` нет: ошибки приходят в `ms3dellin:calculated` (`methods: []`, `message`) и в тексте статуса.

Подписка:

```javascript
document.addEventListener('ms3dellin:calculated', e => console.log('calculated', e.detail));
document.addEventListener('ms3dellin:terminal-changed', e => console.log('terminal', e.detail));
```

## Программный доступ (JavaScript API)

Объект `window.ms3Dellin` доступен глобально:

| Метод | Назначение |
| --- | --- |
| `recalculate()` | Пересчитать тарифы (POST `calculate`). |
| `selectMethod(code)` | Выбрать метод по коду (POST `select_method`). |
| `getLexicon(key)` | Перевод из `window.msdlLexicon`. |
| `getArrivalKladr()` / `getArrivalCity()` | Текущий КЛАДР/город прибытия из полей. |
| `getSelectedDeliveryId()` | ID выбранной доставки MS3. |
| `isActive()` | Показывать ли виджет для текущей доставки. |
| `handleDeliveryChange()` | Обработать смену доставки (сброс терминалов и сессии при переходе). |
| `updateTerminalUiVisibility()` | Показать/скрыть терминальный блок по режиму. |
| `showWidget()` / `hideWidget()` | Показать или скрыть виджет. `hideWidget()` вызывает очистку сессии. |
| `clearDellinCheckoutSession()` | Очистить метод и терминалы в сессии и интерфейсе. |
| `refreshAfterKladrInput()` | Пересчёт после изменения КЛАДР. |
| `scheduleResolveKladrFromCityAndPostal()` / `runResolveKladrFromCityAndPostal()` | Запланировать или сразу выполнить автоподстановку КЛАДР. |

```javascript
// Принудительный пересчёт
await window.ms3Dellin.recalculate();

// Программный выбор метода (code из ответа calculate)
await window.ms3Dellin.selectMethod('dellin');

// Получение перевода
const text = window.ms3Dellin.getLexicon('ms3dellin_calculating');
```

## Очистка сессии: clear_checkout

Действие коннектора `clear_checkout` (без параметров) сбрасывает в сессии выбранный метод, ID терминалов и КЛАДР населённого пункта прибытия. `dellin.js` вызывает его при смене доставки (`hideWidget()` / `handleDeliveryChange()`). Его можно вызвать и вручную через `window.ms3Dellin.clearDellinCheckoutSession()`.

## Блокировка заказа без тарифа

Если расчёт не вернул тариф с положительной стоимостью, `dellin.js` показывает в строке статуса текст `ms3dellin_error_cost_not_calculated`. Серверный плагин **ms3Dellin Delivery** останавливает оформление: на витрине — событием `msOnSubmitOrder`, в менеджере — `msOnBeforeMgrCreateOrder`. Причина и шаги проверки — в [FAQ](faq#order-blocked).

## Программный расчёт стоимости (PHP)

```php
require $modx->getOption('core_path') . 'components/ms3dellin/include/helpers.php';

$rates = ms3dellin_calculate_tariff(
    $modx,
    '78000000000',  // КЛАДР прибытия
    1500,           // вес в граммах
    0,              // стоимость корзины в копейках (для страховки)
    [
        'derival' => '77000000000',                       // КЛАДР отправления (опц.)
        'dimensions' => ['length' => 30, 'width' => 20, 'height' => 15], // см
        'delivery_id' => 15,                              // ID доставки MS3 (опц.)
        'terminal_ids' => ['derival' => 123, 'arrival' => 456], // ID терминалов (опц.)
        'arrival_postal_fallback' => '190000',             // запасной индекс (опц.)
    ]
);

foreach ($rates as $rate) {
    echo $rate['name'] . ': ' . $rate['cost'] . ' руб., ' . $rate['time_label'] . PHP_EOL;
}
```

Функция возвращает массив тарифов (каждый с полями `code`, `name`, `cost`, `min_days`, `max_days`, `time_label`), а не `{success, methods}`. Кэш использует ключ из хеша параметров + `delivery_id`.
