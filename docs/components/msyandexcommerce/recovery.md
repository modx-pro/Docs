---
title: Восстановление
description: Ремонт сайта после сломанной установки или деинсталляции msYandexCommerce
---

# Восстановление после сломанной установки

Инструкция нужна, если после неудачной установки или деинсталляции сайт уходит в 500, а пакет остался в списке «Управления пакетами», но не работает.

## Что происходит

Плагин `msyandexcommerce_bootstrap` висит на `OnMODXInit` и подключает `bootstrap.php`. В актуальной версии плагин проверяет наличие файла, но в старых сборках проверки не было: если файлы пакета удалены, а строка плагина в базе осталась, каждый запрос (фронт и админка) падает с фатальной ошибкой.

Вторая причина: xPDO при установке запоминает «уже существовавшие» объекты в `preserved.php`, поэтому при деинсталляции плагины могут не удалиться, а запись пакета остаётся в `transport_packages`.

## Вариант A: скрипт repair.php (рекомендуется)

Скрипт лежит в `core/components/msyandexcommerce/tools/repair.php`. Запускать из корня сайта, там где `core/`:

```bash
php core/components/msyandexcommerce/tools/repair.php --dry-run
php core/components/msyandexcommerce/tools/repair.php
```

`--dry-run` печатает SQL и ничего не меняет.

Флаги:

| Флаг | Действие |
| --- | --- |
| `--dry-run` | Только показать план |
| `--config=/path/to/core/config/config.inc.php` | Задать конфиг явно, если автопоиск не сработал |
| `--skip-legacy` | Не трогать записи старого пакета `ms2yandexcommerce%`. По умолчанию они удаляются |

`--include-legacy` из старых инструкций принимается, но ничего не меняет.

Скрипт по порядку:

1. Выставляет `disabled = 1` плагинам `msyandexcommerce_bootstrap` и `msyandexcommerce_manager`. После этого сайт оживает уже на следующем запросе.
2. Удаляет события и строки этих плагинов.
3. Удаляет пункт меню `msyandexcommerce`.
4. Удаляет чанк `msYandexCommerce.button` и сниппет `msYandexCommerceButton`, только если на них не ссылаются шаблоны, страницы или значения TV. Иначе пишет, сколько ссылок нашёл: сначала уберите вызовы.
5. Удаляет записи пакета `msyandexcommerce%` и `ms2yandexcommerce%` из `transport_packages` (регистронезависимо, с учётом `package_name`, если колонка есть).
6. Очищает файлы кэша MODX, кроме `core/cache/logs/`, `.htaccess` и `index.*`.

## Вариант B: только SQL

Если скрипта в вашей версии пакета нет: замените `modx_` на префикс таблиц и **сначала отключите плагин**, иначе админка может не открыться.

```sql
UPDATE `modx_site_plugins`
SET disabled = 1
WHERE name IN ('msyandexcommerce_bootstrap', 'msyandexcommerce_manager');

DELETE e FROM `modx_site_plugin_events` e
INNER JOIN `modx_site_plugins` p ON p.id = e.pluginid
WHERE p.name IN ('msyandexcommerce_bootstrap', 'msyandexcommerce_manager');

DELETE FROM `modx_site_plugins`
WHERE name IN ('msyandexcommerce_bootstrap', 'msyandexcommerce_manager');

DELETE FROM `modx_menus`
WHERE `text` = 'msyandexcommerce' AND `namespace` = 'msyandexcommerce';

DELETE FROM `modx_transport_packages`
WHERE LOWER(signature) LIKE 'msyandexcommerce%'
   OR LOWER(signature) LIKE 'ms2yandexcommerce%';
```

Затем очистите кэш в менеджере. Чанк и сниппет кнопки удаляйте только после проверки, что шаблоны их не вызывают.

## Что сохраняется

Системные настройки `msyandexcommerce_*` (включая `api_token`) и таблицы `ms_yandexcommerce_*` намеренно не удаляются: чистая переустановка их подхватит. Namespace `msyandexcommerce` тоже остаётся.

Если нужно стереть и данные, сделайте это отдельно и осознанно:

```sql
DROP TABLE IF EXISTS `modx_ms_yandexcommerce_sessions`;
DROP TABLE IF EXISTS `modx_ms_yandexcommerce_requests`;
DROP TABLE IF EXISTS `modx_ms_yandexcommerce_reservations`;
DELETE FROM `modx_system_settings` WHERE `key` LIKE 'msyandexcommerce_%';
DELETE FROM `modx_namespaces` WHERE name = 'msyandexcommerce';
```

## После восстановления

1. Установите актуальную версию msYandexCommerce через **Управление пакетами**.
2. Очистите кэш.
3. Проверьте, что оба плагина включены: `msyandexcommerce_bootstrap` на `OnMODXInit`, `msyandexcommerce_manager` на `msOnManagerCustomCssJs`.
4. `GET …/assets/components/msyandexcommerce/api.php/health` должен вернуть `{"status":"ok"}`.
5. Откройте заказ в miniShop2 и проверьте поиск по номеру Яндекса.

Если сайт снова уходит в 500, смотрите `core/cache/logs/` и `msyandexcommerce.log`.
