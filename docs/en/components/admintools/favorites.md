---
title: Favorite elements
description: The star in the element tree and a personal favorites list
---

# Favorite elements

Favorites mark frequently used templates, chunks, TVs, plugins and snippets with a star in the element tree. Each user has a personal list.

## Favorite mode

The star button in the element tree toolbar switches showing only favorites for the current element type. The mode is remembered separately for templates, chunks, TVs, plugins and snippets. In this mode elements are shown as a flat list, without category folders.

## Add and remove

The element context menu has "Add to favorites" and "Remove from favorites". Listed elements are marked with the `x-element-favorite` CSS class. Deleting an element from the tree also removes it from favorites.

## Where it is stored

The element list and mode states live in the extended fields of the user profile and are copied to the session.

## Icon

The `x-element-favorite` class sets the default look. To replace the icon, set a class in `admintools_favorites_icon`, for example `icon-star` or `icon-heart`.

## Limitations

The feature is enabled by `admintools_enable_favorite_elements`. It needs the `element_tree` permission and the standard manager interface.
