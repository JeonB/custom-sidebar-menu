import type { UserMenuPreferences } from './types'

export const EXPORT_FILENAME = 'menu-preferences.json'

export function serializePreferences(
  preferences: UserMenuPreferences,
): string {
  return JSON.stringify(preferences, null, 2)
}

export function downloadPreferencesFile(
  preferences: UserMenuPreferences,
): void {
  const blob = new Blob([serializePreferences(preferences)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = EXPORT_FILENAME
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function copyPreferencesToClipboard(
  preferences: UserMenuPreferences,
): Promise<void> {
  await navigator.clipboard.writeText(serializePreferences(preferences))
}
