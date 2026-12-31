---
title: API keys
description: Создание и использование ключей mxh_ в mxHeadless
---

# API keys

Ключи `mxh_*` для CI, статических сборок и вызовов сервер к серверу.

## Формат

```text
mxh_{lookupId}_{secret}
```

- `lookupId`: публичный id в таблице `{prefix}mxheadless_api_keys`
- `secret` показывают один раз при создании
- без `--scopes` в CLI ключ получает `*`; в Manager пустой список scopes заменяется на `resources.read` (для всех scope явно введите `*`)

Лимиты на ключ: колонки `rate_limit_max`, `rate_limit_window`.

## Manager

Нужно право **`mxheadless_apikeys`** (по умолчанию у Administrator). Меню **Компоненты → mxHeadless**: создать ключ, задать `name`, scopes и при необходимости `rate_limit_max` / `rate_limit_window`, отозвать.

## CLI

```bash
php core/components/mxheadless/bin/api-key-create.php \
  --name=ci \
  --scopes=resources.read,chunks.read,preview \
  --rate-limit-max=300 \
  --rate-limit-window=60
```

Скрипт печатает полный ключ один раз. Сохраните его в хранилище секретов.

## Запрос

```bash
# Authorization
curl -s https://example.com/api/v1/chunks \
  -H 'Authorization: Bearer mxh_...'

# или X-API-Key
curl -s https://example.com/api/v1/chunks \
  -H 'X-API-Key: mxh_...'
```

CSRF для API key не нужен.

## Scopes

Список через запятую при создании. Примеры: `resources.read`, `resources.create`, `orders.read`, `*`.

Без `--scopes=` CLI-ключ получает `*`. В Manager пустой список scopes процессор заменяет на `resources.read`; чтобы выдать все scope, укажите `*` явно. Полный перечень: [Авторизация](authorization).

## Ротация

Создайте новый ключ → переключите клиенты → отзовите старый в Manager. Не коммитьте ключи в git. Полная процедура для всех типов секретов — [Ротация ключей](operations/key-rotation).
