---
title: Установка
description: Сборка transport-пакета mxHeadless, gateway и проверка
---

# Установка

Требование транспорта: MODX Revolution **3.0.0+** (`modx >= 3.0.0`) и PHP **8.1+**. README пакета указывает более строгое значение: 3.2.3+.

## Через Package Manager

### С modstore.pro

Если transport зашифрован, без провайдера установка падает с `Package provider not found`.

1. **Система → Управление пакетами → Провайдеры** → добавьте **modstore.pro**:
   - URL: `https://modstore.pro/extras/`
   - Email и API-ключ из [личного кабинета modstore.pro](https://modstore.pro/)
2. **Управление пакетами** → найдите и установите **mxHeadless**. В **Show Details** укажите провайдер **modstore.pro**.
3. **Управление → Очистить кэш**.

Создаются namespace `mxheadless`, плагин `OnHandleRequest`, меню, системные настройки, таблицы и право `mxheadless_apikeys`.

### Из локального transport.zip

1. Соберите пакет из исходников или скачайте релиз с [GitHub](https://github.com/Ibochkarev/mxHeadless):

   ```bash
   cd _build
   php build.php
   ```

2. В Manager: **Пакеты → Установить пакет**, загрузите `.transport.zip`.

3. Завершите установку и очистите кэш.

## Миграция ключей (обновление до 1.0.42)

При обновлении ключи настроек перешли с точек (`mxheadless.cors.enabled`) на подчёркивания (`mxheadless_cors_enabled`). Resolver копирует значения и удаляет старые строки. После обновления очистите кэш MODX.

Добавлена настройка `mxheadless_context` (по умолчанию `web`): контекст запуска для шлюза и `api.php`. Значение `mgr` игнорируется.

При установке и обновлении пакет отправляет телеметрию (версии MODX/PHP/БД, ОС, веб-сервер, счётчики контекстов и пакетов) на `https://metrics.modx.pro/` без отдельного согласия. Если это критично, проверьте трафик установщика перед установкой.

## Вручную (разработка)

Скопируйте или смонтируйте `core/components/mxheadless/` в установку MODX:

```bash
cd core/components/mxheadless
composer install --no-dev --optimize-autoloader
```

Проверьте namespace `mxheadless` в **Система → Пространства имён**.

Копирование только `core/components/mxheadless/` не создаёт namespace, плагин, события, системные настройки, меню и таблицы, а `assets/components/mxheadless/api.php` тоже нужно перенести — без него нет fallback-входа. Используйте ручную установку поверх уже установленного transport-пакета либо создайте namespace и перенесите assets вручную.

## HTTP-шлюз

### Основной путь: плагин `OnHandleRequest`

Префикс по умолчанию: `/api` (`mxheadless_api_prefix`). Запросы `/api/v1/...` обрабатывает приложение пакета.

| Настройка | По умолчанию | Назначение |
| --- | --- | --- |
| `mxheadless_api_prefix` | `/api` | Префикс URL до `/v1` |
| `mxheadless_context` | `web` | Bootstrap-контекст MODX для API. `mgr` игнорируется |
| `mxheadless_enabled` | `true` | Kill switch |
| `mxheadless_debug` | `false` | Подробные ошибки (только dev; в production отдаёт детали исключений в `500`) |

### Запасной путь: `api.php`

Без ЧПУ. С PATH_INFO:

```text
https://your-site.example/assets/components/mxheadless/api.php/v1/health
```

На nginx/Herd (часто без PATH_INFO у вложенных `.php`) используйте query-параметры `route` или `path`:

```text
https://your-site.example/assets/components/mxheadless/api.php?route=/v1/health
https://your-site.example/assets/components/mxheadless/api.php?route=/api/v1/resources&limit=5
https://your-site.example/assets/components/mxheadless/api.php?path=/v1/health
```

Приоритет разбора пути: `PATH_INFO`, затем `ORIG_PATH_INFO`, затем путь после `api.php` в `REQUEST_URI`, затем `?route=`, затем `?path=`. Значение может начинаться с `/v1/...` или с префикса из `mxheadless_api_prefix` (`/api/v1/...`). Если ни один источник не дал путь, срабатывает discovery. `route` и `path` на этом входе вырезаются из query, в обработчик они не попадают.

Голый `api.php` ведёт на discovery. Все входы используют одну цепочку middleware.

```mermaid
flowchart LR
  subgraph entry [Точки входа]
    P["OnHandleRequest /api/v1/..."]
    F["api.php: PATH_INFO, ?route=, ?path="]
  end
  M[Одна цепочка middleware]
  P --> M
  F --> M
  M --> H[Обработчики /v1]
```

## Что создаётся

| Что | Подробности |
| --- | --- |
| Таблицы | `mxheadless_api_keys`, `mxheadless_oauth_clients`, `mxheadless_oauth_tokens`, `mxheadless_webhook_subscriptions`, `mxheadless_webhook_deliveries`, `mxheadless_api_log` (физически `{table_prefix}mxheadless_*`, по умолчанию `modx_mxheadless_*`) |
| Право | `mxheadless_apikeys` (по умолчанию у Administrator) |
| Меню | **Компоненты → mxHeadless** |
| Плагин | `OnHandleRequest` (priority -100) |
| События | `OnMxHeadlessRegister`, `OnMxHeadlessRegisterMiddleware`, `OnMxHeadlessBeforeRequest`, `OnMxHeadlessAfterRequest` |

## ЧПУ

Включите ЧПУ. Отдельный ресурс MODX для API не нужен. За балансировщиком настройте [trusted proxies](configuration/trusted-proxies).

## Проверка

```bash
curl -s https://your-site.example/api/v1 | jq
curl -s https://your-site.example/api/v1/health | jq
curl -s 'https://your-site.example/api/v1/resources?limit=5&filter[published]=1' | jq
```

## Дальше

- [Веб-сервер](web-server)
- [Системные настройки](settings)
- [Быстрый старт](quick-start)
