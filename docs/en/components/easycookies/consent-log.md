---
title: Consent log
description: What the consent log records, the summary, filters, CSV export and the dashboard widget
---

# Consent log

Laws like GDPR require not only asking for consent but also being able to prove it. A compliant banner with "Keep a consent log" on records every visitor's answer: the first one and every change of choice. New profiles have it on.

A simple banner keeps no log: "Got it" allows nothing beyond what already runs.

The log is on the **Consent log** tab of the component page.

![Consent log with the summary](/components/easycookies/screenshots/log.png)

## What is recorded

| Field | Description |
| --- | --- |
| Date | When the visitor answered |
| Consent ID | The same one stored in the visitor's cookie — it finds the whole history of their choice |
| Decision | "Accepted all", "Only necessary" or "Chose some" |
| Allowed and refused | Categories and allowed services |
| Profile, revision, language | Which banner asked and in which language |
| Text | What the visitor answered to: the banner texts in their language, the categories and the services with their cookies — as the profile was at the moment of the answer. A "Text" link sits in the log row |
| Page | Path without query parameters: they may carry tracking tags and email addresses |
| IP | Shortened: the last byte of IPv4 and everything after /48 of IPv6 are zeroed. It can be left out entirely with the `easycookies.log_ip` setting |
| Browser | The User-Agent string |

Recording consent sets no cookies for the visitor: the `assets/components/easycookies/consent.php` endpoint works without a session.

The endpoint accepts requests only from the site's pages: the banner script sends a page signature valid for a week. One address can send no more than 60 entries an hour (an IPv6 /64 network counts as one address), and the same answer sent again within a minute is not recorded twice.

If the site sits behind a reverse proxy or a CDN, name the header with the visitor's real address in the `easycookies.ip_header` setting, for example `X-Real-IP` or `CF-Connecting-IP`. Without it the limit is shared by all visitors at once, and some answers will not reach the log. `X-Forwarded-For` fits only a single proxy: the last address of the list is taken.

When answers are dropped — because of the limit or an expired page signature — a warning appears in the MODX error log, at most once an hour.

## The text the visitor answered to

What the visitor was shown is part of the proof. So along with the answer the log keeps the text: the banner texts in the visitor's language, the categories and the services with their cookies, as they were in the profile at the moment of the answer.

The "Text" link in a log row downloads it as a JSON file. The text stays even if the profile is edited or deleted later. Identical text is stored once, and an entry refers to it by a hash: in the CSV that is the `text_hash` column. Entries made before version 1.1 have no text.

## Summary

Above the table is a summary for the chosen period:

- how many answers and what share accepted all, refused or chose some;
- a chart of answers by day split by decision (on a long period one bar covers several days);
- how many visitors allowed each category.

## Filters and table

Filters: search by consent ID, page or IP, decision, profile and the "From" — "To" period. The last 30 days are shown by default. The summary, table and export use the same filters.

The table sorts by date, decision, profile, page, IP and consent ID. Clicking an ID copies it.

From the profile list, the number in the "Consents" column leads to the log filtered by that profile.

## CSV export

"Export CSV" saves everything matching the filters, up to 50,000 rows at a time. The file is UTF-8 with a BOM, so Excel opens it without questions.

| Column | Content |
| --- | --- |
| `date` | Date and time `Y-m-d H:i:s` |
| `consent_id` | Consent ID |
| `decision` | `all`, `necessary` or `custom` |
| `accepted`, `rejected` | Categories separated by spaces |
| `services` | Allowed services: `analytics:ym\|ga4 marketing:vk` |
| `profile` | Profile name |
| `revision`, `mode`, `language` | Revision, kind of banner, language |
| `page`, `ip`, `user_agent` | Page, shortened IP, browser |
| `text_hash` | Hash of the text the visitor answered to |

## Retention

Entries older than `easycookies.log_days` days (365 by default) are removed automatically — occasionally, along with recording new answers. `0` keeps them forever. Texts that no entry refers to are removed together with the old entries.

## Dashboard widget

The "Cookie consents" widget shows the same summary for the last 30 days and a link to the log. Users with the `settings` permission see it.

![The "Cookie consents" widget](/components/easycookies/screenshots/widget.png)

::: tip
If the widget is not on the dashboard, add it by hand in dashboard management or with the "Add" button on the MODX 3 dashboard itself.
:::
