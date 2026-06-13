import { MENU_CATALOG } from './catalog'
import type {
  MenuCatalog,
  MenuGroupId,
  MenuItemId,
  ResolvedSidebar,
  UserMenuPreferences,
} from './types'

export function createDefaultPreferences(
  catalog: MenuCatalog = MENU_CATALOG,
): UserMenuPreferences {
  return {
    version: 1,
    groupOrder: catalog.groups.map((group) => group.id),
    itemOrderByGroup: Object.fromEntries(
      catalog.groups.map((group) => [group.id, [...group.itemIds]]),
    ) as Record<MenuGroupId, MenuItemId[]>,
    hiddenItemIds: [],
    updatedAt: new Date().toISOString(),
  }
}

function sortByOrder<T extends string>(
  items: T[],
  order: T[] | undefined,
  fallback: T[],
): T[] {
  const baseOrder = order ?? fallback
  const known = new Set(baseOrder)
  const ordered = baseOrder.filter((id) => items.includes(id))
  const missing = items.filter((id) => !known.has(id))
  return [...ordered, ...missing]
}

export function resolveSidebarPreferences(
  catalog: MenuCatalog,
  preferences: UserMenuPreferences,
): ResolvedSidebar {
  const hidden = new Set(preferences.hiddenItemIds)
  const catalogGroupOrder = catalog.groups.map((group) => group.id)
  const groupOrder = sortByOrder(
    catalogGroupOrder,
    preferences.groupOrder,
    catalogGroupOrder,
  )

  const groups = groupOrder
    .map((groupId) => catalog.groups.find((group) => group.id === groupId))
    .filter((group): group is NonNullable<typeof group> => group !== undefined)
    .map((group) => {
      const itemOrder = preferences.itemOrderByGroup[group.id]
      const orderedIds = sortByOrder(group.itemIds, itemOrder, group.itemIds)
      const items = orderedIds
        .map((itemId) => catalog.items[itemId])
        .filter((item): item is NonNullable<typeof item> => item !== undefined)
        .filter((item) => !hidden.has(item.id))

      return { group, items }
    })
    .filter((entry) => entry.items.length > 0)

  return { groups }
}

export function countVisibleItems(preferences: UserMenuPreferences): number {
  const catalog = MENU_CATALOG
  const hidden = new Set(preferences.hiddenItemIds)
  return catalog.groups.reduce((count, group) => {
    return (
      count + group.itemIds.filter((itemId) => !hidden.has(itemId)).length
    )
  }, 0)
}

export function clonePreferences(
  preferences: UserMenuPreferences,
): UserMenuPreferences {
  return {
    ...preferences,
    groupOrder: [...preferences.groupOrder],
    hiddenItemIds: [...preferences.hiddenItemIds],
    itemOrderByGroup: Object.fromEntries(
      Object.entries(preferences.itemOrderByGroup).map(([groupId, itemIds]) => [
        groupId,
        [...itemIds],
      ]),
    ) as Record<MenuGroupId, MenuItemId[]>,
  }
}

export function reorderArray<T>(items: T[], activeId: T, overId: T): T[] {
  const oldIndex = items.indexOf(activeId)
  const newIndex = items.indexOf(overId)
  if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
    return items
  }

  const next = [...items]
  const [removed] = next.splice(oldIndex, 1)
  if (removed === undefined) {
    return items
  }
  next.splice(newIndex, 0, removed)
  return next
}
