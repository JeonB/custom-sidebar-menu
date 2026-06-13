import { describe, expect, it } from 'vitest'
import { MENU_CATALOG } from './catalog'
import {
  clonePreferences,
  countVisibleItems,
  createDefaultPreferences,
  reorderArray,
  resolveSidebarPreferences,
} from './resolve'

describe('resolveSidebarPreferences', () => {
  it('returns all groups and items by default', () => {
    const preferences = createDefaultPreferences()
    const resolved = resolveSidebarPreferences(MENU_CATALOG, preferences)

    expect(resolved.groups).toHaveLength(6)
    expect(
      resolved.groups.reduce((count, group) => count + group.items.length, 0),
    ).toBe(30)
  })

  it('hides items listed in hiddenItemIds', () => {
    const preferences = createDefaultPreferences()
    preferences.hiddenItemIds = ['dashboard-overview', 'market-domestic']

    const resolved = resolveSidebarPreferences(MENU_CATALOG, preferences)
    const itemIds = resolved.groups.flatMap((group) =>
      group.items.map((item) => item.id),
    )

    expect(itemIds).not.toContain('dashboard-overview')
    expect(itemIds).not.toContain('market-domestic')
  })

  it('omits groups with no visible items', () => {
    const preferences = createDefaultPreferences()
    const settingsGroup = MENU_CATALOG.groups.find(
      (group) => group.id === 'settings',
    )
    expect(settingsGroup).toBeDefined()
    if (!settingsGroup) {
      return
    }

    preferences.hiddenItemIds = [...settingsGroup.itemIds]
    const resolved = resolveSidebarPreferences(MENU_CATALOG, preferences)

    expect(
      resolved.groups.some((group) => group.group.id === 'settings'),
    ).toBe(false)
  })

  it('respects custom group and item order', () => {
    const preferences = createDefaultPreferences()
    preferences.groupOrder = [
      'settings',
      'dashboard',
      'market',
      'ai',
      'trading',
      'portfolio',
    ]
    preferences.itemOrderByGroup.dashboard = [
      'dashboard-alerts',
      'dashboard-overview',
      'dashboard-realtime',
      'dashboard-indices',
      'dashboard-ai-brief',
    ]

    const resolved = resolveSidebarPreferences(MENU_CATALOG, preferences)

    expect(resolved.groups[0]?.group.id).toBe('settings')
    expect(resolved.groups[1]?.items[0]?.id).toBe('dashboard-alerts')
  })
})

describe('countVisibleItems', () => {
  it('counts visible menu items', () => {
    const preferences = createDefaultPreferences()
    preferences.hiddenItemIds = ['dashboard-overview']

    expect(countVisibleItems(preferences)).toBe(29)
  })
})

describe('clonePreferences', () => {
  it('creates a deep copy', () => {
    const preferences = createDefaultPreferences()
    const cloned = clonePreferences(preferences)

    cloned.groupOrder.reverse()
    cloned.hiddenItemIds.push('dashboard-overview')
    cloned.itemOrderByGroup.dashboard?.reverse()

    expect(preferences.groupOrder).not.toEqual(cloned.groupOrder)
    expect(preferences.hiddenItemIds).not.toContain('dashboard-overview')
  })
})

describe('reorderArray', () => {
  it('moves an item to a new index', () => {
    const items = ['a', 'b', 'c', 'd']
    expect(reorderArray(items, 'a', 'c')).toEqual(['b', 'c', 'a', 'd'])
  })
})
