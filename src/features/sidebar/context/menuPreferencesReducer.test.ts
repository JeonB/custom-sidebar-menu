import { describe, expect, it } from 'vitest'
import type { MenuItemId } from '../../../lib/menu/types'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import { createDefaultPreferences } from '../../../lib/menu/resolve'
import {
  createInitialMenuPreferencesState,
  menuPreferencesReducer,
} from './menuPreferencesReducer'

describe('menuPreferencesReducer', () => {
  it('opens customize mode with a draft copy of preferences', () => {
    const preferences = createDefaultPreferences()
    preferences.hiddenItemIds = ['dashboard-overview']
    const state = createInitialMenuPreferencesState(preferences)

    const next = menuPreferencesReducer(state, { type: 'OPEN_CUSTOMIZE' })

    expect(next.isCustomizeOpen).toBe(true)
    expect(next.draft.hiddenItemIds).toEqual(['dashboard-overview'])
    expect(next.draft).not.toBe(preferences)
  })

  it('cancels customize mode and restores draft from preferences', () => {
    const preferences = createDefaultPreferences()
    const state = {
      ...createInitialMenuPreferencesState(preferences),
      isCustomizeOpen: true,
      draft: {
        ...createDefaultPreferences(),
        hiddenItemIds: ['ai-recommend'] as MenuItemId[],
      },
    }

    const next = menuPreferencesReducer(state, { type: 'CANCEL' })

    expect(next.isCustomizeOpen).toBe(false)
    expect(next.draft.hiddenItemIds).toEqual([])
  })

  it('reorders groups in draft', () => {
    const state = {
      ...createInitialMenuPreferencesState(createDefaultPreferences()),
      isCustomizeOpen: true,
    }

    const next = menuPreferencesReducer(state, {
      type: 'REORDER_GROUPS',
      activeId: 'dashboard',
      overId: 'settings',
    })

    expect(next.draft.groupOrder[0]).toBe('market')
    expect(next.draft.groupOrder).toContain('settings')
  })

  it('blocks hiding the last visible menu item', () => {
    const preferences = createDefaultPreferences()
    const allItemIds = MENU_CATALOG.groups.flatMap((group) => group.itemIds)
    const lastItem = allItemIds.at(-1)
    expect(lastItem).toBeDefined()
    if (!lastItem) {
      return
    }

    const state = {
      ...createInitialMenuPreferencesState(preferences),
      isCustomizeOpen: true,
      draft: {
        ...preferences,
        hiddenItemIds: allItemIds.slice(0, -1),
      },
    }

    const next = menuPreferencesReducer(state, {
      type: 'TOGGLE_ITEM_VISIBILITY',
      itemId: lastItem,
    })

    expect(next.toastMessage).toContain('최소 1개')
    expect(next.draft.hiddenItemIds).toHaveLength(allItemIds.length - 1)
  })

  it('resets draft to catalog defaults', () => {
    const preferences = createDefaultPreferences()
    preferences.hiddenItemIds = ['dashboard-overview']
    const state = {
      ...createInitialMenuPreferencesState(preferences),
      isCustomizeOpen: true,
      draft: preferences,
    }

    const next = menuPreferencesReducer(state, { type: 'RESET_DRAFT' })

    expect(next.draft.hiddenItemIds).toEqual([])
    expect(next.draft.groupOrder).toHaveLength(6)
  })

  it('applies preset preferences to draft without changing updatedAt', () => {
    const preferences = createDefaultPreferences()
    const state = {
      ...createInitialMenuPreferencesState(preferences),
      isCustomizeOpen: true,
    }
    const originalUpdatedAt = state.draft.updatedAt

    const next = menuPreferencesReducer(state, {
      type: 'APPLY_PRESET',
      preferences: {
        version: 1,
        groupOrder: ['trading', 'dashboard', 'market', 'ai', 'portfolio', 'settings'],
        itemOrderByGroup: preferences.itemOrderByGroup,
        hiddenItemIds: ['trading-paper'],
      },
    })

    expect(next.draft.groupOrder[0]).toBe('trading')
    expect(next.draft.hiddenItemIds).toEqual(['trading-paper'])
    expect(next.draft.updatedAt).toBe(originalUpdatedAt)
  })
})
