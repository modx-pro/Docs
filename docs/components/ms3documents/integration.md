---
title: Интеграция
description: API коннектора, адреса вызова, события, автогенерация и модель данных ms3Documents
---

# Интеграция

Страница для разработчика: точки входа, события, данные и классы пакета. Интерфейс описан в [шаблонах](templates) и [документах заказа](documents).

## Точки входа

| Адрес | Метод | Назначение |
| --- | --- | --- |
| `assets/components/ms3documents/connector.php` | GET и POST | API менеджера |
| `assets/components/ms3documents/download.php` | POST, параметр `id` | Скачивание документа менеджером |
| `assets/components/ms3documents/buyer.php` | GET | Скачивание покупателем по подписи |

`buyer.php` не требует сессии и не запускает коннектор менеджера. `download.php` и коннектор работают только в контексте `mgr`.

## API коннектора

Коннектор принимает JSON-тело и заголовок `modAuth` MODX. Каждое действие проверяет собственное право (матрица: [Права доступа](permissions)), неизвестное действие отклоняется до загрузки процессора.

| Действие | Право | POST |
| --- | --- | --- |
| `template/list` | `ms3documents_view` | Нет |
| `template/get` | `ms3documents_view` | Нет |
| `template/preview` | `ms3documents_view` | Да |
| `template/copy` | `ms3documents_manage` | Да |
| `template/save` | `ms3documents_manage` | Да |
| `template/delete` | `ms3documents_delete` | Да |
| `order/panel` | `ms3documents_view` | Да |
| `document/preview` | `ms3documents_view` | Да |
| `document/generate` | `ms3documents_manage` | Да |
| `document/send` | `ms3documents_manage` | Да |
| `settings/autoget` | `ms3documents_manage` | Нет |
| `settings/autoset` | `ms3documents_manage` | Да |

Ответы используют конверт MODX: `success`, `message`, `object`, `errors`. Для действий с POST другой метод даёт 405, неизвестное действие даёт 400.

## События и плагины

| Событие | Плагин | Что делает |
| --- | --- | --- |
| `msOnManagerCustomCssJs` (страница `order`) | `ms3Documents` | Подключает вкладку **Документы** к карточке заказа, если есть `ms3documents_view` |
| `msOnSaveOrder` | `ms3Documents AutoGenerate` | Запускает автогенерацию при создании заказа (`mode = new`) |
| `msOnChangeOrderStatus` | `ms3Documents AutoGenerate` | Запускает автогенерацию при смене статуса |

## Автогенерация {#autogeneration}

Плагин `ms3Documents AutoGenerate` слушает `msOnSaveOrder` (только создание заказа) и `msOnChangeOrderStatus`. Если автогенерация включена и статус заказа входит в список, для кодов из `ms3documents_auto_templates` создаются документы. Письма ставятся в очередь `ms3documents_mail_queue`.

Событие приходит и из контекста сайта. Генерация — системное действие: проверки прав коннектора менеджера нет, документ получает `created_by = 0`. Ручные действия менеджера по-прежнему требуют `ms3documents_manage`.

Ошибки пишутся в журнал с префиксом `[ms3Documents]` и не прерывают оформление заказа. Настройки, очередь и ограничения — в разделе [Автогенерация документов](auto-generation).

## Подпись ссылки покупателя {#buyer-link-signature}

Ссылка подписывается HMAC-SHA256 по строке `<id документа>|<id заказа>|<expires>`, ключ - `ms3documents_buyer_secret`.

| Ограничение | Значение |
| --- | --- |
| Минимальная длина секрета | 32 символа |
| Минимальный срок ссылки | 3600 секунд |
| Максимальный срок | 2592000 секунд (30 суток) |
| Срок по умолчанию | 1209600 секунд (14 суток) |

Токен заказа не входит ни в подпись, ни в URL. Проверка сравнивает подписи за постоянное время и не различает причины отказа.

## Модель данных

### ms3documents_template

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | int | Первичный ключ |
| `code` | varchar(64) | Уникальный код |
| `name` | varchar(191) | Название |
| `description` | text | Описание |
| `content` | mediumtext | HTML-шаблон |
| `styles` | mediumtext | CSS |
| `paper_size` | varchar(16) | Формат, по умолчанию `A4` |
| `orientation` | varchar(16) | `portrait` или `landscape` |
| `settings` | json | Настройки шаблона, по умолчанию `{}` |
| `is_active` | boolean | Активность |
| `is_system` | boolean | Системный шаблон |
| `sort_order` | int | Порядок |
| `created_at`, `updated_at` | datetime | Даты |
| `created_by` | int | ID пользователя |

Индексы: уникальный `code`, составной `is_active` + `sort_order`.

### ms3documents_document

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | int | Первичный ключ |
| `order_id` | int | ID заказа MiniShop3 |
| `template_id` | int | ID шаблона |
| `template_code` | varchar(64) | Код шаблона на момент генерации |
| `number` | varchar(64) | Номер документа |
| `file_path` | varchar(255) | Путь относительно хранилища |
| `file_size` | int | Размер файла |
| `mime_type` | varchar(100) | `application/pdf` |
| `checksum` | varchar(64) | SHA-256 файла |
| `meta` | json | Данные документа, например имя файла |
| `created_at` | datetime | Дата создания |
| `created_by` | int | ID пользователя |

Индексы: `order_id`, `template_id`, составной `order_id` + `template_code`, уникальный `order_id` + `template_code` + `number`.

### ms3documents_mail_queue

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | int | Первичный ключ |
| `document_id` | int | ID документа, уникальный индекс |
| `available_at` | int | Unix-время, раньше которого письмо не отправлять |
| `attempts` | int | Число неудачных попыток |
| `last_error` | text | Текст последней ошибки |
| `created_at`, `updated_at` | datetime | Даты |

## Сервис MODX

После загрузки пакета в контейнере MODX доступен сервис `ms3documents`:

```php
$service = $modx->services->get('ms3documents');
$service->getVersion();     // 1.0.0-pl
$service->getVersionInfo(); // ['version' => '1.0.0', 'release' => 'pl']
$service->getCorePath();
$service->getAssetsPath();
$service->getModx();       // modX
```

## Основные классы

| Класс | Назначение |
| --- | --- |
| `Ms3Documents\Ms3Documents` | Сервис: версия и пути |
| `Ms3Documents\Order\OrderDocumentService` | Предпросмотр и генерация по заказу |
| `Ms3Documents\Order\AutoGenerate` | Автогенерация по событиям заказа |
| `Ms3Documents\Mail\MailQueueProcessor` | Разбор очереди писем по cron |
| `Ms3Documents\Repository\MailQueueRepository` | Очередь писем в базе |
| `Ms3Documents\Order\OrderSnapshot` | Неизменяемые данные заказа |
| `Ms3Documents\Template\TemplateEngine` | Отрисовка HTML-шаблона |
| `Ms3Documents\Template\TemplateFieldCatalog` | Список доступных полей |
| `Ms3Documents\Buyer\BuyerSignature` | Подпись ссылки покупателя |
| `Ms3Documents\Mail\DocumentMailer` | Отправка сохранённого PDF |
| `Ms3Documents\Document\DocumentStorage` | Приватное хранилище файлов |
| `Ms3Documents\Security\Permissions` | Матрица прав |

## Расчёт сумм и НДС

Денежные суммы считаются в целых копейках, ставка НДС хранится в базисных пунктах. Расчёт получает неизменяемый снимок заказа, а не `msOrder`, поэтому генерация документа не может изменить заказ.

Корректировка равна разнице между итоговой суммой заказа в MiniShop3 и суммой товаров с доставкой. Она выводится отдельным полем `totals.adjustment_formatted`.

Dompdf 3.1.5 входит в пакет. Composer на сервере не нужен, зависимости уже лежат в `core/components/ms3documents/vendor`.
