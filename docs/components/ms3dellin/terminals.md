---
title: Терминалы и карта
description: Селекты терминалов Dellin, iframe карты, действия коннектора и скрытие карты КЛАДР
---

# Терминалы и карта

На чекауте доступны терминалы «Деловых линий»: выбор терминала прибытия и отправления, официальный iframe карты и синхронизация с полями заказа.

## Как это работает

1. У доставки в `properties` есть `dellin_mode` с участием терминала: `door_terminal`, `terminal_door` или `terminal_terminal`.
2. Форма заказа содержит `tplDellinTerminalSelectForm`: скрытые поля ID терминалов и два селекта.
3. `dellin-terminals.js` переключает видимость селектов по `data-terminal-mode` (`both`, `arrival`, `derival`) и заполняет их.
4. Для селекта прибытия скрипт берёт КЛАДР со страницы (поле КЛАДР или индекс). Для селекта отправления скрипт использует `ms3dellin_derival_point`, а город отправления передаёт параметром `&derivalCity`.
5. При вводе валидной точки скрипт вызывает коннектор **`get_terminals`** с параметрами `arrival_kladr` и `arrival_city`. Сервер фильтрует список по городу (по границам слов, «Омск» не совпадает с «Томск») и по префиксу КЛАДР.
6. При выборе терминала скрипт отправляет ID и КЛАДР населённого пункта в `set_terminal_selection`, обновляет скрытые поля `window._ms3DellinTerminalIds` / `window._ms3DellinArrivalSettlementKladr` и запускает пересчёт тарифа.
7. При оформлении заказа плагин **ms3Dellin Order terminals** сохраняет выбор из сессии в `properties` заказа и адреса (`msOnCreateOrder`).

![Селект терминала получения в форме заказа](/components/ms3dellin/screenshots/terminals-selects.png)

Скрипт перезапрашивает списки терминалов при изменении поля `dellin_kladr` / `order[data][dellin_kladr]`, города, индекса и после события `ms3dellin:terminal-mode-synced`.

## Настройки

Все ключи терминалов (`ms3dellin_terminal_ui_enabled`, `ms3dellin_arrival_terminal_field`, `ms3dellin_derival_terminal_field`, `ms3dellin_terminals_map_url`, `ms3dellin_terminals_api_url`, `ms3dellin_hide_kladr_map_for_terminal_delivery`, `ms3dellin_terminal_persist_enabled`) смотрите в [Системных настройках](settings#terminaly-dellin).

## Чанки терминалов

### tplDellinTerminalSelectForm: селекты в форме заказа

Разместите **в форме заказа** (`tpl.msOrder`). Атрибут `data-msdl-dellin-only` скрывает блок при других доставках.

::: code-group

```modx
<form class="ms3_order_form" method="post">
    {* ... поля адреса, доставка ... *}
    [[$tplDellinTerminalSelectForm]]
</form>
```

```fenom
<form class="ms3_order_form" method="post">
    {* ... поля адреса, доставка ... *}
    {'tplDellinTerminalSelectForm' | chunk}
</form>
```

:::

Чанк выводит оба селекта и оба скрытых поля. `dellin-terminals.js` показывает нужный селект по `data-terminal-mode`:

- `door_terminal` → режим `arrival`;
- `terminal_door` → режим `derival`;
- `terminal_terminal` → режим `both`.

Скрытые поля называются по `ms3dellin_arrival_terminal_field` / `ms3dellin_derival_terminal_field` (по умолчанию `dellin_arrival_terminal_id` / `dellin_derival_terminal_id`). Если настройки пусты, используются эти же имена.

### tplDellinTerminalMapBlock: карта и подпись в виджете

Разместите **внутри `.ms3dellin__wrapper`** (вместе с `tplDellinStatus`, `tplDellinMethods`).

::: code-group

```modx
<div class="ms3dellin__wrapper" data-msdl-widget>
    [[$tplDellinStatus]]
    [[$tplDellinTerminalMapBlock]]
    [[$tplDellinMethods]]
</div>
```

```fenom
<div class="ms3dellin__wrapper" data-msdl-widget>
    {'tplDellinStatus' | chunk}
    {'tplDellinTerminalMapBlock' | chunk}
    {'tplDellinMethods' | chunk}
</div>
```

:::

Чанк выводит:

- название и адрес выбранного терминала (`[data-msdl-terminal-info]`, `dellin-terminals.js` обновляет их по событию `ms3dellin:terminal-changed`);
- **iframe официальной карты Dellin** `[data-msdl-terminal-map]` (атрибуты `loading="lazy"`, `referrerpolicy="strict-origin-when-cross-origin"`);
- скрытую внешнюю ссылку `[data-msdl-terminal-map-external]` с `a[data-msdl-terminal-map-external-link]` (`target="_blank"`, `rel="noopener noreferrer"`), текст ссылки — `ms3dellin_terminals_map_open_external`.

Действие коннектора `get_terminals_map_url` возвращает URL iframe. Сервер собирает его из значений: `lang=ru`, `arrival`, при валидном значении `derival` из `ms3dellin_derival_point`, `terminalID` при выбранном терминале и `appKey`. `sessionID` личного кабинета в URL не попадает: карта открывается по `appKey` в обоих режимах API.

### tplDellinCheckoutSummary: сводка терминала

Блок терминала в сводке заполняется по событию `ms3dellin:terminal-changed`: название, адрес и город. Разметка и подключение: [Чекаут](checkout#tpldellincheckoutsummary-svodka).

## CSP для iframe Dellin

В политике контент-безопасности сайта обычно нужен `frame-src` на хост из `ms3dellin_terminals_map_url` (по умолчанию `https://dev.dellin.ru`).

```http
Content-Security-Policy: frame-src 'self' https://dev.dellin.ru;
```

## Скрытие карты КЛАДР при терминальной доставке

Настройка `ms3dellin_hide_kladr_map_for_terminal_delivery = 1` (по умолчанию):

- при выбранной доставке с терминальным `dellin_mode` (`door_terminal`, `terminal_door`, `terminal_terminal`) `dellin.js` скрывает секцию `[data-msdl-map-section]` и не вызывает загрузку карты КЛАДР;
- остаётся виджет терминалов (`tplDellinTerminalMapBlock` + селекты в форме);
- это предотвращает дублирование карт на чекауте.

Отключите настройку, если нужно показывать обе карты одновременно.

## Город отправления для терминалов отправления

Для режимов `terminal_door` и `terminal_terminal` виджет строит список терминалов отправления по `ms3dellin_derival_point`, а город отправления передаёт как `&derivalCity`:

```fenom
{'ms3Dellin' | snippet : ['derivalCity' => 'Москва']}
```

```modx
[[!ms3Dellin? &derivalCity=`Москва`]]
```

Для селекта отправления JS отправляет `config.derivalPoint` как `arrival_kladr`, а `config.derivalCity` как `arrival_city`.

## Не требовать терминалы прибытия до заполнения города

Параметр сниппета `&terminalsRequireArrivalCity=1` (по умолчанию `0`):

- при пустом поле города скрипт не отправляет запрос `get_terminals` для селекта **прибытия**;
- на селект отправления параметр не влияет;
- отдельной системной настройки нет.

Включите параметр, если список терминалов по одному индексу получается слишком длинным.

## Полная сборка с терминалами (Fenom)

```html
<form class="ms3_order_form" method="post">
    {* ... адрес, город, доставка ... *}
    {'tplDellinTerminalSelectForm' | chunk}
</form>

<div class="ms3dellin__wrapper" data-msdl-widget>
    {'ms3Dellin' | snippet}
    {'tplDellinStatus' | chunk}
    {'tplDellinMap' | chunk}
    {'tplDellinTerminalMapBlock' | chunk}
    {'tplDellinCheckoutSummary' | chunk}
    {'tplDellinMethods' | chunk}
</div>
```

## API коннектора: терминалы

Коннектор: `assets/components/ms3dellin/connector.php`. Действия витрины не требуют авторизации менеджера.

### get_terminals

| Параметр | Описание |
| --- | --- |
| `arrival_kladr` / `kladr` / `index` | Код точки прибытия: 6-значный индекс или КЛАДР 11–25 цифр. Обязателен. |
| `arrival_city` | Город для фильтра списка (опционально). |
| `ms3dellin_debug` | `1` добавляет в ответ блок `debug`. |

Ответ: `{success, message, source, data: [{id, name, address, city, lat, lon, settlement_kladr, raw}], debug?}`.

- Неверный код: `{success:false, message:'invalid_arrival_kladr', data:[]}`.
- Пустой список: `message` = `terminals_no_match_city` или `terminals_empty_or_error`.
- `debug`: `app_key_set`, `api_mode`, `message`, `source`, `hint`, опционально `terminals_attempts`.

### get_terminals_map_url

| Параметр | Описание |
| --- | --- |
| `arrival` / `arrival_kladr` / `kladr` / `index` | Код точки прибытия. Обязателен. |
| `terminal_id` | ID выбранного терминала (опционально). |

Ответ: `{success, message, url}`. Ошибки: `invalid_arrival_kladr` (пустой `url`), `no_app_key` (не задан `ms3dellin_app_key`).

### set_terminal_selection

| Параметр | Описание |
| --- | --- |
| `derival_terminal_id` | ID терминала отправления. |
| `arrival_terminal_id` | ID терминала прибытия. |
| `arrival_settlement_kladr` | КЛАДР населённого пункта прибытия. Пустая строка очищает значение. |

Ответ: `{success:true}`. Если не передан ни один из ключей терминалов: `{success:false, message:'no_terminal_fields'}`. Если ключ не передан, сервер оставляет значение из сессии.

## Остальные действия коннектора

| Действие | Параметры | Ответ |
| --- | --- | --- |
| `calculate` | `arrival_kladr` / `kladr` / `index`, `delivery_id`, ID терминалов, `arrival_postal_fallback`, `ms3dellin_debug` | `{success:true, data: [...], selected, empty_reason?, message?, debug?}` |
| `select_method` | `code` | `{success:true}` |
| `set_arrival_kladr` | `arrival_kladr` / `kladr` | `{success:true}` или `invalid_arrival_kladr` |
| `resolve_kladr` | `city`, `postal` / `index` | `{success, kladr, message, reason}` |
| `geocode_coords` | `lat`, `lon` (требует `ms3dellin_map_enabled`) | `{success, message, kladr, formatted, source}` |
| `clear_checkout` | — | `{success:true}` |

Действия менеджера (`test_calculate`, `get_log`, `clear_log`, `get_dictionary`, `clear_cache`, `order_dellin_summary`) требуют авторизации в менеджере и описаны в [Вебхуках и менеджере](integration).
