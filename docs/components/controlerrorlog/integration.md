---
title: Точки входа и процессоры
description: connector.php, api.php и ответы процессоров controlErrorLog
---

# Точки входа и процессоры

## Точки входа

| Адрес | Что обслуживает | Защита |
| --- | --- | --- |
| `assets/components/controlerrorlog/connector.php` | Действия менеджера: `mgr/get`, `mgr/getfiles`, `mgr/copy`, `mgr/clear`, `mgr/download` | Сессия менеджера и права MODX |
| `assets/components/controlerrorlog/api.php` | `web/get`, `web/clear`, `web/download` | Код сессии (`token`) в теле POST-запроса |

`api.php` берёт параметры из POST-запроса. Код сессии создаётся при отрисовке страницы и лежит в `$_SESSION['controlerrorlog']['token']`: это 64 шестнадцатеричных символа, сравнение идёт за постоянное время (`hash_equals`).

| Условие | Ответ |
| --- | --- |
| Нет поля `action` | `403 Access denied` |
| Неверный код | HTTP 403, JSON `{"success":false,"message":"Access denied"}` |
| Неизвестное действие | HTTP 403, JSON `{"success":false,"message":"Request error!"}` |
| MODX не инициализировался | HTTP 500, JSON `{"success":false,"message":"Server initialization error!"}` |

Все точки входа ищут `config.core.php` вверх от каталога скрипта, поэтому корень сайта может быть глубже стандартной раскладки.

## Процессоры

| Действие | Свойства | Что делает |
| --- | --- | --- |
| `mgr/get` | `file`, `includeContent` (по умолчанию `true`), `includeMessages` (по умолчанию `false`) | Читает журнал и отдаёт данные для окна |
| `mgr/getfiles` | — | Список основного журнала и копий; если основного файла нет, создаёт пустой |
| `mgr/copy` | `name` | Создаёт копию основного журнала, в ответе `file` |
| `mgr/clear` | `file` | Очищает или удаляет выбранный журнал; `isDeleted: true`, если файл удалён |
| `mgr/download` | `file` | Описывает скачивание: `download: true`, `file` и `headers` |
| `web/get` | `file`, `includeContent` | Выполняет `mgr/get` и оставляет `tooLarge`, `size`, `empty`, `log`, `messages_count` и `config`; при большом журнале добавляет текстовое `message` |
| `web/clear` | — | Очищает основной журнал через `mgr/clear` |
| `web/download` | `file` | Проверяет код сессии и право `error_log_view`, отдаёт файл |

`mgr/download` не отправляет заголовки и не завершает запрос: его ответ можно разобрать через `runProcessor()`. Файл отдаёт `api.php` через `celDownloadResponder`.

```php
$corePath = $modx->getOption(
    'controlerrorlog_core_path',
    null,
    $modx->getOption('core_path') . 'components/controlerrorlog/'
);
$response = $modx->runProcessor('mgr/download', [], [
    'processors_path' => $corePath . 'processors/',
]);

if (!$response->isError()) {
    $data = $response->response['object']; // download, file, headers
}
```

## Ответ mgr/get

| Поле | Значение |
| --- | --- |
| `name` | Имя выбранного файла |
| `log_filename` | Имя основного журнала |
| `log_file` | Относительное имя основного журнала, например `error.log` |
| `tooLarge` | `true`, если файл от 1 МБ |
| `size` | Размер с единицей `Kb` или `Mb`, округление до двух знаков |
| `empty` | `true`, если размер 0 |
| `last` | Сколько строк показывать для большого журнала |
| `auto_refresh` | Значение одноимённой настройки |
| `refresh_freq` | Частота обновления в миллисекундах |
| `connector_url` | Адрес `connector.php` |
| `log` | Содержимое журнала или пустая строка при `includeContent: false` |
| `allow_copy_deletion` | Значение одноимённой настройки |
| `messages_count` | Число разобранных сообщений |
| `format_output` | Значение одноимённой настройки |
| `collapsed` | Всегда `false` |
| `from_cache` | `true`, если ответ собран из кэша |
| `tpl` | Пустая таблица журнала в HTML |
| `version_class` | `modx3` или `modx2` |
| `messages` | Только при `includeContent` и `includeMessages`, если журнал не большой |

## includeMessages

Свойство `includeMessages: true` добавляет массив `messages` с разобранными записями.

| Поле | Когда есть |
| --- | --- |
| `date`, `time`, `type`, `message` | Всегда |
| `def`, `file`, `line` | Когда строка разобрана как сообщение xPDO |

Поле не появляется:

- при запросе только конфигурации (`includeContent: false`);
- для большого журнала;
- через `web/get`.

Для своего оформления в админке используй Smarty-шаблон из настройки `tpl`.

## Кэш

Готовый вывод журнала кэшируется при включённой настройке `cache_table` под ключом `errorlog`. Кэш сбрасывается, когда меняются входные данные вывода: содержимое журнала, имя или файл шаблона, `date_format`, строки словаря, `format_output` или версия разбора сообщений.

Хеш журнала для cron хранится отдельно, под ключом `error_log`.

## Имя файла из запроса

Свойство `file` может быть именем основного журнала или безопасным относительным путём к файлу `.log`, например `copies/old.log`. Остальные значения сводятся к имени файла внутри каталога журнала. Значение с NUL-байтом отклоняется. Если у имени нет расширения `.log` и такого файла нет, запрос отклоняется.
