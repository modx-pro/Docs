---
title: Сниппет getLocalizedResources
description: Параметры и примеры getLocalizedResources, getLocalizedField, getCurrentLanguage и Fenom-модификаторов
---

# Сниппет getLocalizedResources

Выборка ресурсов с учётом текущей локализации. Запускает другой сниппет (pdoResources, pdoMenu, msProducts, ms3Products и др.) и подключает таблицу локализаций.

Поля `pagetitle`, `longtitle`, `menutitle`, `description`, `introtext`, `content` подмешиваются из `localizator3_content`. `seotitle` и `keywords` в `SELECT` выборки нет.

- Без `localizator3_default_from_resource` пустая ячейка берёт значение из документа.
- С `localizator3_default_from_resource` и ключом, отличным от базового, пустая ячейка остаётся пустой; отсутствующая строка (`id IS NULL`) берёт значение из документа.
- Пустой `menutitle` берёт локализованный `pagetitle`, иначе — `menutitle` документа.

Прямой `pdoResources` или `pdoMenu` с классом выборки `ModxPro\PdoTools\FetchLocalizator` подмешивает те же поля, если join `localizator` ещё не передан. Обёртка `getLocalizedResources` добавляет join сама. Старый `pdoFetchLocalizator` этого не делает.

- `uri` в строках выборки — без ведущего слэша (`en/page.html`).
- `link` через `makeUrl` — с ведущим слэшем.
- Для базы `/` префикс языка не ставится.
- Префикс записывает только `FetchLocalizator`.

## Параметры

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **snippet** | `pdoResources` | Имя сниппета для запуска. Допустима форма `имя@набор` свойств |
| **class** | `modResource` | Класс объекта. Для `msProducts` и `ms3Products` подставляется класс товара MiniShop3 |
| **localizator3_key** | текущий | Ключ языка. В SQL подставляется как есть, регистр не выравнивается |
| **onlyWithLocalization** | Нет | INNER JOIN только к строкам с тем же ключом и `active = 1`. При `localizator3_default_from_resource` и ключе по умолчанию `getListingQuery` не строит join: параметр ничего не фильтрует |

Параметры `where`, `leftJoin`, `innerJoin` и `select` обёртка объединяет с запросом локализации и передаёт внутреннему сниппету уже готовыми. Остальные параметры передаются во внутренний сниппет без изменений.

## Примеры

### Вывод через pdoMenu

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

### Вывод ресурсов через pdoPage

::: code-group

```fenom
{'!pdoPage' | snippet : [
  'element' => 'getLocalizedResources',
  'snippet' => 'pdoResources',
  'parents' => 0,
  'limit' => 10,
  'tpl' => '@INLINE <li><a href="/{$uri}">{$pagetitle}</a></li>',
]}
```

```modx
[[!pdoPage?
  &element=`getLocalizedResources`
  &snippet=`pdoResources`
  &parents=`0`
  &limit=`10`
  &tpl=`@INLINE <li><a href="/[[+uri]]">[[+pagetitle]]</a></li>`
]]
```

:::

### Товары MiniShop3

Имена `msProducts` и `ms3Products` поддерживаются одинаково. Товар наследует ресурс: локализация лежит в `localizator3_content` по `resource_id`. Вкладка **Локализация** открывается и у `msProduct`.

::: code-group

```fenom
{'!getLocalizedResources' | snippet : [
  'snippet' => 'ms3Products',
  'parents' => 5,
  'tpl' => '@INLINE <div><a href="/{$uri}">{$pagetitle}</a></div>',
  'onlyWithLocalization' => 1,
]}
```

```modx
[[!getLocalizedResources?
  &snippet=`ms3Products`
  &parents=`5`
  &tpl=`@INLINE <div><a href="/[[+uri]]">[[+pagetitle]]</a></div>`
  &onlyWithLocalization=`1`
]]
```

:::

## Опции MiniShop3

| Модель | Назначение |
| --- | --- |
| `locOption` | caption и description опции по `option_id` и языку |
| `locProductOption` | value опции товара по `product_option_id` и языку |

```fenom
{$option_id | locoptioncaption}
{$option_id | locoptioncaption : 'По умолчанию'}
{$product_option_id | locproductoptionvalue}
{$product_option_id | locproductoptionvalue : '—'}
```

`description` опции через PHP `localizator::getLocalizedOptionDescription($option_id, $default)`. Отдельного Fenom-модификатора нет.

При `localizator3_default_from_resource` и ключе языка по умолчанию `locoptioncaption` и `locproductoptionvalue` возвращают второй аргумент или пустую строку и не читают `locOption` / `locProductOption`.

## Поиск mSearch

Плагин на событиях mSearch добавляет в индекс поля вида `{ключ}-{поле}`: `en-pagetitle`, `en-content`. Сохранение локализации переиндексирует ресурс через `OnSaveLocalization`, если установлен mSearch и ресурс опубликован, не удалён и доступен для поиска. Ошибки индексации пишутся в журнал и не прерывают сохранение. Ручная переиндексация каталога нужна после смены набора полей или массовых правок в обход формы.

Для языка, отличного от `localizator3_default_language`, в вызове mSearch обычно нужен параметр `fields` с префиксами ключа. Контракт сниппета mSearch сверяйте по его документации.

## Фильтры mFilter

Пакет сам подключает типы mFilter на `OnMFilterInit`: список `localizator` и число с `"localizator": true` для `tv`, `resource` и опций. Поля `parent`, `template`, `alias`, `menuindex` и `published` не переводятся. Подписи берите из лексикона, загруженного через `localizator3_mfilter_lexicon`, ссылками `@LEXICON:ключ`. Набор фильтров и ключи лексикона задаются в mFilter.

Список фильтров и параметры вызова сниппета смотрите в [документации mFilter](/components/mfilter/).

## Поле другого ресурса

Сниппет `getLocalizedField`:

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **id** | текущий ресурс | ID ресурса. Пустые `null` и `''` берут текущий ресурс. Явный `&id` нужен для чужого ресурса |
| **field** | `pagetitle` | Поле или TV |
| **language** | текущий | Ключ языка |
| **default** | пусто | Запасное значение. Настройка выключена: после пустой активной локализации и пустого поля документа. Настройка включена и ключ не базовый: `default` даже если поле документа заполнено. Настройка включена и ключ базовый: локализация не читается, пустое поле ресурса отдаёт `default` |

::: code-group

```fenom
{'!getLocalizedField' | snippet : [
  'id' => 12,
  'field' => 'pagetitle',
  'language' => 'en',
]}
```

```modx
[[!getLocalizedField?
  &id=`12`
  &field=`pagetitle`
  &language=`en`
]]
```

:::

При `localizator3_default_from_resource = true` и ключе `localizator3_default_language` значение берётся из полей ресурса. Строка `localizator3_content` не читается, даже с `active` = 1.

Для другого ключа:

- в запрос входит `active` = 1;
- пустая или неактивная локализация отдаёт `default`, не поле или TV документа.

Для TV:

- флажок `localizator3_enabled` нужен, чтобы читать `locTemplateVarResource` (не на базовом языке при `localizator3_default_from_resource`);
- на базовом языке в этом режиме TV документа берётся без флажка;
- чужой ключ без флажка, без опубликованной строки или с пустой ячейкой отдаёт `default`;
- пустая строка — не значение; `0` — значение.

В веб-контексте неопубликованный или удалённый ресурс сразу отдаёт `default` (до чтения локализации). Модификатор `locfield` этот фильтр не повторяет. Аргумент `language` / ключ в `locfield` через `resolveLanguageKey`: `EN` и `en` ищут сохранённый ключ.

## Текущий язык: `getCurrentLanguage`

Сниппет возвращает поле текущего языка: ключ, `cultureKey`, название или `http_host`.

| Название | По умолчанию | Описание |
| --- | --- | --- |
| **field** | `key` | `key`, `cultureKey`, `name` или `http_host`. `key` берётся из `localizator3_key` без запроса к базе. Пустой `cultureKey` заменяется на `key`; `name` и `http_host` читаются из записи языка |
| **format** | пусто | `json` возвращает JSON-строку |

Без `localizator3_key` результат пустой; с `format=json` это `""`. Для `name` и `http_host` без записи языка результат тоже пустой.

::: code-group

```fenom
{'!getCurrentLanguage' | snippet : ['field' => 'key']}
{'!getCurrentLanguage' | snippet : ['field' => 'name', 'format' => 'json']}
```

```modx
[[!getCurrentLanguage? &field=`key`]]
[[!getCurrentLanguage? &field=`name` &format=`json`]]
```

:::

## Модификатор `locfield`

Нечисловой первый аргумент: имя поля текущего ресурса.

```fenom
{'pagetitle' | locfield}
{$id | locfield : 'pagetitle'}
{$id | locfield : 'introtext'}
```

## TV в локализациях

На форме TV включите «TV доступно в локализациях» — поле появится на вкладке **Локализация**.

В выборке `includeTVs` у `pdoResources` читает локализованное значение по имени TV, если флажок включён и класс выборки — `FetchLocalizator`. Без флажка остаётся TV документа.

Автоперевод обходит вложенные поля MIGX, только если имя TV есть в `localizator3_translate_fields`. В списке по умолчанию таких имён нет.
