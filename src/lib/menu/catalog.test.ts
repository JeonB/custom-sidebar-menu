import { describe, expect, it } from 'vitest'
import { MENU_CATALOG } from './catalog'

describe('MENU_CATALOG', () => {
  it('defines 6 groups with 5 items each', () => {
    expect(MENU_CATALOG.groups).toHaveLength(6)
    for (const group of MENU_CATALOG.groups) {
      expect(group.itemIds).toHaveLength(5)
    }
  })

  it('defines 30 unique menu items', () => {
    const items = Object.values(MENU_CATALOG.items)
    expect(items).toHaveLength(30)

    const ids = items.map((item) => item.id)
    expect(new Set(ids).size).toBe(30)

    const paths = items.map((item) => item.path)
    expect(new Set(paths).size).toBe(30)
  })

  it('assigns each item to its group itemIds', () => {
    for (const group of MENU_CATALOG.groups) {
      for (const itemId of group.itemIds) {
        expect(MENU_CATALOG.items[itemId]?.groupId).toBe(group.id)
      }
    }
  })

  it('defines icon names for all groups and items', () => {
    for (const group of MENU_CATALOG.groups) {
      expect(group.icon.length).toBeGreaterThan(0)
    }

    for (const item of Object.values(MENU_CATALOG.items)) {
      expect(item.icon.length).toBeGreaterThan(0)
    }
  })
})
