import type { MenuCatalog, MenuGroupId, MenuItemId, ImportPreferencesResult, ResolvedSidebar, UserMenuPreferences } from '../../../lib/menu/types'

export interface MenuPreferencesActions {
  reorderGroups: (activeId: MenuGroupId, overId: MenuGroupId) => void
  reorderItems: (
    groupId: MenuGroupId,
    activeId: MenuItemId,
    overId: MenuItemId,
  ) => void
  toggleItemVisibility: (itemId: MenuItemId) => void
  resetToDefault: () => void
  save: () => void
  cancel: () => void
  clearToast: () => void
  applyPreset: (presetId: string) => void
  importPreferences: (file: File) => Promise<ImportPreferencesResult>
  confirmImportPreferences: (preferences: UserMenuPreferences) => void
  exportPreferencesToFile: () => void
  exportPreferencesToClipboard: () => Promise<void>
}

export interface MenuPreferencesContextValue {
  catalog: MenuCatalog
  preferences: UserMenuPreferences
  draft: UserMenuPreferences
  resolved: ResolvedSidebar
  draftResolved: ResolvedSidebar
  isCustomizeOpen: boolean
  toastMessage: string | null
  hasUnsavedDraftChanges: boolean
  openCustomize: () => void
  closeCustomize: () => void
  actions: MenuPreferencesActions
}
