---
title: Technical reference
---

# Technical reference

## Safe TV sources

TVs and resource fields must be public data. Use a saved TV value or an ordinary default, assign the TV to the actual resource template, and make sure MODX ACL permissions allow anonymous access. Dynamic bindings such as `@INHERIT`, `@CHUNK`, `@SELECT`, and `@FILE`, MODX tags, and custom output renderers are not executed. Supply ready public values, and use absolute URLs where a URL is required.

Never place private data in public markup. A TV that works for a logged-in manager may be inaccessible to anonymous visitors. If the field is empty or restricted, the generated data may be missing even though the page looks correct in the manager.

## Transferring configurations

Exports and imports use SchemaStudio configuration formats, not generated JSON-LD. Global configuration is separate from template and resource configuration. An imported configuration remains a draft until you save it. On the target site, check resource IDs, TV mappings, internal links, canonical domains, and manual values. Back up files and the database together before transferring or upgrading.

## Troubleshooting

- **No output:** confirm that publication is enabled and the relevant scope is enabled; check the actual configured template, any resource override, existing JSON-LD, the plugin event, snippet placement mode, cache, the closing `head`, and ACL permissions.
- **Missing data:** confirm that the field or TV is populated, the binding is correct, anonymous access is allowed, and the value is an ordinary stored value. Check Diagnostics and the anonymous HTML.
- **Duplicate JSON-LD:** choose one output path and inspect other generators on the page. SchemaStudio does not merge their output.
- **Version display:** 0.2.7-pl reads the canonical component version for environment diagnostics. Compare it with the installed package signature; if they differ, check the cache and installation log.

For support, use the repository issues. Do not include credentials, tokens, backups, or logs containing secrets.

## Safe upgrades and uninstall

Back up files and the database together, test on staging, and install the transport ZIP named `schemastudio-0.2.7-pl.transport.zip`, not the source ZIP. Use the native upgrade path; do not uninstall before upgrading. If an upgrade fails partially, do not retry blindly—restore the paired backup first. Never use `chmod 777`.

Before intentionally uninstalling, remove manual snippet calls and back up your data. The three configuration tables are retained; depending on MODX’s native mode, pre-existing objects may remain. Uninstall is not rollback. Internal path settings may be normalized to the destination on upgrade; publication, currency, and output mode should remain unchanged. Keep the MODX core inaccessible over HTTP. See the [installation and recovery guide](./recovery).

## Known limits

SchemaStudio supports the documented page blocks and globals only; it does not support Product, Article, Review, or a generic ItemList. It does not provide semantic merging, guarantee SEO rankings or rich results, or install a website. Related-service lists are filtered for public accessibility and are limited to 200 candidates before filtering, not 200 guaranteed items.
