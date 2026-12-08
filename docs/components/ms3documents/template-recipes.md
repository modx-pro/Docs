---
title: Рецепты шаблонов
description: Готовые фрагменты HTML для счёта, условий, опций и платёжной ссылки
---

# Рецепты шаблонов

Примеры можно вставлять в **HTML-шаблон** и проверять кнопкой **Предпросмотр**. Пути взяты из [Полей шаблонов](fields). Устройство редактора: [Шаблоны документов](templates). Готовые шаблоны из поставки: [Системные шаблоны](system-templates).

```html
<article class="doc">
  <h1>{{ document.title }} № {{ document.number }}</h1>
  <p>{{ document.date }}</p>

  <p>{{ company.name }}, ИНН {{ company.inn }}</p>

  <table>
    <thead>
      <tr><th>№</th><th>Наименование</th><th>Кол-во</th><th>Сумма</th></tr>
    </thead>
    <tbody>
      {{#items}}
      <tr>
        <td>{{ position }}</td>
        <td>{{ name }}</td>
        <td>{{ count }}</td>
        <td>{{ cost_formatted }}</td>
      </tr>
      {{/items}}
    </tbody>
  </table>

  <p>Итого: {{ totals.gross_formatted }}</p>
  <p>НДС: {{ totals.vat_formatted }}</p>
  {{^items}}<p>В заказе нет позиций.</p>{{/items}}
</article>
```

## Банковские реквизиты только при заполнении

```html
{{#company.has_bank}}
<p>
  {{ company.bank_name }},
  р/с {{ company.bank_account }},
  БИК {{ company.bank_bik }}
</p>
{{/company.has_bank}}
```

<code v-pre>{{#...}}</code> показывает блок, когда значение не пустое и не `false`. Для обратного условия используйте <code v-pre>{{^...}}</code>.

## Корректировка, если она есть

```html
{{#totals.has_adjustment}}
<p>Корректировка: {{ totals.adjustment_formatted }}</p>
{{/totals.has_adjustment}}
```

## Подпись руководителя

```html
{{#company.has_director}}
<p>
  {{ company.director_title }}
  ______________ / {{ company.director_name }}
</p>
{{/company.has_director}}
```

## Опции позиции

```html
{{#items}}
<p>{{ position }}. {{ name }}</p>
{{#options}}<small>{{ caption }}: {{ value }}</small>{{/options}}
{{/items}}
```

Внутри <code v-pre>{{#options}}</code> доступны `key`, `caption` и `value`. Отдельное поле опции можно вывести напрямую: <code v-pre>{{ option_material }}</code>.

## Обращение к родительскому блоку

Внутри позиции `../` поднимается к заказу:

```html
{{#items}}
<tr>
  <td>{{ name }}</td>
  <td>Заказ {{ ../order.num }}</td>
</tr>
{{/items}}
```

## Платёжная ссылка

```html
{{#payment.link}}
<p><a href="{{ . }}">Оплатить заказ</a></p>
{{/payment.link}}
```

Внутри блока `.` означает текущее значение. Ссылка появится, только если в JSON-настройках шаблона включён `include_payment_link`, а MiniShop3 уже сохранил ссылку на оплату.

## JSON-настройки

```json
{
  "vat_rate": 20,
  "prices_include_vat": true,
  "delivery_taxable": false,
  "include_payment_link": true
}
```

Пример задаёт НДС 20%, считает цены включёнными в НДС, не облагает доставку и разрешает печать платёжной ссылки. Ключи описаны в [JSON-настройках шаблона](templates#template-settings).

## Что проверить

- Каждый блок <code v-pre>{{#name}}</code> закрыт <code v-pre>{{/name}}</code> с тем же именем.
- Массив выводится блоком, а не <code v-pre>{{ name }}</code>.
- Для необязательного поля есть условие или осмысленное пустое значение: отсутствующий путь даёт пустую строку.
- Значения экранируются автоматически. Вставлять готовый HTML из данных заказа нельзя, вывода без экранирования нет.
