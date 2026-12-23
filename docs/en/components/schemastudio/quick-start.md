---
title: Quick start
---

# Quick start

## Requirements and installation

| MODX branch | Minimum configuration | Highest tested configuration |
|---|---|---|
| 2.8.x | MODX 2.8.6 / PHP 7.4 | MODX 2.8.10 / PHP 8.3 |
| 3.x | MODX 3.0.4 / PHP 8.1 | MODX 3.2.5 / PHP 8.5 |

The `json` and `pdo_mysql` extensions are required. All four combinations passed native clean installation and CLI JSON-LD smoke checks on Linux for the final 0.2.7-pl package. The preceding candidate also passed PHP 7.4–8.3 with MODX 2.8.10 and PHP 8.1–8.5 with MODX 3.2.5. This is not a full matrix of intermediate releases, HTTP, ACL, or upgrade tests. Native installation on Windows has not been established. Technical minima are not security recommendations: use current patched MODX releases and a supported PHP branch compatible with your CMS. [MODX requirements](https://docs.modx.com/current/en/getting-started/server-requirements) · [Supported PHP branches](https://www.php.net/supported-versions.php).

Back up your files and database together and test on staging first. Download `schemastudio-0.2.7-pl.transport.zip` from the [official releases](https://github.com/dim2710/SchemaStudio-Open/releases), not the source ZIP. Verify SHA-256 and the signature using [VERIFY.md](https://github.com/dim2710/SchemaStudio-Open/blob/v0.2.7-pl/VERIFY.md). Install or upgrade through native MODX package management. Check the installed version and installation log. Do not uninstall before upgrading. If an install fails partially, stop and restore the verified paired backup. Do not use `chmod 777`. Keep the MODX core inaccessible over HTTP.

After installation, sign in to the manager as an authenticated user with sudo permission and open **Components (Компоненты) > SchemaStudio**. The package manager should show the installed version:

![MODX package manager showing SchemaStudio 0.2.7-pl on the QA site](./images/manager/01-package-manager.png)

## First configuration

Open **Components (Компоненты) > SchemaStudio**. The component has five tabs: **Обзор** (Overview), **Глобальные сущности** (Global entities), **Шаблоны** (Templates), **Ресурсы** (Resources), and **Настройки** (Settings).

A fresh install has publication turned off and automatic output selected. Configure the component while publication is off. If you are working on an existing live site, do not disable existing output without agreement.

![Settings and environment diagnostics in 0.2.7-pl on the QA site, with publication already enabled](./images/manager/25-output-settings.png)

1. In **Settings (Настройки)**, leave publication off while configuring a fresh installation.
1. Open **Templates (Шаблоны)**, select the template of an existing published page, and click **Open (Открыть)**.
1. Enable **Микроразметка включена** (Structured data enabled). Click **+ Добавить блок** (+ Add block), select **Веб-страница** (WebPage), and click **Добавить** (Add).
1. Map the name to the resource field `pagetitle`, description to `description`, and URL to the automatic URI source. Choose a published page under **Тестовый ресурс** (Test resource).
1. Open **Предпросмотр JSON-LD** (JSON-LD Preview), review the graph and diagnostics, and then click **Сохранить** (Save).
1. In Settings, enable **Публиковать микроразметку на сайте** (Publish structured data on the site), choose automatic placement, and save. Check the public page source for an `application/ld+json` script. Global entities can be added later.

![SchemaStudio 0.2.7-pl overview on the QA site](./images/manager/02-overview.png)

## Glossary

- **WebPage (Веб-страница)** — the page entity, with title, description, URL, language, and optionally a main entity.
- **BreadcrumbList (Хлебные крошки)** — the breadcrumb trail built from the actual navigation hierarchy.
- **Service (Услуга)** — a service page entity, with name, description, URL, optional image, and price data.
- **ItemList (Связанные услуги)** — in SchemaStudio, a related-services list, not a generic item list.
- **OfferCatalog (Каталог услуг)** — a catalog of offers, built from child resources.
- **FAQPage (Вопросы и ответы)** — a question-and-answer page built from JSON questions and answers.
- **Organization, WebSite, LocalBusiness** — global entities for the organization, website, and physical business location when real data exists.
- **JSON-LD** — the JSON script output that carries the structured data.
- **Graph** — the connected set of entities generated for a page.

- **Template** — the MODX page layout; all inheriting pages share its SchemaStudio configuration.
- **TV (template variable)** — an extra field on a MODX resource.
- **Context** — a site area such as `web`.
- **Source** — where a property gets its value, such as a resource field, TV, or manual value.
