import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDefaultPreferences } from './resolve'
import {
  MENU_PREFERENCES_STORAGE_KEY,
  loadMenuPreferences,
  saveMenuPreferences,
} from './storage'

describe('loadMenuPreferences', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('returns defaults when storage is empty', () => {
    const preferences = loadMenuPreferences()
    expect(preferences.version).toBe(1)
    expect(preferences.hiddenItemIds).toEqual([])
    expect(preferences.groupOrder).toHaveLength(6)
  })

  it('loads valid preferences from localStorage', () => {
    const saved = createDefaultPreferences()
    saved.hiddenItemIds = ['dashboard-overview']
    localStorage.setItem(MENU_PREFERENCES_STORAGE_KEY, JSON.stringify(saved))

    const loaded = loadMenuPreferences()
    expect(loaded.hiddenItemIds).toEqual(['dashboard-overview'])
  })

  it('falls back to defaults for invalid JSON', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    localStorage.setItem(MENU_PREFERENCES_STORAGE_KEY, '{ invalid json')

    const loaded = loadMenuPreferences()
    expect(loaded.hiddenItemIds).toEqual([])
    expect(warnSpy).toHaveBeenCalled()
    warnSpy.mockRestore()
  })

  it('falls back to defaults for unsupported version', () => {
    localStorage.setItem(
      MENU_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ version: 99 }),
    )

    const loaded = loadMenuPreferences()
    expect(loaded.version).toBe(1)
  })
})

describe('saveMenuPreferences', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists preferences to localStorage', () => {
    const preferences = createDefaultPreferences()
    preferences.hiddenItemIds = ['market-news']

    const result = saveMenuPreferences(preferences)
    expect(result.ok).toBe(true)

    const raw = localStorage.getItem(MENU_PREFERENCES_STORAGE_KEY)
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw ?? '{}') as { hiddenItemIds: string[] }
    expect(parsed.hiddenItemIds).toEqual(['market-news'])
  })

  it('returns failure when localStorage throws', () => {
    const setItemSpy = vi
      .spyOn(window.localStorage, 'setItem')
      .mockImplementation(() => {
        throw new Error('quota exceeded')
      })

    const result = saveMenuPreferences(createDefaultPreferences())
    expect(result.ok).toBe(false)

    setItemSpy.mockRestore()
  })
})
