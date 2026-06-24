import {
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import {
  copyPreferencesToClipboard,
  downloadPreferencesFile,
} from '../../../lib/menu/exportPreferences'
import { validateImportFile } from '../../../lib/menu/importPreferences'
import { getPresetById } from '../../../lib/menu/presets'
import {
  preferencesContentEqual,
  resolveSidebarPreferences,
} from '../../../lib/menu/resolve'
import { loadMenuPreferences, saveMenuPreferences } from '../../../lib/menu/storage'
import type { UserMenuPreferences } from '../../../lib/menu/types'
import type {
  MenuPreferencesActions,
  MenuPreferencesContextValue,
} from './menuPreferencesTypes'
import {
  createInitialMenuPreferencesState,
  menuPreferencesReducer,
} from './menuPreferencesReducer'
import { SidebarPreferencesContext } from './sidebarContext'

export function MenuPreferencesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(menuPreferencesReducer, undefined, () =>
    createInitialMenuPreferencesState(loadMenuPreferences()),
  )

  const resolved = useMemo(
    () => resolveSidebarPreferences(MENU_CATALOG, state.preferences),
    [state.preferences],
  )

  const draftResolved = useMemo(
    () => resolveSidebarPreferences(MENU_CATALOG, state.draft),
    [state.draft],
  )

  const hasUnsavedDraftChanges = useMemo(
    () => !preferencesContentEqual(state.draft, state.preferences),
    [state.draft, state.preferences],
  )

  const openCustomize = useCallback(() => {
    dispatch({ type: 'OPEN_CUSTOMIZE' })
  }, [])

  const closeCustomize = useCallback(() => {
    dispatch({ type: 'CLOSE_CUSTOMIZE' })
  }, [])

  const actions = useMemo<MenuPreferencesActions>(
    () => ({
      reorderGroups: (activeId, overId) => {
        dispatch({ type: 'REORDER_GROUPS', activeId, overId })
      },
      reorderItems: (groupId, activeId, overId) => {
        dispatch({ type: 'REORDER_ITEMS', groupId, activeId, overId })
      },
      toggleItemVisibility: (itemId) => {
        dispatch({ type: 'TOGGLE_ITEM_VISIBILITY', itemId })
      },
      resetToDefault: () => {
        dispatch({ type: 'RESET_DRAFT' })
      },
      save: () => {
        const nextPreferences: UserMenuPreferences = {
          ...state.draft,
          updatedAt: new Date().toISOString(),
        }
        const result = saveMenuPreferences(nextPreferences)
        if (result.ok) {
          dispatch({ type: 'SAVE_SUCCESS', preferences: nextPreferences })
        } else {
          dispatch({ type: 'SAVE_FAILURE' })
        }
      },
      cancel: () => {
        dispatch({ type: 'CANCEL' })
      },
      clearToast: () => {
        dispatch({ type: 'CLEAR_TOAST' })
      },
      applyPreset: (presetId) => {
        if (presetId === 'preset-default') {
          dispatch({ type: 'RESET_DRAFT' })
          return
        }
        const preset = getPresetById(presetId)
        if (!preset) {
          return
        }
        dispatch({ type: 'APPLY_PRESET', preferences: preset.preferences })
      },
      importPreferences: (file) => validateImportFile(file),
      confirmImportPreferences: (preferences) => {
        const result = saveMenuPreferences(preferences)
        if (result.ok) {
          dispatch({ type: 'IMPORT_PREFERENCES', preferences })
        } else {
          dispatch({ type: 'SAVE_FAILURE' })
        }
      },
      exportPreferencesToFile: () => {
        if (!preferencesContentEqual(state.draft, state.preferences)) {
          dispatch({
            type: 'SHOW_TOAST',
            message: '저장 후보내기를 권장합니다',
          })
        }
        downloadPreferencesFile(state.preferences)
      },
      exportPreferencesToClipboard: async () => {
        if (!preferencesContentEqual(state.draft, state.preferences)) {
          dispatch({
            type: 'SHOW_TOAST',
            message: '저장 후보내기를 권장합니다',
          })
        }
        try {
          await copyPreferencesToClipboard(state.preferences)
          dispatch({
            type: 'SHOW_TOAST',
            message: '클립보드에 복사했습니다',
          })
        } catch {
          dispatch({
            type: 'SHOW_TOAST',
            message: '클립보드 복사에 실패했습니다',
          })
        }
      },
    }),
    [state.draft, state.preferences],
  )

  const value = useMemo<MenuPreferencesContextValue>(
    () => ({
      catalog: MENU_CATALOG,
      preferences: state.preferences,
      draft: state.draft,
      resolved,
      draftResolved,
      isCustomizeOpen: state.isCustomizeOpen,
      toastMessage: state.toastMessage,
      hasUnsavedDraftChanges,
      openCustomize,
      closeCustomize,
      actions,
    }),
    [
      state.preferences,
      state.draft,
      state.isCustomizeOpen,
      state.toastMessage,
      resolved,
      draftResolved,
      hasUnsavedDraftChanges,
      openCustomize,
      closeCustomize,
      actions,
    ],
  )

  return (
    <SidebarPreferencesContext.Provider value={value}>
      {children}
    </SidebarPreferencesContext.Provider>
  )
}
