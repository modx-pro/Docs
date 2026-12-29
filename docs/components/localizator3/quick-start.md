---
title: Быстрый старт
description: Установка Localizator3, языки, pdoTools и первый вывод на сайте
---

# Быстрый старт

## Требования

| Требование | Описание |
| --- | --- |
| MODX Revolution | 3.0+ |
| PHP | 8.2+ |
| VueTools | 1.1.2-pl+ |
| pdoTools | 2.11.3-pl или новее |
| ЧПУ | включены |

## Шаг 1: Установка

1. Подключите провайдер [modstore.pro](https://modstore.pro/info/connection).
2. Установите **VueTools**, затем **Localizator3**.
3. **Управление → Очистить кэш**.

## Шаг 2: Язык по умолчанию

В системных настройках задайте `localizator3_default_language` ключом одного из языков, например `ru`. Пустой ключ заменяется первым активным языком по рангу. Без настройки и без активного языка автоперевод в менеджере и CLI `translate_resources.php` останавливаются с ошибкой.

## Шаг 3: Языки и локализации

1. Откройте меню **Localizator3** (страница «Локализации») и создайте языки:
   - «Ключ локализации» (`ru`, `en`)
   - «Название»
   - «HTTP HOST»
   - «Ключ языка»
   - «Активно»
2. В форме TV включите «TV доступно в локализациях» у нужных полей.
3. У ресурса откройте вкладку **Локализация**, выберите язык и сохраните локализацию. Кнопка «Автоматический перевод» включается у уже сохранённой записи. Затем заполните поля или запустите автоперевод.

Во вкладке **Локализация** доступны: компактный **обзор переводов** (активное состояние и процент заполненных полей), **дублирование** локализации из другого языка, **пакетный перевод** нескольких языков. При переключении языка, если есть изменения, которые ещё не сохранены, открывается диалог: «Сохранить и переключить», «Отбросить и переключить» или «Остаться». Предупреждение о закрытии вкладки появляется и при таких изменениях.

Вкладка **Словарь** на странице **Localizator3** выводит ключи лексикона `localizator3:site` с поиском, фильтром по `cultureKey` и пагинацией. Список, создание и правка идут через процессоры `Workspace/Lexicon/*`, автоперевод — через `mgr/lexicon/translate`. Нужно право `lexicons`.

Адреса вида `site.example/en/`: [Системные настройки](settings#localizations-like-siteexampleen).

## Шаг 4: Вывод контента на сайте

Поле `content` идёт в `localizator3_content`. В Fenom: `{$_modx->resource.localizator3_content}`. Поля ресурса подменяются локализованными значениями.

Списки ресурсов выводите через **getLocalizedResources**: он сам локализует поля ресурса.

Резолвер пишет `pdotools_fetch_class` = `ModxPro\PdoTools\FetchLocalizator`. Класс грузится через `bootstrap.php` / Composer PSR-4 и плагин на `OnMODXInit`.

`FetchLocalizator` нужен для прямых вызовов `pdoResources` и `pdoMenu`. Он даёт те же поля, локализованные TV и префикс языка в ссылке.

```mermaid
flowchart TD
  A[getLocalizedResources] --> B[getListingQuery]
  B --> C[pdoResources или pdoMenu или msProducts]
  D[pdotools_fetch_class] --> E[FetchLocalizator]
  E --> C
```

::: code-group

```fenom
{'!getLocalizedResources' | snippet : [
  'snippet' => 'pdoMenu',
  'parents' => 0,
  'level' => 1,
]}
```

```modx
[[!getLocalizedResources?
  &snippet=`pdoMenu`
  &parents=`0`
  &level=`1`
]]
```

:::

Переключатель: [Переключение языков](switch-languages).

## Что дальше

- [Системные настройки](settings): переводчики, 404, CLI
- [Сниппет getLocalizedResources](snippet-localizator): pdoMenu, товары, mSearch, Fenom
- [Атрибут hreflang](hreflang-attribute) и [sitemap](sitemap-formation)
