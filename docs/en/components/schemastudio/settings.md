---
title: Configuration
---

# Configuration

## Global entities

Open **Глобальные сущности** (Global entities). Global settings are stored by MODX context. Enable **Глобальная разметка включена** (Global markup enabled) and set **Канонический URL сайта** (Canonical site URL) to the absolute public HTTP(S) URL. If it is blank, the stored `site_url` is used explicitly; it is not inferred from the incoming Host header. The public demo uses `https://demo.dmitriy-bezladniy.ru/`; the local URL in the older screenshots belongs to the previous training site. Use the actual canonical URL of your site.

![Global entities overview showing the MODX context and canonical site URL](./images/manager/21-global-overview.png)

For Organization, choose the model that matches reality: an organization without a physical location, a single LocalBusiness, or a separate branch Organization plus LocalBusiness. For LocalBusiness, provide a real name, street, locality, and country. The demo Organization has no physical location, and it does not use fake contact information:

![Organization fields for the demo site, without a fake physical location](./images/manager/22-global-organization.png)

Add WebSite as a separate enabled entity with its name, URL, and language. The demo uses `ru`; use `en-US` only when that is the actual site language. Set relations explicitly: **Издатель сайта** (Site publisher), **Поставщик услуг** (Service provider), **Связать WebPage с WebSite** (Link WebPage to WebSite), and **Добавить publisher к WebPage** (Add publisher to WebPage). Confirm a common provider for nested services only if it is true. Keep the `#organization` and `#website` IDs consistent across pages. Preview and save your global settings. Globals complement a nonempty local graph; they are not a standalone graph.

![WebSite entity and its relation fields in Global entities](./images/manager/23-global-website.png)

## Prepare template variables (TVs)

Reuse existing fields if the site already has them. To follow the demo, create TVs in the MODX Elements tree, assign them to the relevant templates, and enter values on each resource.

| TV | Purpose | Example |
|---|---|---|
| `climatepro_price` | Service price | `12900` |
| `climatepro_currency` | Currency code | `RUB` |
| `climatepro_image` | Service image | Absolute image URL |
| `climatepro_related` | Related resource IDs | `4,5` |
| `climatepro_faq` | Questions and answers | JSON array (see below) |

Assign the first four TVs to the service template and the last to the FAQ template. A text TV works for simple values; use a multiline text field for JSON. Save the TV definitions and resources. Then select the appropriate TVs in SchemaStudio. The component does not add prices or service cards to the visible page; those must already be present on the site.

## Template editor

Open **Шаблоны** (Templates), choose a template, and click **Открыть** (Open). Make sure **Микроразметка включена** (Structured data enabled) is checked. Click **+ Добавить блок** (+ Add block), choose a block, and click **Добавить** (Add). Select a **Тестовый ресурс** (Test resource) to target a specific page. Editing a template affects every resource that inherits it, not only the test page.

![Template list in SchemaStudio](./images/manager/03-templates.png)

Each block has properties: an enabled checkbox, a source, a field or value, and a result. Required properties may be locked. A star and diagnostics indicate schema requirements. Add or remove blocks as needed; there is no extra per-block switch outside the block properties. Sources include **Поле ресурса** (Resource field), **TV-параметр** (TV parameter), **Ручное значение** (Manual value), **Автоматический URI** (Automatic URI), and **Ключ JSON** (FAQ JSON key) where applicable.

Standard fields include `pagetitle` and `description`; the URL is automatic. A TV source uses saved text or an ordinary default, must be assigned to the actual resource template, and must be allowed by MODX ACL. Public output includes only TVs that anonymous visitors can access. Dynamic bindings such as `@INHERIT`, `@CHUNK`, `@SELECT`, and `@FILE`, MODX tags, and custom output renderers are not executed; supply ready public values and use an absolute URL where needed. Never put private data into public markup.

![Block catalog showing the six supported blocks](./images/manager/04-block-catalog.png)

## Six supported blocks

### WebPage (Веб-страница)

Map title from `pagetitle`, description from `description`, and URL automatically. Optionally choose a main entity, such as Service, and set the page language. The demo template chooses Service as the main entity:

![WebPage block mapping with Service selected as the main entity](./images/manager/05-webpage.png)

### BreadcrumbList (Хлебные крошки)

The breadcrumb list follows the actual ancestor tree. The item name comes from `pagetitle`, and the URL is automatic. Use the real navigation hierarchy, not a made-up path:

![BreadcrumbList block mapping from the ancestor hierarchy](./images/manager/06-breadcrumbs.png)

### Service (Услуга)

Map name from `pagetitle`, description from `description`, and URL automatically. Image is optional. For offers, map `offers.price` from `climatepro_price` and `offers.priceCurrency` from `climatepro_currency` (RUB). A price of zero is valid, but use zero only for a real free price, not for an unknown one. `unitCode` and `quantity` are optional and only for tariffs. Only use prices that are actually visible on the page.

![Base Service mapping with the image property disabled](./images/manager/07-service.png)

![Service price and currency TV mapping for the offer](./images/manager/08-service-price-tv.png)

### ItemList (Связанные услуги)

This block is specifically for related services, not a generic list. Use a TV containing a list of resource IDs, such as `climatepro_related` on the current resource. Set `listName` manually to **Связанные услуги** (Related services). Titles and other details come from the referenced resources, not from the current page. The demo has two related items:

![Related services ItemList mapping using a TV of resource IDs](./images/manager/09-related-services.png)

### OfferCatalog (Каталог услуг)

Use **Дочерние ресурсы** (Child resources) as the source. Set the list title to **Услуги компании** (Company services). Each actual list resource contributes its own title and its price and currency TVs. The demo catalog, resource ID 2, yields three offers with the visible prices 12,900, 3,900, and 2,500 RUB.

![OfferCatalog mapping from child resources](./images/manager/11-offer-catalog.png)

![Price and currency TV mapping for each catalog item](./images/manager/12-catalog-price-tv.png)

The public list excludes inaccessible, unpublished, deleted, or out-of-context resources. The limit is 200 candidates before filtering; it is not a guarantee of 200 output items. Use data from each item resource for item properties. A manual source is available for the list title, not the properties of individual list items.

### FAQPage (Вопросы и ответы)

Use a MIGX or JSON TV named `climatepro_faq` on the current resource. It must contain a JSON array of objects with `question` and `answer` keys. Map **question** to `question` and **answer** to `answer`. Only include questions and answers that are actually visible. The demo has four questions. You do not need to install MIGX just to store valid JSON in a TV. Example input:

```json
[{"question":"Что входит в диагностику?","answer":"Осмотр оборудования и поиск причины неисправности."}]
```

![FAQ JSON TV mapping showing the question and answer keys](./images/manager/14-faq-json-tv.png)

The public FAQ page displays those visible questions and answers:

![ClimatePro public FAQ page showing four visible questions and answers](./images/site/07-faq.png)

## Individual resource settings

The screenshots in this section show the Russian-language UI. Each instruction gives the exact Russian label with its English meaning.

To work on one page, open Resources (**Ресурсы**), search by page name or ID, and click Open (**Открыть**). The list shows the demo resources and their IDs.

![Resource list in SchemaStudio showing pages and IDs](./images/manager/16-resource-directory.png)

Most resources inherit their template's configuration. When you open an inheriting resource such as Maintenance (ID 4), the inherited settings are read-only. This is intentional: changing the template should update the pages that still inherit it.

![Maintenance resource showing read-only inherited template settings](./images/manager/17-resource-inheritance.png)

To customize one page, click Create individual settings (**Создать индивидуальные настройки**), make your changes, and click Save (**Сохранить**). An individual override stores a complete resource configuration, not a list of differences. Later edits to the template will not update that resource. To return to the template, click Restore inheritance (**Вернуть наследование**); this deletes the resource override after confirmation.

The demo Installation page (ID 3) has an individual override that enables the optional Service image and maps it to the `climatepro_image` TV. Maintenance (ID 4) keeps inheriting its template and has no image property enabled there.

![Individual configuration for the Installation resource](./images/manager/18-resource-override.png)

![Service image property mapped to the climatepro_image TV](./images/manager/19-resource-service-image.png)

Use the preview before and after saving. Open JSON-LD Preview (**Предпросмотр JSON-LD**) and use the tabs Graph composition (**Состав графа**), JSON-LD, and Diagnostics (**Диагностика**). You can copy the JSON-LD or open the page from the preview. Preview does not save anything, so save your changes separately.

![Installation resource graph in the preview](./images/manager/20-resource-preview-graph.png)

![JSON-LD tab showing generated markup for the Maintenance page](./images/manager/10-service-preview-json.png)

![Diagnostics tab showing zero errors and warnings](./images/manager/10-service-preview-diagnostics.png)

For concrete checks, the current public Maintenance page (ID 4) has six nodes, Catalog (ID 2) has five nodes with three offers, and FAQ (ID 6) has five nodes with four questions. The earlier preview screenshots illustrate how to check these graphs. Previews show the configuration you are editing; they do not publish it.

### Save, publish, and verify

After editing, click Save (**Сохранить**), then review Settings (**Настройки**). The publication switch is Publish structured data on the site (**Публиковать микроразметку на сайте**). Fresh installations start with publication off and automatic output selected. You can configure and preview while it is off. On an existing live site, do not switch publication off without agreement.

![Output settings showing publication and placement mode](./images/manager/25-output-settings.png)

Placement mode (**Способ размещения**) has two choices:

- Automatic placement (**Автоматическое размещение**) inserts the script before `</head>` through the `SchemaStudioAutoOutput` plugin on `OnWebPagePrerender`. No template edits are required.
- Snippet placement (**Размещение через сниппет**) uses `[[!SchemaStudio]]` once in the relevant template or a shared head chunk. Avoid duplicate calls.

Automatic mode does not insert output when the page already contains JSON-LD, when the graph is empty, when there is no closing `head`, or when the page is not HTML. It does not merge semantic data from another generator. Old snippet calls may still work in automatic mode, so clean them up and check the final HTML. The global output switch affects both modes.

To publish, enable the publication switch, save, clear relevant caches if needed, then open the page as an anonymous visitor. View the public HTML source and confirm that an `application/ld+json` script is present and matches what visitors see on the page. Check both cold and warm cache. A logged-in preview can differ from anonymous output, so do not rely on the manager preview alone. External validators such as the [Schema.org validator](https://validator.schema.org/) and [Google’s Rich Results Test](https://search.google.com/test/rich-results) are optional checks for applicable types; a zero diagnostic count does not guarantee rich results.
