---
title: MODX2MCP
description: 'MCP-сервер для безопасной работы ИИ-агентов с MODX Revolution 2.8.x.'
repository: https://github.com/rumata-estor/modx3-mcp
author: rumata-estor
compatibility:
  - modx2
---

# MODX2MCP

**MODX2MCP** — компонент для подключения внешних ИИ-агентов к **MODX Revolution 2.8.x** через Model Context Protocol (MCP).

PHP-компонент предоставляет HTTP API сайта, а отдельный Node.js-клиент передаёт его инструменты в совместимое MCP-приложение через `stdio`.

> [!WARNING]
> **MODX2MCP — не готовый ИИ-агент и не чат внутри MODX.** Компонент подключает сайт к внешнему агенту; сам агент и его пользовательский интерфейс устанавливаются отдельно.

```text
Пользователь → ИИ-агент / MCP-клиент → MODX2MCP → MODX
```

## Возможности версии 1.2.8

Доступны **198 публичных MCP-инструментов** и **199 серверных действий** (включая внутреннее действие `get_capabilities`).

Среди возможностей:

- управление ресурсами, шаблонами, чанками, сниппетами, плагинами, TV-полями и категориями;
- шесть инструментов управления категориями элементов (`modCategory`): список и просмотр, создание, переименование, перемещение и сортировка, безопасное удаление с проверкой зависимостей, назначение категорий элементам;
- согласованная информация о CAS: `get_capabilities` и `get_site_state` сообщают CAS v2 при доступном модульном механизме, иначе сохраняют версию v1;
- системные настройки, источники файлов, пакеты и пространства имён;
- пользователи, группы, роли, политики доступа и контексты;
- интеграции с ClientConfig, MIGX, miniShop2, VersionX и VirtualPage, если они установлены;
- граф зависимостей для анализа связей между элементами, сломанных ссылок и потенциально неиспользуемого кода;
- защита от записи по устаревшему состоянию (CAS, `STALE_STATE`) для поддерживаемых операций;
- административная панель с настройками подключения, управлением токеном и группами возможностей.

**Девять языков интерфейса:** русский (`ru`), английский (`en`), испанский (`es`), немецкий (`de`), французский (`fr`), украинский (`uk`), казахский на кириллице (`kk`), нидерландский (`nl`) и польский (`pl`). Переведены панель менеджера и граф зависимостей. [Документация на девяти языках](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/LANGUAGES.md).

## Что нового в 1.2.8

Релиз посвящён исправлению ошибок, повышению безопасности и стабильности. Новых функциональных возможностей не добавлено. Девять исправлений затрагивают кеширование, проверку данных, защиту конфиденциальных настроек, источники файлов, miniShop2 и Property Sets.

[Полный список изменений](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/RELEASE-1.2.8.ru.md).

## Установка

Установите пакет **modx2mcp-1.2.8.transport.zip**, соответствующий вашей версии MODX:

- [modstore.pro — MODX2MCP](https://modstore.pro/packages/ai/modx2mcp) — установка через менеджер пакетов MODX из репозитория ModStore;
- [релиз 1.2.8 на GitHub](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.8) — [**modx2mcp-1.2.8.transport.zip**](https://github.com/rumata-estor/modx3-mcp/releases/download/v1.2.8/modx2mcp-1.2.8.transport.zip) для ручной установки.

После **новой установки** компонент выключен по умолчанию. Откройте **Компоненты → MODX MCP**, проверьте настройки безопасности и включите `modxmcp.enabled`. API-токен (`modxmcp.api_token`) генерируется при установке; его просмотр доступен только авторизованному администратору с необходимыми правами.

### Подключение MCP-клиента

На компьютере или сервере с ИИ-приложением необходим **Node.js 18+**. Общий пример конфигурации stdio MCP-клиента (точный формат зависит от приложения):

```json
{
  "mcpServers": {
    "modx": {
      "command": "npx",
      "args": ["-y", "github:rumata-estor/modx3-mcp#v1.2.8"],
      "env": {
        "MODX_MCP_SITE_URL": "https://example.com/assets/components/modxmcp/api.php",
        "MODX_MCP_TOKEN": "СЕКРЕТНЫЙ_ТОКЕН_САЙТА"
      }
    }
  }
}
```

Используйте HTTPS. Токен не следует публиковать или сохранять в репозитории. После подключения начните с авторизованных операций чтения. Ответ на `GET` с номером версии не подтверждает авторизацию.

Для приложений с поддержкой формата `.mcpb` доступен [архив клиента 1.2.8](https://github.com/rumata-estor/modx3-mcp/releases/download/v1.2.8/modx3-mcp-1.2.8.mcpb) из [официального реестра MCP](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rumata-estor%2Fmodx3-mcp/versions/latest). Это клиент, а не транспортный пакет для MODX.

## Обновление

Если на сайте MODX 2 ранее был установлен пакет со старым идентификатором `modxmcp`, это **не обычное обновление**: новая версия использует отдельный идентификатор `modx2mcp`. Перед переходом сохраните настройки и API-токен, затем следуйте [инструкции миграции](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/INSTALL.ru.md). Не устанавливайте два пакета с разными идентификаторами параллельно. При обычном обновлении установленного `modx2mcp` настройки и действующий токен сохраняются.

[Подробная установка и обновление](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/INSTALL.ru.md) · [Безопасность](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/SECURITY.ru.md) · [Все инструменты](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/CAPABILITIES.ru.md) · [Журнал изменений](https://github.com/rumata-estor/modx3-mcp/blob/main/CHANGELOG.ru.md).

Перед обновлением сделайте резервную копию сайта и проверьте компонент на тестовой установке. Возможны отдельные проблемы совместимости. Предыдущая стабильная версия [1.2.7](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.7) остаётся доступной; штатный откат отдельно не проверялся.

## Безопасность и обратная связь

API-токен является административным секретом: авторизованные операции выполняются от имени служебной учётной записи MODX с правами `sudo`. Отключение групп инструментов не заменяет разграничение полномочий. Автоматические проверки не гарантируют абсолютную безопасность. [Результаты проверок и ограничения](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/VALIDATION.ru.md).

[Сообщить об ошибке](https://github.com/rumata-estor/modx3-mcp/issues/new?template=bug_report.yml) · [Оставить отзыв](https://github.com/rumata-estor/modx3-mcp/issues/new?template=feedback.yml). При подозрении на уязвимость используйте [конфиденциальную форму](https://github.com/rumata-estor/modx3-mcp/security/advisories/new), а не публичное обсуждение.

## Совместимость

- MODX Revolution 2.8.x;
- PHP 8.1 и новее;
- Node.js 18+ для локального MCP-клиента.

## Исходный код и лицензия

Проект бесплатный, лицензия **MIT**. Автор — Александр Палочкин.

[GitHub: rumata-estor/modx3-mcp](https://github.com/rumata-estor/modx3-mcp) · [Релизы](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.8) · [Документация](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/LANGUAGES.md)

[История разработки и архитектура MODX MCP](https://alex-palochkin.ru/proektnaya-deyatelnost/modx-ai-agents/)
