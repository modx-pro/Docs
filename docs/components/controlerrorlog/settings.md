---
title: Настройки
description: Системные настройки controlErrorLog и связанные настройки MODX
---

# Настройки

Настройки компонента лежат в пространстве имён `controlerrorlog` (раздел «Основные»).

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `controlerrorlog.last_lines` | число | `15` | Сколько последних строк показывать, когда журнал от 1 МБ |
| `controlerrorlog.refresh_freq` | число | `60` | Интервал автообновления иконки в секундах |
| `controlerrorlog.auto_refresh` | да/нет | да | Периодически проверять состояние журнала |
| `controlerrorlog.control_frontend` | да/нет | нет | Выводить [панель журнала на сайте](/components/controlerrorlog/frontend) |
| `controlerrorlog.admin_email` | строка | пусто | Получатель писем от cron; пустое значение выключает уведомления |
| `controlerrorlog.allow_copy_deletion` | да/нет | да | Удалять копии вместо очистки |
| `controlerrorlog.tpl` | строка | `error_table.tpl` | Smarty-шаблон вывода сообщений |
| `controlerrorlog.format_output` | да/нет | да | Форматированный вывод вместо исходного текста |
| `controlerrorlog.cache_table` | да/нет | нет | Кэшировать готовый вывод журнала |
| `controlerrorlog.css_file` | строка | `/assets/components/controlerrorlog/css/web/default.css` | Стили панели на сайте |
| `controlerrorlog.js_file` | строка | `/assets/components/controlerrorlog/js/web/default.js` | Скрипт панели на сайте |
| `controlerrorlog.enable` | да/нет | да | Включать окно журнала в админке; на cron не влияет |

## Расположение журнала

Компонент читает журнал этой же установки MODX:

1. Если в текущем запросе MODX переключил журнал на файл через `setLogTarget()`, берутся его `filepath` и `filename`.
2. Иначе — настройки MODX `error_log_filepath` и `error_log_filename`. По умолчанию это `core/cache/logs/` и `error.log`.

В `error_log_filepath` можно писать плейсхолдеры вида `{core_path}`: каждый заменяется значением одноимённой системной настройки.

Журнал, заданный в сниппете шаблона, не виден последующим AJAX-запросам: каждый запрос начинается заново.

Имя файла нормализуется: обратные слэши становятся прямыми, пустые сегменты и `.` отбрасываются, `..` разбирается относительно предыдущего сегмента.

Копии — это файлы `*.log` в каталоге журнала (или файлы с префиксом имени, если `filepath` задан префиксом, а не каталогом).

Имена файлов, пришедшие из запроса, проверяются строже; правила — в разделе [Точки входа и процессоры](/components/controlerrorlog/integration).

## Связанные настройки MODX

| Ключ | Зачем нужен |
| --- | --- |
| `error_log_filepath` | Каталог журнала ошибок |
| `error_log_filename` | Имя файла журнала |
| `date_format` | Формат даты в таблице сообщений |
| `emailsender` | Отправитель писем cron |

## Удалённая настройка

Настройка `controlerrorlog.date_format` больше не используется: компонент берёт глобальный `date_format`. Запись, оставшуюся от старой версии, удали вручную.
