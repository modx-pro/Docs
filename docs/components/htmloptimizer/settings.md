---
title: Системные настройки
description: Все 35 ключей namespace htmloptimizer — обработка HTML, изображения, кэш и диагностика
author: Ibochkarev
categories: utilities
repository: https://github.com/Ibochkarev/HTMLOptimizer
compatibility:
  - modx3
  - php82
---

# Системные настройки

Namespace: **`htmloptimizer`**. Ключ в БД: `htmloptimizer_<name>`. Пакет создаёт **35** настроек в трёх областях: **Основные**, **Изображения**, **Кэш**.

Путь в менеджере: **Системные настройки** → пространство имён `htmloptimizer`.

Сниппетов и чанков пакет не поставляет: обработка работает через плагин на `OnWebPagePrerender`.

<!-- MEDIA: screenshot-admin | must | Системные настройки MODX: пространство имён htmloptimizer, все ключи | Тестовый стенд, MODX → Система → Системные настройки, фильтр htmloptimizer -->

## Основные

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `htmloptimizer_enabled` | combo-boolean | `true` | Включить или отключить обработку HTML перед отправкой страницы посетителю. |
| `htmloptimizer_debug` | combo-boolean | `false` | Записывать ошибки обработки в журнал MODX. Рекомендуется включать только при разработке. |
| `htmloptimizer_excluded_resources` | textfield | _(пусто)_ | ID ресурсов через запятую, которые не нужно обрабатывать. |
| `htmloptimizer_excluded_templates` | textfield | _(пусто)_ | ID шаблонов через запятую, ресурсы с которыми не нужно обрабатывать. |
| `htmloptimizer_excluded_contexts` | textfield | _(пусто)_ | Ключи контекстов через запятую (например, `mgr`, `ru`), которые не нужно обрабатывать. |
| `htmloptimizer_dry_run` | combo-boolean | `false` | Анализировать HTML и собирать диагностику без изменения итогового HTML. |
| `htmloptimizer_diagnostics_enabled` | combo-boolean | `false` | Собирать метрики обработки. Подробный режим по умолчанию выключен. |
| `htmloptimizer_resource_hints_enabled` | combo-boolean | `false` | Включить управляемую генерацию `preconnect` / `dns-prefetch` / `preload` / `prefetch`. |
| `htmloptimizer_resource_hints` | textarea | _(пусто)_ | JSON-массив объектов: `rel`, `href`, `as`, `type`, `crossorigin` и др. Допустимые `rel`: `preconnect`, `dns-prefetch`, `preload`, `prefetch`, `modulepreload`. |
| `htmloptimizer_dynamic_enabled` | combo-boolean | `false` | Подключать `MutationObserver` для обработки динамически добавленных элементов. Скрипт использует захардкоженный базовый набор селекторов (`.content img, .article-body img, .gallery img`) и `iframe`; настройки `lazyload_selector`/`lazyload_exclude` не читаются. |
| `htmloptimizer_content_visibility_enabled` | combo-boolean | `false` | Генерировать CSS `content-visibility` для указанных секций. |
| `htmloptimizer_content_visibility_selector` | textfield | _(пусто)_ | CSS-селекторы секций для `content-visibility: auto`. |
| `htmloptimizer_content_visibility_intrinsic_size` | textfield | `0 500px` | Значение `contain-intrinsic-size` (например: `0 500px`). |
| `htmloptimizer_speculation_rules_enabled` | combo-boolean | `false` | Включить модуль Speculation Rules API (только безопасные URL). |
| `htmloptimizer_speculation_rules` | textarea | _(пусто)_ | JSON-правила для `<script type="speculationrules">`. |

## Изображения

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `htmloptimizer_images_enabled` | combo-boolean | `true` | Включить обработку тегов `img`: размеры, lazy load и SVG-заглушки. |
| `htmloptimizer_dimensions_enabled` | combo-boolean | `true` | Добавлять `width` и `height` для локальных изображений с известными размерами. |
| `htmloptimizer_lazyload_enabled` | combo-boolean | `true` | Добавлять `loading="lazy"` изображениям, подходящим под селектор включения. |
| `htmloptimizer_lazyload_selector` | textfield | `.content img, .article-body img, .gallery img` | CSS-селекторы `img`, для которых добавлять `loading="lazy"`. Пустое значение отключает lazy load. |
| `htmloptimizer_lazyload_exclude` | textfield | `.no-lazy, .hero img` | CSS-селекторы через запятую для изображений, которые нельзя откладывать (например, `.no-lazy`, `.hero img`). |
| `htmloptimizer_placeholder_enabled` | combo-boolean | `false` | Подменять `src` лёгкой SVG-заглушкой с загрузкой оригинала через `IntersectionObserver`. Исключает native lazy load для обработанных изображений. |
| `htmloptimizer_placeholder_color` | textfield | `#eeeeee` | Цвет заливки SVG-заглушки в формате `#rrggbb` или CSS-имени цвета. |
| `htmloptimizer_priority_enabled` | combo-boolean | `false` | Включить управление приоритетами загрузки изображений. |
| `htmloptimizer_priority_selector` | textfield | _(пусто)_ | CSS-селекторы `img`, которым добавляется `fetchpriority="high"`. |
| `htmloptimizer_eager_selector` | textfield | _(пусто)_ | CSS-селекторы `img`, которым добавляется `loading="eager"`. |
| `htmloptimizer_low_priority_selector` | textfield | _(пусто)_ | CSS-селекторы `img`, которым добавляется `fetchpriority="low"` (только явно). |
| `htmloptimizer_iframe_enabled` | combo-boolean | `false` | Включить обработку `iframe`: native lazy load. Проверка размеров не выполняется. |
| `htmloptimizer_iframe_lazyload_enabled` | combo-boolean | `true` | Добавлять `loading="lazy"` подходящим `iframe`. |
| `htmloptimizer_iframe_lazyload_selector` | textfield | `iframe` | CSS-селекторы `iframe` для lazy load. |
| `htmloptimizer_iframe_lazyload_exclude` | textfield | _(пусто)_ | CSS-селекторы `iframe`, которые нельзя откладывать. |
| `htmloptimizer_media_enabled` | combo-boolean | `false` | Включить проверку `width`/`height` и `poster` для `video`. |
| `htmloptimizer_blur_placeholder_enabled` | combo-boolean | `false` | Генерировать маленькое размытое изображение-заглушку (требуется GD). Обработанные изображения получают атрибут `data-ho-blur=\"1\"`. |
| `htmloptimizer_blur_placeholder_size` | numberfield | `16` | Размер (px) генерируемой размытой заглушки. |

## Кэш

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `htmloptimizer_cache_enabled` | combo-boolean | `true` | Кэшировать метаданные локальных изображений через штатный кэш MODX. |
| `htmloptimizer_cache_ttl` | numberfield | `86400` | TTL записей кэша метаданных изображений (секунды). Ключ кэша дополнительно учитывает размер и время изменения файла. Неудачные и неподдерживаемые изображения тоже кэшируются (отрицательный результат). |

## Примечания к настройкам

- Пакет применяет Native Lazy Load только к изображениям с заданными `width` и `height`; без размеров `loading="lazy"` не добавляется.
- Порядок изображений на странице не определяет «первый экран»: `fetchpriority="high"` автоматически никогда не добавляется.
- Существующие корректные `width` и `height` никогда не перезаписываются; если задан только один размер, второй не угадывается.
- `htmloptimizer_dry_run` анализирует HTML и собирает метрики, но не меняет итоговый HTML, удобно для проверки перед включением.
- `htmloptimizer_diagnostics_enabled` включает сбор метрик в журнал MODX (по умолчанию выключен).
- `htmloptimizer_placeholder_enabled` подменяет `src` на inline-SVG и отключает native lazy load для обработанных изображений, чтобы режимы не конфликтовали.
- `htmloptimizer_resource_hints` ожидает JSON-массив объектов с полями `rel`, `href`, `as`, `type`, `crossorigin`, `media`.
- `htmloptimizer_speculation_rules` ожидает JSON-правила для `<script type="speculationrules">`; включаются только безопасные URL.
- `htmloptimizer_content_visibility_intrinsic_size`: укажите строку вида `0 500px`.

## До и после

Примеры HTML и включение обработчиков: [Обзор](index#do-i-posle).
