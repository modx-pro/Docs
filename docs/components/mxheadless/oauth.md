---
title: OAuth
description: Token endpoint, grants client_credentials и password в mxHeadless
---

# OAuth

Bearer-токены `mxt_*` с коротким TTL. По умолчанию выключено.

## Включение

| Ключ | По умолчанию | Назначение |
| --- | --- | --- |
| `mxheadless_oauth_enabled` | `false` | `POST /api/v1/auth/token` |
| `mxheadless_oauth_token_ttl` | `3600` | TTL access token (секунды; значение зажимается минимумом 60 с) |
| `mxheadless_oauth_password_grant_enabled` | `false` | Grant `password` |

## Клиент

```bash
php core/components/mxheadless/bin/oauth-client-create.php \
  --client-id=next-preview \
  --name='Next preview' \
  --scopes=resources.read,preview \
  --grants=client_credentials
```

Секрет показывают один раз. Таблицы физически называются `{prefix}mxheadless_oauth_clients` и `{prefix}mxheadless_oauth_tokens` (по умолчанию префикс `modx_`), секрет клиента и токен хранятся как хеш. Флаги `--rate-limit-max=N` и `--rate-limit-window=S` задают лимит запросов для клиента, `--grants` перечисляет разрешённые grant через запятую (по умолчанию `client_credentials`).

## Выпуск токена

```mermaid
sequenceDiagram
  participant S as Сервис
  participant A as POST /auth/token
  participant G as GET /v1/...
  S->>A: client_id client_secret scope
  A-->>S: data.access_token mxt_*
  S->>G: Authorization Bearer mxt_*
```

```bash
curl -s -X POST https://example.com/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "next-preview",
    "client_secret": "YOUR_CLIENT_SECRET",
    "scope": "resources.read"
  }'
```

Ответ в envelope: `data.access_token` (`mxt_...`), `data.token_type`, `data.expires_in`, `data.scope`. Дальше:

```bash
TOKEN=$(curl -s -X POST https://example.com/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"...","client_secret":"...","scope":"resources.read"}' \
  | jq -r .data.access_token)

curl -s https://example.com/api/v1/resources \
  -H "Authorization: Bearer $TOKEN"
```

Поддерживаются `application/json` и `application/x-www-form-urlencoded`. Для client credentials допускается HTTP Basic с `client_id`/`client_secret`.

Поле `scope` в запросе разделяется пробелами, как в OAuth2:

```json
{
  "grant_type": "client_credentials",
  "client_id": "next-preview",
  "client_secret": "YOUR_CLIENT_SECRET",
  "scope": "resources.read preview"
}
```

Пустой `scope` или его отсутствие даёт все scopes клиента. Запрос scope вне списка клиента даёт `400` `invalid_grant`. Если у клиента scopes не заданы вовсе, токен получает `*`.

## Grants

| Grant | Когда |
| --- | --- |
| `client_credentials` | Сервер к серверу (по умолчанию) |
| `password` | Данные пользователя MODX; требует глобальный `mxheadless_oauth_password_grant_enabled=true` **и** разрешение `password` у клиента (`--grants=client_credentials,password`) |

Для `password` в теле обязательны `username` и `password`, иначе ответ `422 validation_failed`. `400 invalid_grant` возвращается для неподдерживаемого или выключенного grant, клиента без этого grant, неверных данных клиента или пользователя и scope вне списка клиента. Отсутствие `grant_type`, `client_id` или `client_secret` также даёт `422 validation_failed`.

## Key или token

| Credential | Когда |
| --- | --- |
| `mxh_*` | CI, долгие фоновые задачи, без обновления токена |
| `mxt_*` | TTL, ротация без повторной выкладки секрета в каждом сервисе |

Оба типа проходят одну проверку scopes. CSRF не нужен.

## См. также

- [API keys](api-keys) — статические ключи и их ротация.
- [Ротация секретов](operations/key-rotation) — срок жизни `mxt_*`.
- [Scopes и ACL](authorization).
