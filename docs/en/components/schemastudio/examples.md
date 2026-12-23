---
title: Examples
---

# Examples

The Installation page displays 12,900 RUB to visitors. SchemaStudio represents that same price in the Service entity’s `offers` property. This is a shortened excerpt of the actual graph, not a standalone snippet to paste:

```json
{
  "@type": "Service",
  "name": "Установка кондиционера",
  "offers": {
    "@type": "Offer",
    "price": "12900",
    "priceCurrency": "RUB"
  }
}
```

The updated public [ClimatePro demo](https://demo.dmitriy-bezladniy.ru/) passed seven page checks: one JSON-LD script per page, three catalog offers, prices of 12,900/3,900/2,500 RUB, and four FAQ entries. The seven full JSON-LD files in [`examples/`](https://github.com/dim2710/SchemaStudio-Open/releases/tag/v0.2.7-pl) are unchanged historical PL15 training-site examples with local URLs and earlier resource IDs. View the current public HTML for the live graph. External validators were not run.
