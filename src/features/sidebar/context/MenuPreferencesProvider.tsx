import {
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import { resolveSidebarPreferences } from '../../../lib/menu/resolve'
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
    }),
    [state.draft],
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
