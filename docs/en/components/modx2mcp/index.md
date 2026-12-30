---
title: MODX2MCP
description: 'MCP server for secure AI agent interaction with MODX Revolution 2.8.x.'
repository: https://github.com/rumata-estor/modx3-mcp
author: rumata-estor
compatibility:
  - modx2
---

# MODX2MCP

**MODX2MCP** connects external AI agents to **MODX Revolution 2.8.x** using the Model Context Protocol (MCP).

The PHP component provides the site's HTTP API, while a separate local Node.js client exposes the available tools to MCP-compatible applications over `stdio`.

> [!WARNING]
> **MODX2MCP is not a ready-to-use AI agent or an embedded MODX chat.** The component connects the website to an external agent; the agent and its user interface must be configured separately.

```text
User → AI agent / MCP client → MODX2MCP → MODX
```

## Features in version 1.2.9

The component offers **198 public MCP tools** and **199 server actions** (including the internal `get_capabilities` action).

Supported areas include:

- resources, templates, chunks, snippets, plugins, TVs and categories;
- six tools for element category (`modCategory`) management: list, inspect, create, rename/move/reorder, safe delete with dependency checks, and assign categories to site elements;
- consistent CAS capability reporting: `get_capabilities` and `get_site_state` agree on CAS v2 when the modular runtime is available (legacy fallback remains v1);
- system settings, media sources, packages and namespaces;
- users, groups, roles, access policies and contexts;
- integration with ClientConfig, MIGX, miniShop2, VersionX and VirtualPage when installed;
- a dependency graph to inspect references, broken links and potentially unused code;
- stale-state protection (CAS, `STALE_STATE`) for supported write operations;
- a manager dashboard for endpoint details, token handling, settings and capability groups.

**Nine manager UI languages:** Russian (`ru`), English (`en`), Spanish (`es`), German (`de`), French (`fr`), Ukrainian (`uk`), Kazakh Cyrillic (`kk`), Dutch (`nl`) and Polish (`pl`). The manager dashboard and dependency graph are translated. See the [nine-language documentation index](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/LANGUAGES.md).

## What's new in 1.2.9

This release focuses on bug fixes, security and stability. No new MCP tools were added; existing operations gained additional parameters. Nine fixes address native processor responses, resource fields and scheduling, static element paths, Base64 media files, media source selection for TVs, file operations, system settings and ClientConfig documentation. Thanks to [Alexander](https://github.com/scorpsatex) for the detailed reports and suggestions. MODX 2 additionally validates publication scheduling for the site start resource.

The final automated test matrix passed all seven jobs on MODX 2.8.10 (PHP 7.4 and 8.2) and MODX 3.2.5 (PHP 8.2), including fresh installations and upgrades. Earlier candidate tests confirmed preservation of all 16 settings, including the API token, in five upgrade scenarios. [CI results](https://github.com/rumata-estor/modx3-mcp/actions/runs/52793964219).

[Complete list of changes](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/RELEASE-1.2.9.md).

## Installation

Install **modx2mcp-1.2.9-pl.transport.zip**, matching your MODX version:

- [modstore.pro — MODX2MCP](https://modstore.pro/packages/ai/modx2mcp) — install via Package Manager from the ModStore repository;
- [GitHub release 1.2.9](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.9) — download the [**modx2mcp-1.2.9-pl.transport.zip**](https://github.com/rumata-estor/modx3-mcp/releases/download/v1.2.9/modx2mcp-1.2.9-pl.transport.zip) archive for manual installation.

On a **fresh installation**, the component is disabled by default. Open **Extras / Components → MODX MCP**, review its security settings and enable `modxmcp.enabled`. The API token (`modxmcp.api_token`) is generated during installation; only appropriately authorized administrators can reveal it.

### Connect an MCP client

The machine running the AI application needs **Node.js 18+**. Example stdio MCP configuration (the exact format depends on the client application):

```json
{
  "mcpServers": {
    "modx": {
      "command": "npx",
      "args": ["-y", "github:rumata-estor/modx3-mcp#v1.2.9"],
      "env": {
        "MODX_MCP_SITE_URL": "https://example.com/assets/components/modxmcp/api.php",
        "MODX_MCP_TOKEN": "YOUR_SITE_PRIVATE_TOKEN"
      }
    }
  }
}
```

Use HTTPS and keep the token secret. Start with authenticated read-only operations after connecting. A version response to `GET` does not confirm authorization.

Applications supporting the `.mcpb` format can use the [client bundle 1.2.9](https://github.com/rumata-estor/modx3-mcp/releases/download/v1.2.9/modx3-mcp-1.2.9.mcpb) from the GitHub release; see also the [official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.rumata-estor%2Fmodx3-mcp/versions/latest). It is a client, not a MODX transport package.

## Upgrading

Starting with 1.2.9, GitHub publishes only transport archives with the `-pl` suffix. The package identity remains `modx2mcp`. The final test matrix verified upgrades from the published 1.2.8 packages both with and without `-pl`. The suffix change alone does not require uninstalling the component. Updates through package providers were not independently verified.

If a MODX 2 website still has an older package with the identity `modxmcp`, switching to `modx2mcp` is **not a normal in-place upgrade**. Back up the configuration and API token and follow the [migration guide](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/INSTALL.md). Fully uninstall the legacy package before installing the new one; a clean uninstall removes the old settings and API token. Update the client credentials as needed. Do not install both package identities side by side. A regular upgrade of an existing `modx2mcp` package preserves configuration and the API token.

[Complete installation guide](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/INSTALL.md) · [Security](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/SECURITY.md) · [Tool catalog](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/CAPABILITIES.md) · [Changelog](https://github.com/rumata-estor/modx3-mcp/blob/main/CHANGELOG.md).

Back up the website before upgrading and test the component on a staging installation. Compatibility issues may occur in individual configurations. The previous stable release [1.2.8](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.8) remains available; normal rollback was not separately tested.

## Security and feedback

The API token is an administrative secret: authorized operations run under a MODX service account with `sudo` privileges. Disabling tool groups is not a substitute for access control. Automated tests do not guarantee absolute security. [Validation results and limitations](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/VALIDATION.md).

[Report a bug](https://github.com/rumata-estor/modx3-mcp/issues/new?template=bug_report.yml) · [Share feedback](https://github.com/rumata-estor/modx3-mcp/issues/new?template=feedback.yml). For suspected vulnerabilities, use the [private reporting form](https://github.com/rumata-estor/modx3-mcp/security/advisories/new) rather than a public discussion.

## Compatibility

- MODX Revolution 2.8.x (tested on 2.8.10 with PHP 7.4 and 8.2);
- PHP: tested on 7.4 and 8.2; a maintained PHP version is recommended for new installations;
- Node.js 18+ for the local MCP client.

## Source code and license

Free and open source under the **MIT License**. Author: Alexander Palochkin.

[GitHub: rumata-estor/modx3-mcp](https://github.com/rumata-estor/modx3-mcp) · [Releases](https://github.com/rumata-estor/modx3-mcp/releases/tag/v1.2.9) · [Documentation](https://github.com/rumata-estor/modx3-mcp/blob/main/docs/LANGUAGES.md)

[MODX MCP development history and architecture](https://alex-palochkin.com/proektnaya-deyatelnost/modx-ai-agents/)
