---
title: Системные настройки
description: Все 42 ключа namespace ms3dellin для API, доставки, терминалов, карты, веса, страховки и журнала
---

# Системные настройки

Namespace: **`ms3dellin`**. Ключ в БД: `ms3dellin_<name>`. Пакет создаёт **42** настройки.

Путь в менеджере: **Системные настройки** → пространство имён `ms3dellin` (или **Extras → Деловые линии → Системные настройки**).

![Настройки ms3dellin в менеджере](/components/ms3dellin/screenshots/system-settings-ms3dellin.png)

## Общее

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_delivery_id` | textfield | _(пусто)_ | ID способов доставки MS3 через запятую. Пустое значение: авторежим, все доставки с классом `DellinDelivery`. Если таких нет, виджет работает при любой доставке. |
| `ms3dellin_arrival_kladr_field` | textfield | `dellin_kladr` | Поле адреса или заказа с кодом пункта назначения (6 цифр индекса или КЛАДР 11–25). Если пусто, используется `dellin_kladr`. |
| `ms3dellin_log_enabled` | combo-boolean | `0` | Писать запросы калькулятора в `core/cache/ms3dellin_requests.log`. В записи пароль, `appKey` / `appkey` и `sessionID` заменяются на `***`. В CMP старые строки журнала тоже маскируются. Вебхуки в журнал не попадают. |
| `ms3dellin_cache_ttl` | numberfield | `3600` | TTL файлового кэша результатов (секунды): расчёт тарифов, списки терминалов, КЛАДР. |

## Подключение к API

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_derival_point` | textfield | _(пусто)_ | **Обязательно.** Пункт отгрузки для калькулятора: 6-значный индекс или КЛАДР НП (11–25 цифр). Справочники: [dev.dellin.ru](https://dev.dellin.ru/). |
| `ms3dellin_api_mode` | textfield | `public_v1` | `public_v1`: публичный калькулятор v1 + **app_key**. `session_v2`: авторизация по **логину/паролю** + **app_key**, расчёт через v2 API. Неизвестное значение нормализует пакет в `public_v1` с предупреждением. |
| `ms3dellin_app_key` | text-password | _(пусто)_ | Ключ приложения из ЛК. Для `public_v1` — публичный калькулятор. Для `session_v2` — передаётся в authorize (`appKey`/`appkey`). |
| `ms3dellin_login` | textfield | _(пусто)_ | Логин API для `session_v2`. |
| `ms3dellin_password` | text-password | _(пусто)_ | Пароль API для `session_v2`. |
| `ms3dellin_api_base_url` | textfield | `https://api.dellin.ru/v2` | Базовый URL API v2. |
| `ms3dellin_calculator_public_url` | textfield | `https://api.dellin.ru/v1/public/calculator.json` | URL публичного калькулятора v1. |
| `ms3dellin_authorize_url` | textfield | _(пусто)_ | Свой URL authorize. Пусто: `{api_base}/authorize.json` → `v1/customers/login.json` → `v3/auth/login.json`. |
| `ms3dellin_calculator_session_url` | textfield | _(пусто)_ | Свой URL калькулятора для сессии. Пусто: `{api_base}/calculator.json`. |
| `ms3dellin_session_cache_ttl` | numberfield | `3300` | TTL кэша sessionID (секунды) для `session_v2`. |

## Вес и габариты

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_default_weight` | numberfield | `1000` | Вес в граммах, если в корзине нет веса. |
| `ms3dellin_weight_coefficient` | textfield | `1` | Множитель веса корзины, товара и заказа (например `1000`, если вес хранится в кг). |
| `ms3dellin_cart_weight_unit` | textfield | `kg` | Единица веса корзины MiniShop3: `g` или `kg` (любое другое значение считается `kg`). В API Dellin вес уходит в килограммах. При новой установке — `kg`; обновление сохранённое значение не меняет. Если вес корзины в граммах, укажите `g` вручную. `ms3dellin_default_weight` задаётся в граммах. |
| `ms3dellin_dimensions_enabled` | combo-boolean | `1` | Передавать в расчёт длину, ширину и высоту (см). |
| `ms3dellin_default_length` | numberfield | `30` | Длина по умолчанию (см). |
| `ms3dellin_default_width` | numberfield | `20` | Ширина по умолчанию (см). |
| `ms3dellin_default_height` | numberfield | `10` | Высота по умолчанию (см). |
| `ms3dellin_product_length_key` | textfield | _(пусто)_ | Поле товара (`msProductData`) для длины. Пусто: `length`. |
| `ms3dellin_product_width_key` | textfield | _(пусто)_ | Поле товара для ширины. Пусто: `width`. |
| `ms3dellin_product_height_key` | textfield | _(пусто)_ | Поле товара для высоты. Пусто: `height`. |
| `ms3dellin_default_volume_m3` | textfield | `0.02` | Объём по умолчанию (м³), если объём не выводится из габаритов. |

Пакет агрегирует габариты позиций по корзине (см. `include/cart.php`).

## Страховка

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_insurance_enabled` | combo-boolean | `0` | При `1` и стоимости корзины больше нуля пакет передаёт в запрос объявленную стоимость (`statedPrice`): стоимость корзины в рублях с округлением до копеек. |

## Карта КЛАДР (опционально)

Клик или перетаскивание метки подставляет **КЛАДР** в поле прибытия (`dellin_kladr` / `&kladrSelector`). Добавьте чанк **`tplDellinMap`** в форму заказа внутри `.ms3dellin__wrapper`. Карта в браузере: Яндекс.Карты 2.1. Обратное геокодирование на сервере (`geocode_coords`): Яндекс Геокодер, при необходимости DaData.

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_map_enabled` | combo-boolean | `0` | Включить блок карты и действие коннектора `geocode_coords`. |
| `ms3dellin_yandex_map_api_key` | text-password | _(пусто)_ | **Обязателен для загрузки карты в браузере.** Серверный геокодер может использовать этот ключ или отдельный ключ геокодера. |
| `ms3dellin_yandex_geocoder_api_key` | text-password | _(пусто)_ | Отдельный ключ для серверного запроса к геокодеру Яндекса (необязательно). |
| `ms3dellin_dadata_token` | text-password | _(пусто)_ | Если Яндекс не вернул КЛАДР, используется [DaData geolocate](https://dadata.ru/api/geolocate/) (необязательно). |
| `ms3dellin_map_default_lat` | textfield | `55.7558` | Центр карты при открытии (широта, десятичные градусы). |
| `ms3dellin_map_default_lon` | textfield | `37.6173` | Центр карты при открытии (долгота, десятичные градусы). |
| `ms3dellin_map_zoom` | numberfield | `10` | Масштаб. Сниппет ограничивает значение: меньше 1 → 10, больше 19 → 19. |
| `ms3dellin_map_height_rem` | numberfield | `18` | Высота контейнера карты в `rem`. Значение меньше 8 заменяется на 18. |

Без ключа `ms3dellin_yandex_map_api_key` сниппет `ms3Dellin` не подключает `dellin-map.js`. Параметр сниппета `&map=1|0` принудительно включает или выключает карту на странице.

Кэш успешного геокодирования по паре координат: **180 секунд** (ключ `geocoord_<md5>`).

## Терминалы Dellin

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_terminal_ui_enabled` | combo-boolean | `1` | Подключать `dellin-terminals.js` на чекауте (селекты терминалов и карта). Пакет подключает скрипт независимо от выбранной доставки. Блок терминалов виден только для доставок Dellin. |
| `ms3dellin_arrival_terminal_field` | textfield | `dellin_arrival_terminal_id` | Имя поля ID терминала назначения в форме заказа. |
| `ms3dellin_derival_terminal_field` | textfield | `dellin_derival_terminal_id` | Имя поля ID терминала отправления. |
| `ms3dellin_terminals_map_url` | textfield | `https://dev.dellin.ru/api/terminals/map/` | Базовый URL iframe карты терминалов. |
| `ms3dellin_terminals_api_url` | textfield | `https://api.dellin.ru/v3/public/terminals.json` | URL официального API списка терминалов v3. |
| `ms3dellin_hide_kladr_map_for_terminal_delivery` | combo-boolean | `1` | Скрывать блок карты КЛАДР (`tplDellinMap`) при выбранной доставке с терминальным `dellin_mode`, чтобы не дублировать карты. |
| `ms3dellin_terminal_persist_enabled` | combo-boolean | `1` | Плагин **ms3Dellin Order terminals** сохраняет выбранные терминалы из сессии в адрес заказа при `msOnCreateOrder`. Плагин регистрирует событие `msOnUpdateOrder` для старых сборок MS3, но MS3 1.15 его не вызывает. |

## Автоподстановка КЛАДР (mxDadata)

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `ms3dellin_resolve_kladr_mxdadata` | combo-boolean | `0` | При `1` на чекауте после ввода **города** и **6-значного индекса** виджет запрашивает подсказку адреса DaData через пакет **mxDadata** (`SuggestService`). Затем подставляет **КЛАДР НП** в поле `dellin_kladr` и пересчитывает тарифы. Токен DaData задаётся только в mxDadata (`mxdadata_api_token`). ms3Dellin не вызывает DaData отдельно. Пакет mxDadata должен быть установлен, включён (`mxdadata_enabled`) и иметь непустой токен. |

В сниппете **ms3Dellin** настройку можно переопределить: `&resolveKladrMxDadata=1|0` (приоритет над настройкой). Параметр `&resolveKladrDebounceMs=` задаёт задержку в мс (не меньше 200), по умолчанию 500. Отдельной системной настройки для задержки нет.

## Синхронизация доставок

При установке или обновлении `resolver_settings.php` вызывает `ms3dellin_sync_delivery_methods($modx)` и `ms3dellin_sync_delivery_logos($modx)`.

`ms3dellin_sync_delivery_methods()` работает идемпотентно:

- для доставки с известным `dellin_mode` исправляет `properties`, пустой или чужой `class`, пустой `logo`;
- если доставки с режимом нет, но есть доставка с тем же названием и классом `DellinDelivery`, проставляет ей `dellin_mode`;
- создаёт недостающие `msDelivery` с классом `ms3dellin\Delivery\DellinDelivery`, `active = 0` (выключенными), `price = 0`, `free_delivery_amount = 0`, `properties` из значений по умолчанию и `dellin_mode`, `validation_rules` по режиму;
- не перезаписывает пользовательские поля, названия и `validation_rules` существующих доставок.

Таблица четырёх режимов и названий: [Способы доставки при установке](index#sposoby-dostavki-pri-ustanovke).

Ручной запуск синхронизации:

```php
require $modx->getOption('core_path') . 'components/ms3dellin/include/helpers.php';
return ms3dellin_sync_delivery_methods($modx);
```

На чекауте покупатель выбирает **одну** из четырёх доставок. По `delivery_id` функция `ms3dellin_get_door_flags_for_delivery($modx, $deliveryId)` возвращает флаги `derivalDoor` / `arrivalDoor` (`['derivalDoor' => bool, 'arrivalDoor' => bool]`). Для неизвестной или несуществующей доставки оба флага равны `true`.

### Логотип доставки

`ms3dellin_sync_delivery_logos()` проставляет URL `assets/components/ms3dellin/img/dellin-logo.svg`, если у доставки с классом `DellinDelivery` поле `logo` пустое или содержит старый путь пакета (например `assets/components/ms3dellin3/...`). Свой логотип пользователя не трогает.

```php
require $modx->getOption('core_path') . 'components/ms3dellin/include/helpers.php';
return ms3dellin_sync_delivery_logos($modx);
```

## Сравнение `public_v1` и `session_v2`

| Параметр | `public_v1` | `session_v2` |
| --- | --- | --- |
| Авторизация | Только `app_key` в заголовке/параметре | `login` + `password` → authorize → `sessionID` (app_key тоже передаётся) |
| Кэш сессии | Не нужен | `ms3dellin_session_cache_ttl` (по умолчанию 3300 с) |
| URL калькулятора | `ms3dellin_calculator_public_url` (v1) | `ms3dellin_calculator_session_url` или `{api_base}/calculator.json` |
| Тарифы | Публичные | Договорные, для клиента API |
| Вебхуки | Работают одинаково | Работают одинаково |

Начните с `public_v1`. Если тарифов нет или нужны договорные цены, переключитесь на `session_v2` (требуется учётная запись API). Без логина и пароля пакет переводит `session_v2` на `public_v1` и пишет предупреждение в журнал MODX.

## Устаревшие настройки после обновления

При установке или обновлении `resolver_settings.php`:

- переносит старые ключи с точкой `ms3dellin.*` → `ms3dellin_*` (например `ms3dellin.core_path`);
- удаляет устаревшие ключи Leaflet/OSM: `ms3dellin_map_tile_url`, `ms3dellin_osm_tile_url`, `ms3dellin_map_osm_attribution`, `ms3dellin_map_osm_layer`, `ms3dellin_leaflet_css_url`, `ms3dellin_leaflet_js_url`, `ms3dellin_map_provider`, `ms3dellin_map_engine` и их варианты с точкой;
- удаляет любые ключи `ms3dellin*` с `leaflet` или `openstreetmap` в имени;
- исправляет `xtype=list` на `textfield` у `ms3dellin_api_mode` и `ms3dellin_cart_weight_unit` (MODX 3 не поддерживает `list` для системных настроек);
- заполняет официальные URL API, только если поле пустое;
- создаёт недостающие настройки из транспорта.

После обновления проверьте **Системные настройки** с фильтром `ms3dellin`.

## События MODX

| Событие | Параметры | Описание |
| --- | --- | --- |
| `ms3DellinOnBeforeRequest` | `modx`, `request` (`stdClass` с полем `body`), `endpoint` (`calculator`) | Правка тела запроса калькулятора перед отправкой: можно изменить `$request->body`. |
| `ms3DellinOnAfterRequest` | `modx`, `endpoint` (`calculator`), `response` | Обработка ответа калькулятора. |
| `ms3DellinOnAfterGeocode` | `modx`, `lat`, `lon`, `result` (`success`, `kladr`, `formatted`, `source`, `message`) | После обратного геокодирования координат для карты. Событие вызывается и при неудаче (`message: no_kladr`, `source: ''`). |
