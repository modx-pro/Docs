---
title: Системные настройки
description: Ключи localizator3_*, переводчики, CLI и пути site.example/en/
---

# Системные настройки

Префикс ключей: `localizator3_`. Пространство имён: `localizator3`.

**Где изменить:** **Система → Системные настройки**, фильтр по `localizator3`.

## Выборка через pdoTools

Списки выводите сниппетом **getLocalizedResources** — он локализует поля сам.

::: code-group

```fenom
{'!getLocalizedResources' | snippet : [
  'snippet' => 'pdoResources',
  'parents' => 0,
  'limit' => 10,
]}
```

```modx
[[!getLocalizedResources? &snippet=`pdoResources` &parents=`0` &limit=`10`]]
```

:::

При установке и обновлении резолвер создаёт или перезаписывает `pdotools_fetch_class` = `ModxPro\PdoTools\FetchLocalizator` (наследник `Fetch`). Bootstrap пространства имён подключает Composer `vendor/autoload.php` (PSR-4). Плагин на `OnMODXInit` делает то же. Сам класс bootstrap не подключает.

`FetchLocalizator` нужен при прямом вызове `pdoResources` / `pdoMenu`.

## Вывод контента на странице

Плагин подставляет на ресурс поля из `localizator3_translate_fields`. `content` записывается в `localizator3_content` и не заменяет `content` ресурса. Непустые TV из `getTVKeys()` попадают на ресурс.

```fenom
{$_modx->resource.localizator3_content}
```

На вкладке **Локализация** — только TV с флагом `localizator3_enabled` на форме TV.

## Основные настройки

| Ключ | По умолчанию | Описание |
| --- | --- | --- |
| `localizator3_default_language` | пусто | Язык по умолчанию. Пустое значение заменяется первым активным языком по рангу только в автопереводе и CLI. Язык страницы и выборки эту замену не используют.<br><br>mSearch и запрет создать локализацию базового языка используют запасной ключ только при `localizator3_default_from_resource` = Да. Без настройки и без активного языка автоперевод и CLI останавливаются с ошибкой.<br><br>При выключенном `localizator3_default_from_resource` и непустом ключе сохранение нового ресурса создаёт локализацию этого языка. |
| `localizator3_default_from_resource` | Нет | Базовый язык из полей и TV ресурса. Базовый язык пропадает с вкладки только при значении «Да» и непустом `localizator3_default_language`. Пустая настройка не скрывает вкладку через запасной ключ. |
| `localizator3_check_permissions` | Нет | Проверка прав по политике LocalizatorManagerPolicy. |
| `localizator3_disabled_templates` | пусто | ID шаблонов без вкладки «Локализация», через запятую. |
| `localizator3_404_if_no_localization` | Нет | Возвращает 404, если локализация отсутствует. Не срабатывает без ключа языка и для базового языка при `localizator3_default_from_resource` = Да. Перед ответом вызывается `OnHasLocalizatorError404`: `false` отменяет 404. |
| `localizator3_auto_detect_language` | Нет | Автоопределение языка на витрине при включённых дружественных URL. Если в URL нет сегмента языка, берётся параметр запроса, иначе cookie `localizator3_key`, иначе Accept-Language. Затем выполняется редирект 302 на `http_host` языка и текущий путь запроса. |
| `localizator3_request_language_param` | `language` | Имя параметра в `$_REQUEST` на витрине при `friendly_urls`. Значение — активный ключ по маске `^[a-z]{2}(-[a-z0-9]{2,8})?$`. Пустое имя отключает проверку. Параметр имеет приоритет над cookie в коннекторе и AJAX. |
| `localizator3_mfilter_lexicon` | пусто | Топик лексикона для подписей mFilter, например `site:default`. Загружается на `OnMFilterInit`. Пустое значение ничего не загружает. Подписи берите из загруженного лексикона через `@LEXICON:ключ`. |
| `localizator3_debug_log` | Нет | Дополнительные записи `$modx->log` с префиксами вроде `[localizator3 getformconfig]`. При включённой настройке часть строк пишется как INFO, часть — как DEBUG. Ошибка отрисовки TV всегда пишется как ERROR.<br><br>То же включает константа `LOCALIZATOR3_DEBUG_LOG`. Лог MODX обычно находится в `core/cache/logs/error.log`. Для DEBUG уровень `log_level` должен быть не строже DEBUG. |
| `localizator3_seo_title_maxlength` | `70` | Максимальная длина поля «SEO Заголовок» на вкладке локализации. |
| `localizator3_seo_description_maxlength` | `160` | Максимальная длина поля «Описание» на вкладке локализации. |
| `localizator3_seo_keywords_maxlength` | `255` | Максимальная длина поля «SEO Ключевые слова» на вкладке локализации. |

Подсказки к SEO-полям на вкладке локализации: `localizator3_seo_title_hint`, `localizator3_seo_description_hint`, `localizator3_seo_keywords_hint`.

## Переводчик

| Ключ | По умолчанию | Описание |
| --- | --- | --- |
| `localizator3_default_translator` | Yandex | `Yandex`, `Google`, `DeepL`, `LibreTranslate`, `MyMemory`, `SimpleCopy`. Пустое значение или имя не из списка даёт `SimpleCopy`. Чужое имя при этом пишется в журнал. |
| `localizator3_key_yandex` | пусто | API-ключ Yandex Translate. |
| `localizator3_key_google` | пусто | API-ключ Google Cloud Translation. |
| `localizator3_key_deepl` | пусто | API-ключ DeepL. |
| `localizator3_libretranslate_url` | `http://localhost:5000` | URL LibreTranslate. |
| `localizator3_key_libretranslate` | пусто | API-ключ LibreTranslate. |
| `localizator3_mymemory_email` | пусто | Email для MyMemory. |
| `localizator3_translate_fields` | `pagetitle,longtitle,menutitle,seotitle,keywords,introtext,description,content` | Поля автоперевода. В транспорте значения указаны без пробелов после запятых: процессор автоперевода `trim` не делает. |
| `localizator3_translate_translated` | Нет | Переводить пустые поля у существующих локализаций ресурса. |
| `localizator3_translate_translated_fields` | Нет | Для ресурса: непустые поля из `translate_fields` перезаписываются только при `localizator3_translate_translated` = Да. Для лексикона достаточно этого флага. |

`SimpleCopy` копирует текст без API.

## CLI: массовый перевод

Без `localizator3_default_language` и без активного языка скрипт пишет ошибку в stderr и выходит с кодом 1.

```bash
cd core/components/localizator3/scripts
php translate_resources.php --parents=1 --depth=5
php translate_resources.php --ids=1,2,3 --dry-run
```

Пример вывода `--dry-run`:

```text
Would translate resource 12 (Example page)

Done: 1 resources, 0 errors.
```

В одном запуске учитывается первый из `--ids` и `--parents` в аргументах. Второй не читается.

| Параметр | Описание |
| --- | --- |
| `--ids=1,2,3` | ID ресурсов |
| `--parents=1` | Родитель |
| `--depth=5` | Глубина при `--parents` (по умолчанию 10) |
| `--dry-run` | План без записи |

Переменные окружения: `MODX_BASE_PATH`, `LOCALIZATOR_CONTEXT` (по умолчанию `web`).

## Настройка локализаций типа site.example/en/ {#localizations-like-siteexampleen}

Маршрутизация в PHP смотрит `http_host` и первый сегмент URL. Для `site.example/en/...` настройте веб-сервер. Примеры не из пакета.

### Apache (.htaccess)

```apache
RewriteRule ^(ru|en)/assets(.*)$ assets$2 [L,QSA]
```

### Nginx

```nginx
location ~ ^/(ru|en) {
  rewrite ^/(ru|en)/(favicon.ico|assets.*)$ /$2 redirect;
  try_files $uri $uri/ @rewrite;
}
```
