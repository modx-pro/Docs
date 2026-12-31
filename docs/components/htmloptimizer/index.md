---
title: HtmlOptimizer
description: Автоматические width/height, native lazy load и SVG-заглушки для изображений на MODX 3 — борьба с CLS без правок шаблонов
author: Ibochkarev
categories: utilities
repository: https://github.com/Ibochkarev/HTMLOptimizer
compatibility:
  - modx3
  - php82
items: [
  {
    text: 'Начало работы',
    link: 'index',
    items: [
      { text: 'Обзор', link: 'index' },
      { text: 'Системные настройки', link: 'settings' },
    ],
  },
]
---

# HtmlOptimizer

**HtmlOptimizer** — бесплатный плагин для [MODX 3](https://modx.com/). Он обрабатывает готовый HTML на событии `OnWebPagePrerender` и автоматически добавляет изображениям `width` и `height`, включает native `loading="lazy"` и может подменять `src` на лёгкую inline-SVG-заглушку. Шаблоны, чанки и разметку менять не нужно.

- Пространство имён: **`htmloptimizer`**. Ключи настроек: `htmloptimizer_<name>`.
- Плагин: **`HtmlOptimizer`**, событие `OnWebPagePrerender`, приоритет `0`.
- Базы данных нет: пакет не создаёт таблиц.

## Быстрые ссылки

| Нужно | Документ |
| --- | --- |
| Все 34 ключа `htmloptimizer_*` | [Системные настройки](settings) |
| Требования, установка, ЧПУ | ниже на этой странице |
| Примеры HTML до/после | [До и после](#do-i-posle) |

## Возможности

- **Автоматические `width` и `height`** — для локальных JPEG, PNG, GIF, WebP, BMP и AVIF (если поддерживает PHP) через `getimagesize()`. Резервирует точное соотношение сторон и убирает CLS.
- **Native Lazy Load** — `loading="lazy"` по CSS-селекторам. Существующие `loading` не перезаписываются.
- **Защита важных изображений** — исключаются `.no-lazy`, `.hero img`, `img[data-no-optimize]`, `img[fetchpriority="high"]` и пользовательский `lazyload_exclude`.
- **SVG-заглушки** — inline-SVG ~100 байт с тем же соотношением сторон, оригинальный `src` переезжает в `data-src`, загрузка через `IntersectionObserver`. Взаимоисключающий с lazy load: изображение получает либо `loading="lazy"`, либо заглушку.
- **Кэш метаданных** — native cache MODX; ключ включает путь, размер и `mtime` файла, устаревшие размеры не отдаются.
- **Безопасное разрешение путей** — `base_url`, относительные и абсолютные URL того же сайта, query-строки и URL-encoded имена. Проверка `realpath()` против корня сайта, защита от traversal и symlink-escape.
- **Расширяемость** — CSS-селекторное управление обработкой, рассчитанное на дополнительные обработчики HTML.
- **Dry run и диагностика** — анализ без изменения HTML, сбор метрик по запросу.

## Как это работает

1. MODX вызывает `OnWebPagePrerender` после рендера ресурса (включая кэшированные страницы).
2. Тонкий плагин передаёт вывод в сервис `HtmlOptimizer`, зарегистрированный в контейнере MODX через `bootstrap.php`.
3. Сервис проверяет `enabled`, контекст, content type, исключённые ресурсы/шаблоны/контексты, активные обработчики и наличие `<img>` в HTML.
4. `HtmlParser` (обёртка над `voku/simple_html_dom`) один раз парсит HTML и отдаёт CSS-селекторные запросы.
5. `ImageOptimizer` выполняет обработку изображений, используя `ImageDimensions`, `CacheManager` и `PlaceholderGenerator`. Отдельно работают `IframeHandler`, `MediaHandler`, `ResourceHintsHandler`, `ContentVisibilityHandler`, `SpeculationRulesHandler`.
6. Изменённый HTML записывается обратно в `$modx->resource->_output`. При любой ошибке возвращается исходный HTML без изменений.

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.0+ |
| PHP | 8.2+ |
| PHP-расширения | `dom`, `libxml`, `simplexml`, `fileinfo` |
| Composer-зависимости | `voku/simple_html_dom` ^5.1, `symfony/css-selector` ^7.4 (в комплекте, `composer.lock`) |
| Браузер (режим заглушек) | поддержка `IntersectionObserver` |

## Установка

### Из Manager (рекомендуется)

1. Скачайте transport-пакет ZIP со страницы [Releases](https://github.com/Ibochkarev/HTMLOptimizer/releases) (или соберите локально — см. ниже).
2. В **Manager → Пакеты → Установить пакет** загрузите `htmloptimizer-1.1.0-pl.transport.zip`.
3. После установки откройте **Системные настройки → HTML Optimizer** и включите нужные возможности.

### Сборка из исходников

Поместите checkout в `MODX_BASE_PATH/Extras/HTMLOptimizer/` (рядом с `core/`, `assets/`, `manager/`), затем:

```bash
cd Extras/HTMLOptimizer
php _build/build.php
```

`php _build/build.php?download=1` соберёт ZIP и скачает его. Сборка использует стандартный генератор ModExtra3 из `_build/build.php`; при `'install' => false` в `_build/config.inc.php` пакет соберётся без автоматической установки на сайт.

Production-зависимости Composer входят в поставку: `core/components/htmloptimizer/vendor/` подключается автоматически резолвером файлов ModExtra3.

## До и после {#do-i-posle}

### Размеры и native lazy load

```html
<!-- До -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Фото">
</div>

<!-- После -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Фото" width="1920" height="1280" loading="lazy">
</div>
```

### SVG-заглушка

```html
<!-- До -->
<div class="content">
    <img src="/assets/images/photo.jpg" alt="Фото">
</div>

<!-- После -->
<div class="content">
    <img src="data:image/svg+xml,%3Csvg..." data-src="/assets/images/photo.jpg"
         data-ho-placeholder="1" width="1920" height="1280" alt="Фото">
</div>
```

## Совместимость и ограничения

- Проверено на MODX 3.2 и PHP 8.2+. Рассчитано на шаблоны Fenom, MiniShop3 и вывод pThumb; перед production-выкаткой проверьте на своей теме.
- Полный HTML документа сохраняется (пробелы, комментарии, скрипты, стили), но битая или фрагментированная разметка нормализуется парсером в корректный DOM.
- Внешние изображения, CDN, SVG-источники и `data:` URI не скачиваются и не измеряются.
- В режиме заглушек намеренно пропускаются `<picture>`, `srcset`/`sizes`, изображения с неизвестными размерами, существующий `loading` и пользовательские атрибуты `data-src` отложенной загрузки.
- Запросы Manager и connector не обрабатываются.

Полное руководство пользователя: [core/components/htmloptimizer/docs/readme.txt](https://github.com/Ibochkarev/HTMLOptimizer/blob/main/core/components/htmloptimizer/docs/readme.txt).

## Поддержка

- Репозиторий: [github.com/Ibochkarev/HTMLOptimizer](https://github.com/Ibochkarev/HTMLOptimizer)
- Релизы: [Releases](https://github.com/Ibochkarev/HTMLOptimizer/releases)
- Документация API Dellin не применима; документация по пакету — в `docs/` репозитория.
- Автор: [Ibochkarev](https://modstore.pro/authors/ibochkarev)
