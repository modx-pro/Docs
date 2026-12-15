---
title: Быстрый старт
description: Установка msReviews и первый блок отзывов на карточке товара MiniShop3
---

<!-- TODO: translate from docs/components/msreviews/quick-start.md -->

# Быстрый старт

На карточке появятся сводка рейтинга, список отзывов, форма и JSON-LD.

```mermaid
flowchart TB
  subgraph install [Установка]
    A1[ModStore + MiniShop3 + pdoTools + VueTools]
    A2[Install msReviews]
    A3[Очистить кэш]
    A1 --> A2 --> A3
  end
  subgraph site [Витрина]
    B1[Сниппеты в шаблоне msProduct]
    B2[Очистить кэш]
    B3[Открыть карточку]
    B1 --> B2 --> B3
  end
  install --> site
```

## Требования

| Требование | Версия |
| --- | --- |
| MODX Revolution | 3.0.3+ |
| PHP | 8.2+ |
| MiniShop3 | установлен |
| VueTools | 1.1.2+ (для CMP) |
| pdoTools | 3.0+ (обязателен: чанки на Fenom) |

## Шаг 1: Установка пакета

1. [Подключите ModStore](https://modstore.pro/info/connection).
2. **Extras → Installer → Download Extras** — **msReviews** → **Download** → **Install**.
3. Нужны **MiniShop3** и **[pdoTools]/en/components/pdotools/) 3.0+**.
4. **Настройки → Очистить кэш**.

Пакет: [msReviews на modstore.pro](https://modstore.pro/packages/ecommerce/msreviews). Обновление с 1.1: [Обновление до 1.2](upgrade-1.2).

### После установки

| Элемент | Ожидание |
| --- | --- |
| Сниппеты | 17 сниппетов витрины (см. [обзор](snippets/index)) |
| Чанки | `tplReviewItem`, `tplReviewForm`, `tplRatingSummary` и др. |
| Плагины | **msReviews Order status**, **msReviews Product resource tab**, **msReviews Storefront cache** — включены |
| CMP | **Extras → msReviews** (Vue 3) |
| Таблицы | `msreviews_reviews`, `msreviews_aggregate`, `msreviews_questions`, `msreviews_answers`, `msreviews_media`, `msreviews_tokens`, `msreviews_request_queue`, `msreviews_moderation_log`, `msreviews_spam_signals`, `msreviews_rl`, `msreviews_review_votes`. К именам добавляется префикс таблиц MODX |

<!-- ![Вкладка «Отзывы» на ресурсе товара](/components/msreviews/screenshots/resource-product-tab.png) -->

## Шаг 2: Блок на карточке товара

В шаблоне **msProduct** некэшированные вызовы. `product_id` — id ресурса страницы.

::: code-group

```fenom
{'!msReviewsLexiconScript' | snippet}
{'!msRatingSummary' | snippet : ['product_id' => $_modx->resource.id]}
{'!msReviews' | snippet : ['product_id' => $_modx->resource.id, 'showStats' => 0]}
{'!msReviewForm' | snippet : ['product_id' => $_modx->resource.id]}
<div class="msreviews-qna-stack">
  {'!msQuestionForm' | snippet : ['product_id' => $_modx->resource.id, 'showHeading' => 0]}
  {'!msQuestions' | snippet : ['product_id' => $_modx->resource.id]}
</div>
{raw ('!msReviewSchema' | snippet : ['product_id' => $_modx->resource.id])}
```

```modx
[[!msReviewsLexiconScript]]
[[!msRatingSummary? &product_id=`[[*id]]`]]
[[!msReviews? &product_id=`[[*id]]` &showStats=`0`]]
[[!msReviewForm? &product_id=`[[*id]]`]]
<div class="msreviews-qna-stack">
[[!msQuestionForm? &product_id=`[[*id]]` &showHeading=`0`]]
[[!msQuestions? &product_id=`[[*id]]`]]
</div>
[[!msReviewSchema? &product_id=`[[*id]]`]]
```

:::

Порядок вызовов и альтернативы (`msReviewsHub`, вкладки): [Страница товара](frontend/product).

<!-- ![Блок отзывов на странице товара](/components/msreviews/screenshots/storefront-pdp.png) -->

### Fenom и JSON-LD

При `auto_escape` оборачивайте `msReviewSchema` в `{raw (...)}`, иначе тег `<script type="application/ld+json">` экранируется.

Перед формами нужен **`msReviewsLexiconScript`** — переводы для JS (`window.msrLexicon`).

## Шаг 3: Системные настройки

| Ключ | Рекомендация |
| --- | --- |
| `msreviews_request_order_statuses` | ID статусов MS3 для письма «оставьте отзыв» |
| `msreviews_cron_key` | Секрет для cron-обработки очереди писем |
| `msreviews_auto_publish_verified` | `1`, если verified-отзывы публикуются сразу |
| `msreviews_auto_publish_guest` | `0`, если гостевые отзывы идут на модерацию |

Полный справочник: [Системные настройки](settings).

## Шаг 4: Очередь писем (cron)

Плагин **msReviews Order status** ставит записи в очередь при смене статуса заказа. Отправка:

- кнопка **Обработать очередь** во вкладке **Операции** CMP
- или cron **POST** на `assets/components/msreviews/connector.php`. Тело `application/x-www-form-urlencoded`:

```text
action=request/process&key=ВАШ_msreviews_cron_key
```

Ключ читается только из тела (`key` или `k`). Значение в адресе запроса не подходит. Пустой ключ в настройке, неверный ключ и ключ только в URL дают **403** и `msr_err_forbidden`.

## Шаг 5: Проверка

1. **Настройки → Очистить кэш**.
2. Откройте карточку товара: сводка, форма, список (если есть опубликованные отзывы).
3. Отправьте тестовый отзыв — проверьте **Extras → msReviews → Отзывы**.
4. На ресурсе товара — вкладка **Отзывы** (сводка только для чтения).

## Дальше

- [Обновление до 1.2](upgrade-1.2) — Fenom, data-msr, письма модератору
- [Интеграция](integration) — каталог, главная, фильтры, pdoPage, data-контракт
- [Сниппеты](snippets/index) — параметры каждого вызова
- [Админка](manager) — модерация и импорт CSV
