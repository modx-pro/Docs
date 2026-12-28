---
title: User permission setup
description: Assigning TicketUserPolicy and TicketSectionPolicy
---

# User permission setup

Frontend users must be in a group with the `TicketUserPolicy` in the `web` context. Full key table: [Policies and permissions](permissions).

## Create a group

**Security** → **Access Control** → **Create user group**

- **Name**: *Member*
- **Manager policy**: *(no policy)*

![Creating a user group](/components/tickets3/screenshots/usergroup-create.png)

Open the created group → **Permissions** → **Context access**, click **Add context**:

- **Context**: *Web*
- **Minimum role**: *Member - 9999*
- **Access policy**: *TicketUserPolicy*

![Adding context access with TicketUserPolicy](/components/tickets3/screenshots/usergroup-context-access-modal.png)

![TicketUserPolicy in group settings](/components/tickets3/screenshots/usergroup-context-access.png)

Add new users to the Member group (or your own). For site registration, [HybridAuth](/en/components/hybridauth/snippets/hybridauth) is convenient.
