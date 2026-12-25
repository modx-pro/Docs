---
title: FetchIt
description: Отправка форм MODX без перезагрузки страницы, с защитой от спама
categories: utilities
popular: true
logo: https://modstore.pro/assets/extras/fetchit/logo.png
author: GulomovCreative
modstore: https://modstore.pro/packages/utilities/fetchit
modx: https://extras.modx.com/package/fetchit
repository: https://github.com/GulomovCreative/FetchIt

items:
  - text: Быстрый старт
    link: quick-start
  - text: Сниппет FetchIt
    link: snippets/fetchit
  - text: Защита от спама
    link: protection
  - text: Настройки компонента
    link: settings
  - text: Селекторы
    link: selectors
  - text: Переход на FetchIt 4
    link: upgrade
  - text: Миграция с AjaxForm
    link: migration-from-ajaxform
  - text: Обработка своим сниппетом
    link: snippets/custom
  - text: JS API
    items:
      - text: Класс FetchIt
        link: frontend/class
      - text: Экземпляр класса FetchIt
        link: frontend/instance
      - text: События
        link: frontend/events
      - text: TypeScript
        link: frontend/typescript
  - text: Разметка форм
    link: examples/form/
    items:
      - text: Форма на Bootstrap
        link: examples/form/bootstrap
      - text: Форма на Bulma
        link: examples/form/bulma
      - text: Форма на UIkit
        link: examples/form/uikit
      - text: Форма на Fomantic-UI
        link: examples/form/fomantic
      - text: Форма на Pico.css
        link: examples/form/pico
      - text: Форма на Cirrus CSS
        link: examples/form/cirrus
      - text: Форма на Vanilla
        link: examples/form/vanilla
  - text: Готовые сценарии
    link: examples/scenarios/
    items:
      - text: Индикатор отправки
        link: examples/scenarios/loading
      - text: Благодарность вместо формы
        link: examples/scenarios/thank-you
      - text: Переход на другую страницу
        link: examples/scenarios/redirect
      - text: Маска телефона
        link: examples/scenarios/phone-mask
      - text: Загрузка файлов
        link: examples/scenarios/files
      - text: Несколько форм на странице
        link: examples/scenarios/multiple-forms
      - text: Цели в Метрике и Google Analytics
        link: examples/scenarios/analytics
      - text: Заявка в Telegram
        link: examples/scenarios/telegram
  - text: Всплывающие сообщения
    link: examples/notifications/
    items:
      - text: Notyf
        link: examples/notifications/notyf
      - text: SweetAlert2
        link: examples/notifications/sweetalert2
      - text: Notiflix.Notify
        link: examples/notifications/notiflix-notify
      - text: Toastify JS
        link: examples/notifications/toastifyjs
      - text: Awesome Notifications
        link: examples/notifications/awesome-notifications
      - text: AlertifyJS
        link: examples/notifications/alertifyjs
      - text: jGrowl
        link: examples/notifications/jgrowl
  - text: Модальные окна
    link: examples/modals/
    items:
      - text: Модальные окна на dialog
        link: examples/modals/dialog
      - text: Всплывающая форма на popover
        link: examples/modals/popover
      - text: Модальные окна a11y-dialog
        link: examples/modals/a11y-dialog
      - text: Модальные окна Micromodal.js
        link: examples/modals/micromodaljs
      - text: Модальные окна Bootstrap
        link: examples/modals/bootstrap
      - text: Модальные окна UIkit
        link: examples/modals/uikit
      - text: Модальные окна Fancybox
        link: examples/modals/fancybox
  - text: Валидация
    link: examples/validation/
    items:
      - text: Средствами браузера
        link: examples/validation/native
      - text: Валидация с помощью Zod
        link: examples/validation/zod
      - text: Валидация с помощью Valibot
        link: examples/validation/valibot
      - text: Валидация с помощью yup
        link: examples/validation/yup
      - text: Телефон и e-mail с validator.js
        link: examples/validation/validator
---

# FetchIt

Компонент для MODX Revolution 2 и 3. Отправляет HTML-формы через Fetch API без перезагрузки страницы и проверяет отправки на спам. Отправленную форму обрабатывает [FormIt](https://github.com/Sterc/FormIt) или ваш сниппет.

<!-- markdownlint-disable MD033 -->
<div class="hero">
<div class="hero-body">
<div class="hero-text">
<p class="hero-title">Формы на&nbsp;MODX <em>без&nbsp;перезагрузки</em> и&nbsp;с&nbsp;защитой от&nbsp;спама</p>
<p class="hero-lead">Обычная форма FormIt, которая отправляется через Fetch&nbsp;API.</p>
<ul>
<li>MODX&nbsp;2.8 и&nbsp;3</li>
<li>Поверх FormIt</li>
<li>Защита от&nbsp;спама без&nbsp;капчи</li>
<li>GPL-2.0</li>
</ul>
<a class="hero-star no-icon" href="https://github.com/GulomovCreative/FetchIt" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>Поставить звезду<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z"/></svg></a>
</div>
<img class="logo" src="/components/fetchit/images/layers-ru.svg" alt="Три слоя: сверху шаблон, под ним FetchIt, в основании FormIt" width="640" height="592">
</div>
</div>
<!-- markdownlint-enable MD033 -->

## Зачем

Когда посетитель отправляет обычную форму FormIt, страница перезагружается. FetchIt отправляет ту же форму в фоне: страница остаётся открытой, а ошибки полей и сообщение об успехе появляются прямо в форме. На сервере форму по-прежнему обрабатывает FormIt или ваш сниппет.

Ещё FetchIt проверяет отправки на спам. Обычно для этого ставят отдельный компонент.

Раньше эту задачу решал [AjaxForm](/components/ajaxform). 13 июня 2023 года команда MODX RSC [прекратила его поддержку](https://github.com/modx-pro/AjaxForm#readme) и рекомендует вместо него FetchIt. FetchIt, в отличие от него, работает без jQuery, а [защита от спама](/components/fetchit/protection) включена сразу после установки. Как перевести на него готовые формы: [Миграция с AjaxForm](/components/fetchit/migration-from-ajaxform).

## Возможности

- **Все параметры FormIt.** `&hooks`, `&validate`, `&emailTo` и другие пишутся прямо в вызове FetchIt и передаются в FormIt без изменений. Вместо FormIt можно указать [свой сниппет](/components/fetchit/snippets/custom).
- **Своя вёрстка.** Форма лежит в вашем чанке. Чтобы FetchIt знал, куда вывести текст, добавьте [атрибуты](/components/fetchit/selectors): `data-error` для ошибки поля, `data-success` и `data-validation-error` для сообщений всей формы.
- **Работа без JavaScript.** Если скрипты в браузере не работают, форма с FormIt отправится с перезагрузкой страницы, а сообщения и введённые значения выведет FormIt. С включённой капчей или proof-of-work (задачей, которую браузер решает перед отправкой) такая форма не пройдёт: им нужен JavaScript.
- **[Защита от спама](/components/fetchit/protection).** Сразу включены четыре проверки: одноразовый токен, минимальное время заполнения, скрытое поле-ловушка и лимит отправок. Дополнительно можно включить proof-of-work и капчу: Cloudflare Turnstile, Google reCAPTCHA v3, Яндекс SmartCaptcha или hCaptcha. Свои правила добавляются плагином, а [виджет на панели управления](/components/fetchit/protection#schyotchiki-otkazov) показывает, сколько отправок отклонено и почему.
- **Без сторонних библиотек.** Со стороны загружается только скрипт сервиса капчи, если вы её включили.
- **[Уведомления](/components/fetchit/examples/notifications/).** Можно включить встроенные или показывать ответ через Bootstrap, SweetAlert2 и другие библиотеки.
- **[События JavaScript](/components/fetchit/frontend/events).** Форма сообщает о каждом шаге отправки событиями `fetchit:*`. В них можно дополнить данные, отменить отправку или открыть модальное окно.
- **[Ход загрузки файлов](/components/fetchit/examples/scenarios/files#hod-zagruzki).** Пока форма с файлами отправляется, можно показать полосу загрузки или процент на кнопке. Готовые варианты есть в сценарии.
- **[Переход после отправки](/components/fetchit/snippets/fetchit#perehod-posle-otpravki).** После успеха посетителя можно перевести на другую страницу хуком `redirect` из FormIt или параметром `&redirectTo`.
- **[Таймаут и повторы](/components/fetchit/snippets/fetchit#taymaut-i-povtory).** При плохой связи скрипт может отправить форму ещё раз сам. Если первая попытка дошла, сервер вернёт готовый ответ и не обработает форму повторно.
- **[Формы, загруженные позже](/components/fetchit/snippets/fetchit#formy-zagruzhennye-pozzhe).** Форма может появиться уже после загрузки страницы: в модальном окне через AJAX, в списке pdoPage или mFilter2. Код для её запуска писать не нужно.
- **[Ошибки для программ экранного доступа](/components/fetchit/selectors#dostupnost-oshibok).** После ответа с ошибками курсор переходит в первое неверно заполненное поле, и программа читает вместе с полем текст ошибки.
- **[Content-Security-Policy](/components/fetchit/frontend/class#content-security-policy).** Формы работают и на сайте, где политика безопасности запрещает скрипты, встроенные в HTML.
- **[Типы для TypeScript](/components/fetchit/frontend/typescript).** Файл с типами входит в пакет.
- **Несколько форм на странице.** Каждая работает со своими параметрами и своим обработчиком. Для этого вызовы сниппета должны отличаться хотя бы одним параметром.
- **Fenom и чанки в файлах (`@FILE`).** Работают через pdoTools на MODX 2 и MODX 3.

## Установка

Через Менеджер пакетов:

- [modstore.pro](https://modstore.pro/packages/utilities/fetchit) ([как подключить репозиторий](https://modstore.pro/faq))
- [extras.modx.com](https://extras.modx.com/package/fetchit)

Либо соберите установочный пакет из исходников на [GitHub](https://github.com/GulomovCreative/FetchIt).

FetchIt 4 подходит и для MODX 2.8, и для MODX 3. Раньше это были разные версии: 1.x и 3.x. Новый пакет ставится поверх установленного, системные настройки и чанки сохраняются. Что в вашем коде может понадобиться поправить: [Переход на FetchIt 4](/components/fetchit/upgrade).

Если FormIt на сайте ещё нет, он установится вместе с FetchIt.

Дальше: [Быстрый старт](/components/fetchit/quick-start).

## Требования

- MODX Revolution 2.8+ или 3.x.
- PHP 7.4 и новее.
- FormIt, если формы не обрабатывает ваш сниппет.
- pdoTools, если чанки форм написаны на Fenom или лежат в файлах.

<!-- markdownlint-disable-next-line MD033 -->
<style scoped>
.hero {
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin: 24px 0;
  border: 1px solid #2a313b;
  border-radius: 20px;
  background: radial-gradient(ellipse 75% 100% at 50% 100%, rgb(0 166 244 / .4), rgb(20 70 200 / .22) 45%, transparent) #07090c;
  color: #f3f5f7;
}

.hero::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  background:
    linear-gradient(rgb(255 255 255 / .08) 1px, transparent 1px) center bottom / 48px 48px,
    linear-gradient(90deg, rgb(255 255 255 / .08) 1px, transparent 1px) center bottom / 48px 48px;
  -webkit-mask: radial-gradient(ellipse 70% 90% at 60% 75%, #000, transparent);
  mask: radial-gradient(ellipse 70% 90% at 60% 75%, #000, transparent);
}

.hero-body {
  display: grid;
  gap: 16px;
  padding: 24px 20px 12px;
}

.hero p {
  margin: 0;
}

.hero .hero-title {
  font-size: clamp(18px, 6.6cqi, 34px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -.02em;
  text-wrap: balance;
}

.hero em {
  display: block;
  color: #5cc8fa;
  font-style: normal;
}

.hero .hero-lead {
  margin-top: 12px;
  color: #a3acb9;
  font-size: 15px;
  line-height: 1.5;
}

.hero ul {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 18px 0 0;
  padding: 0;
  color: #a3acb9;
  font-size: 13px;
  line-height: 20px;
  list-style: none;
}

.hero li {
  position: relative;
  margin: 0;
  padding-left: 13px;
}

.hero li::before {
  content: '';
  position: absolute;
  top: 7px;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #00a6f4;
}

.hero .hero-star {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 8px 14px;
  border-radius: 10px;
  background: #f3f5f7;
  color: #07090c;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  text-decoration: none;
  transition: background-color .15s;
}

.hero .hero-star:hover {
  background: #d5dbe2;
}

.hero .hero-star:focus-visible {
  outline: 2px solid #5cc8fa;
  outline-offset: 3px;
}

.hero img {
  width: min(100%, 300px);
  margin: 0 auto;
}

@container (min-width: 560px) {
  .hero-body {
    grid-template-columns: 56% 1fr;
    align-items: center;
    gap: 8px;
    padding: 8px 12px 8px 32px;
  }

  .hero-text {
    padding-block: 20px;
  }

  .hero .hero-title {
    font-size: clamp(24px, 4.1cqi, 34px);
  }

  .hero img {
    width: 100%;
  }
}
</style>
