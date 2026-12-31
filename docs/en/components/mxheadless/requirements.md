---
title: Requirements
description: PHP, MODX, xPDO, and optional dependencies for mxHeadless
---

# Requirements

## Environment

| Component | Version |
| --- | --- |
| MODX Revolution | **3.0.0+** (`modx >= 3.0.0` in `_build/build.php`) |
| PHP | **8.1+** (`>=8.1.0` in `_build/build.php` and `composer.json`) |
| xPDO | **3.x** shipped with MODX; the package sets no separate constraint |
| Database | MySQL / MariaDB with InnoDB (all package tables use InnoDB) |

The transport requirement is `modx >= 3.0.0`. The package README states a stricter value: **MODX Revolution 3.2.3+**. The package code sets no xPDO constraint, so check the xPDO version against your MODX build.

Friendly URLs are recommended for the `/api/v1` prefix. Without them, use the [fallback `api.php`](installation#fallback-entry-apiphp).

## Compatibility matrix

| MODX | xPDO | PHP |
| --- | --- | --- |
| 3.2.3-pl | ~3.1 | 8.1-8.3 |
| 3.x (dev) | ^3.2 | 8.2+ |

## Optional

- Cron or systemd for the [webhook worker](operations/webhooks)
- HTTPS in production
- Composer in `core/components/mxheadless/` when installing manually from source

## Next steps

- [Installation](installation)
- [Quick start](quick-start)
