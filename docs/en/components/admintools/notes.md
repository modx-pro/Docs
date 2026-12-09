---
title: Notes
description: Private and shared notes for manager users
---

# Notes

A note is a manager user record with a title, text, link and tags. The "Notes" item opens from the user menu.

## Notes list

The table shows the title, link, tags, author, "Private" flag and creation date. URLs open as links in a new tab. The note text is hidden in the table and is read in the edit form. Search can look everywhere or only in titles, content or tags.

- "Create note" opens a form: title, text, URL, tags, "Private" flag. For an existing note the form also shows who edited it and when.
- Every note can be edited or deleted. When editing someone else's note, the "Private" flag is unavailable.
- A private note is visible only to its author. Shared notes are visible to all manager users.

Notes are stored in the `admintools_notes` table.

## Export and import

"Export notes" saves the records to `notes.txt` (a serialized array); "Import notes" loads the file back. On import the author becomes the current user and the creation date becomes the current time: the original values are not preserved.

The export saves all notes, including other users' private records: the file is meant for backups or moving to another site. Any manager user can access it.

## Settings

Notes are enabled by `admintools_enable_notes`; they are on by default.
