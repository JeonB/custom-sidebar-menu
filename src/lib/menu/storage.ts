import { createDefaultPreferences } from './resolve'
import type { UserMenuPreferences } from './types'

export const MENU_PREFERENCES_STORAGE_KEY = 'custom-sidebar:menu-preferences'

export function loadMenuPreferences(): UserMenuPreferences {
  if (typeof window === 'undefined') {
    return createDefaultPreferences()
  }

  try {
    const raw = window.localStorage.getItem(MENU_PREFERENCES_STORAGE_KEY)
    if (!raw) {
      return createDefaultPreferences()
    }

    const parsed = JSON.parse(raw) as UserMenuPreferences
    if (parsed.version !== 1) {
      return createDefaultPreferences()
    }

    return parsed
  } catch (error) {
    console.warn('Failed to load menu preferences, using defaults.', error)
    return createDefaultPreferences()
  }
}

export function saveMenuPreferences(
  preferences: UserMenuPreferences,
): { ok: true } | { ok: false; error: unknown } {
  try {
    window.localStorage.setItem(
      MENU_PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences),
    )
    return { ok: true }
  } catch (error) {
    return { ok: false, error }
  }
}
