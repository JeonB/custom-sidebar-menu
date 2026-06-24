import { describe, expect, it } from 'vitest'
import { MENU_CATALOG } from './catalog'
import { createDefaultPreferences } from './resolve'
import {
  filterMenuItemsForSearch,
  highlightSearchMatch,
  normalizeSearchQuery,
} from './search'

describe('normalizeSearchQuery', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeSearchQuery('  트레이딩   주문  ')).toBe('트레이딩 주문')
  })

  it('lowercases latin characters', () => {
    expect(normalizeSearchQuery('/Trading')).toBe('/trading')
  })
})

describe('filterMenuItemsForSearch', () => {
  const draft = createDefaultPreferences(MENU_CATALOG)

  it('returns null for empty query', () => {
    expect(filterMenuItemsForSearch(MENU_CATALOG, draft, '')).toBeNull()
    expect(filterMenuItemsForSearch(MENU_CATALOG, draft, '   ')).toBeNull()
  })

  it('matches item labels', () => {
    const result = filterMenuItemsForSearch(MENU_CATALOG, draft, '주문')
    expect(result).toContain('trading-order')
  })

  it('matches item paths', () => {
    const result = filterMenuItemsForSearch(MENU_CATALOG, draft, '/trading')
    expect(result).toContain('trading-order')
    expect(result).toContain('trading-watchlist')
  })

  it('matches group labels', () => {
    const result = filterMenuItemsForSearch(MENU_CATALOG, draft, '트레이딩')
    expect(result).toHaveLength(5)
    expect(result?.every((id) => MENU_CATALOG.items[id]?.groupId === 'trading')).toBe(
      true,
    )
  })

  it('preserves draft order', () => {
    const reordered = {
      ...draft,
      groupOrder: [
        'settings',
        'dashboard',
        'market',
        'ai',
        'trading',
        'portfolio',
      ] as typeof draft.groupOrder,
    }
    const result = filterMenuItemsForSearch(MENU_CATALOG, reordered, '설정')
    const settingsItems = MENU_CATALOG.groups.find((g) => g.id === 'settings')!.itemIds
    const firstSettingsMatch = result?.find((id) => settingsItems.includes(id))
    expect(firstSettingsMatch).toBeDefined()
    const settingsIndex = result!.indexOf(firstSettingsMatch!)
    const dashboardIndex = result!.findIndex((id) => id.startsWith('dashboard-'))
    if (dashboardIndex !== -1) {
      expect(settingsIndex).toBeLessThan(dashboardIndex)
    }
  })

  it('returns empty array when nothing matches', () => {
    expect(filterMenuItemsForSearch(MENU_CATALOG, draft, '@@@')).toEqual([])
  })
})

describe('highlightSearchMatch', () => {
  it('splits text around a case-insensitive match', () => {
    expect(highlightSearchMatch('주문하기', '주문')).toEqual({
      before: '',
      match: '주문',
      after: '하기',
    })
  })

  it('returns null when query is empty or no match', () => {
    expect(highlightSearchMatch('주문하기', '')).toBeNull()
    expect(highlightSearchMatch('주문하기', '없음')).toBeNull()
  })
})
