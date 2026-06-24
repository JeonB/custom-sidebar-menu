import type { MenuCatalog, MenuItemId, UserMenuPreferences } from './types'

export function normalizeSearchQuery(query: string): string {
  return query.trim().replace(/\s+/g, ' ').toLowerCase()
}

function itemMatchesQuery(
  catalog: MenuCatalog,
  itemId: MenuItemId,
  normalizedQuery: string,
): boolean {
  const item = catalog.items[itemId]
  if (!item) {
    return false
  }

  const group = catalog.groups.find((entry) => entry.id === item.groupId)
  const groupLabel = group?.label ?? ''

  const fields = [
    item.label,
    item.path,
    groupLabel,
    item.description ?? '',
  ]

  return fields.some((field) => field.toLowerCase().includes(normalizedQuery))
}

export function filterMenuItemsForSearch(
  catalog: MenuCatalog,
  draft: UserMenuPreferences,
  query: string,
): MenuItemId[] | null {
  const normalizedQuery = normalizeSearchQuery(query)
  if (normalizedQuery.length === 0) {
    return null
  }

  const matched: MenuItemId[] = []

  for (const groupId of draft.groupOrder) {
    const group = catalog.groups.find((entry) => entry.id === groupId)
    if (!group) {
      continue
    }

    const itemOrder = draft.itemOrderByGroup[groupId] ?? group.itemIds
    for (const itemId of itemOrder) {
      if (itemMatchesQuery(catalog, itemId, normalizedQuery)) {
        matched.push(itemId)
      }
    }
  }

  return matched
}

export function highlightSearchMatch(
  text: string,
  query: string,
): { before: string; match: string; after: string } | null {
  const normalizedQuery = normalizeSearchQuery(query)
  if (normalizedQuery.length === 0) {
    return null
  }

  const lowerText = text.toLowerCase()
  const index = lowerText.indexOf(normalizedQuery)
  if (index === -1) {
    return null
  }

  return {
    before: text.slice(0, index),
    match: text.slice(index, index + normalizedQuery.length),
    after: text.slice(index + normalizedQuery.length),
  }
}
