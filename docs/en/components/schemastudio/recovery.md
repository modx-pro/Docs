---
title: Installation and recovery
---

# Installation and recovery

| MODX branch | Minimum configuration | Highest tested configuration |
|---|---|---|
| 2.8.x | MODX 2.8.6 / PHP 7.4 | MODX 2.8.10 / PHP 8.3 |
| 3.x | MODX 3.0.4 / PHP 8.1 | MODX 3.2.5 / PHP 8.5 |

The `json` and `pdo_mysql` extensions are required. All four combinations passed native clean installation and CLI JSON-LD smoke checks on Linux for the final 0.2.7-pl package. The preceding candidate also passed PHP 7.4–8.3 with MODX 2.8.10 and PHP 8.1–8.5 with MODX 3.2.5. This is not a full matrix of intermediate releases, HTTP, ACL, or upgrade tests. Native installation on Windows has not been established. Technical minima are not security recommendations: use current patched MODX releases and a supported PHP branch compatible with your CMS. [MODX requirements](https://docs.modx.com/current/en/getting-started/server-requirements) · [Supported PHP branches](https://www.php.net/supported-versions.php).

1. Test on a staging copy. Create a consistent, verified backup of files and the database, including the package registry, and confirm that it can be restored.
1. Download `schemastudio-0.2.7-pl.transport.zip` from the [official releases](https://github.com/dim2710/SchemaStudio-Open/releases), not the source ZIP. Verify the SHA-256 and Ed25519 signature as described in [VERIFY.md](https://github.com/dim2710/SchemaStudio-Open/blob/v0.2.7-pl/VERIFY.md). Do not rename the transport archive.
1. In the MODX manager, open package management, upload the local transport ZIP, and install it. Use the normal upgrade procedure without uninstalling the previous version first. Do not bypass installer safety checks using `chmod 777`.
1. Check the installed version and installation log. Open Components (**Компоненты**) > SchemaStudio using an active manager session with sudo privileges. Fresh installations start with publication off and automatic placement selected. Configure and preview the graph before publishing.
1. After upgrading, verify configurations, output mode, currency, publication state, and public HTML. Internal `schemastudio.core_path` and `schemastudio.assets_url` settings may be normalized to the destination site's paths. Do not substitute paths from another installation.

## Failed or interrupted installation

Stop further attempts, retain the log, and take the affected site offline if necessary. Restore the consistent, verified file and database backup together with the package registry and permissions. Verify the restored version, configurations, and public pages. Diagnose the cause before retrying. Uninstall is not rollback: pre-existing objects may be retained depending on MODX's native uninstall mode. The three configuration tables are intended to retain data. Back up your data and remove manual snippet calls before intentionally uninstalling the component.

Keep the MODX core, source files, archives, and backups inaccessible over HTTP. See [the full installation and recovery guide](https://github.com/dim2710/SchemaStudio-Open/blob/main/schemastudio/docs/install-recovery.en.md).
