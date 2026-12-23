---
title: SchemaStudio
description: Manage Schema.org structured data and JSON-LD in MODX
categories: utilities
author: dim2710
repository: https://github.com/dim2710/SchemaStudio-Open
items:
- text: Quick start
  link: quick-start
- text: Configuration
  link: settings
- text: Examples
  link: examples
- text: Technical reference
  link: reference
- text: Installation and recovery
  link: recovery
---

# SchemaStudio

## What SchemaStudio does

SchemaStudio is a GPL-3.0-or-later beta component for MODX Revolution. It helps you manage Schema.org structured data and generate JSON-LD for pages on your site. It does not change how your site looks, guarantee SEO rankings or rich results, or install a ready-made website.

The screenshots are real, not mockups. The package, overview, and settings screens are from the 0.2.7-pl QA environment; the remaining illustrations are from the earlier PL15 demo. Version labels, resource IDs, and local URLs in older screenshots may differ. Use the current resource table and the actual IDs on your own site. This English guide includes the Russian interface labels used in the screenshots.

[Open the public ClimatePro demo](https://demo.dmitriy-bezladniy.ru/) — running 0.2.7-pl; all seven public pages were checked on December 23, 2026.

## ClimatePro: the fictional demo site

ClimatePro is a fictional air-conditioning services site created for this documentation. It has Russian content and a Russian manager interface. Its public pages are ordinary pages; SchemaStudio adds structured data behind them. For example, the home page and service directory look like a normal site to visitors:

![ClimatePro home page in Russian, showing the fictional air-conditioning services site](./images/site/02-home-viewport.png)

![ClimatePro public service directory listing three services](./images/site/03-catalog.png)

The installation service page shows a visible price of 12,900 RUB and an image. The maintenance page shows 3,900 RUB. These prices are fictitious and exist only for the demo:

![ClimatePro installation service page with a visible 12,900 RUB price and image](./images/site/04-installation-viewport.png)

| Page | Resource ID | Local entities |
|---|---:|---|
| Home | 1 | WebPage, OfferCatalog |
| Services | 2 | WebPage, BreadcrumbList, OfferCatalog |
| Installation, Maintenance, Diagnostics | 3, 4, 5 | WebPage, BreadcrumbList, Service, related services |
| FAQ | 6 | WebPage, BreadcrumbList, FAQPage |
| Contact | 7 | WebPage, BreadcrumbList |

The three service pages share one template configuration. Organization and WebSite are added to each graph. The photographs were created for the demo.

## Guide contents

- [Quick start](./quick-start)
- [Configuration](./settings)
- [Examples](./examples)
- [Technical reference](./reference)
- [Installation and recovery](./recovery)
