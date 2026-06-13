import type { MenuCatalog, MenuGroupId, MenuItemId, ResolvedSidebar, UserMenuPreferences } from '../../../lib/menu/types'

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
}

export interface MenuPreferencesContextValue {
  catalog: MenuCatalog
  preferences: UserMenuPreferences
  draft: UserMenuPreferences
  resolved: ResolvedSidebar
  draftResolved: ResolvedSidebar
  isCustomizeOpen: boolean
  toastMessage: string | null
  openCustomize: () => void
  closeCustomize: () => void
  actions: MenuPreferencesActions
}
