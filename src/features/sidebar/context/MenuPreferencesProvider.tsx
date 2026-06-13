import {
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import {
  clonePreferences,
  countVisibleItems,
  createDefaultPreferences,
  reorderArray,
  resolveSidebarPreferences,
} from '../../../lib/menu/resolve'
import { loadMenuPreferences, saveMenuPreferences } from '../../../lib/menu/storage'
import type {
  MenuGroupId,
  MenuItemId,
  UserMenuPreferences,
} from '../../../lib/menu/types'
import type {
  MenuPreferencesActions,
  MenuPreferencesContextValue,
} from './menuPreferencesTypes'
import { SidebarPreferencesContext } from './sidebarContext'

interface MenuPreferencesState {
  preferences: UserMenuPreferences
  draft: UserMenuPreferences
  isCustomizeOpen: boolean
  toastMessage: string | null
}

type MenuPreferencesAction =
  | { type: 'OPEN_CUSTOMIZE' }
  | { type: 'CLOSE_CUSTOMIZE' }
  | { type: 'CANCEL' }
  | { type: 'SAVE_SUCCESS'; preferences: UserMenuPreferences }
  | { type: 'SAVE_FAILURE' }
  | { type: 'CLEAR_TOAST' }
  | {
      type: 'REORDER_GROUPS'
      activeId: MenuGroupId
      overId: MenuGroupId
    }
  | {
      type: 'REORDER_ITEMS'
      groupId: MenuGroupId
      activeId: MenuItemId
      overId: MenuItemId
    }
  | { type: 'TOGGLE_ITEM_VISIBILITY'; itemId: MenuItemId }
  | { type: 'RESET_DRAFT' }

function menuPreferencesReducer(
  state: MenuPreferencesState,
  action: MenuPreferencesAction,
): MenuPreferencesState {
  switch (action.type) {
    case 'OPEN_CUSTOMIZE':
      return {
        ...state,
        isCustomizeOpen: true,
        draft: clonePreferences(state.preferences),
        toastMessage: null,
      }
    case 'CLOSE_CUSTOMIZE':
      return { ...state, isCustomizeOpen: false, toastMessage: null }
    case 'CANCEL':
      return {
        ...state,
        isCustomizeOpen: false,
        draft: clonePreferences(state.preferences),
        toastMessage: null,
      }
    case 'SAVE_SUCCESS':
      return {
        ...state,
        preferences: action.preferences,
        draft: clonePreferences(action.preferences),
        isCustomizeOpen: false,
        toastMessage: null,
      }
    case 'SAVE_FAILURE':
      return {
        ...state,
        toastMessage: '설정을 저장하지 못했습니다. 저장 공간을 확인해 주세요.',
      }
    case 'CLEAR_TOAST':
      return { ...state, toastMessage: null }
    case 'REORDER_GROUPS': {
      const nextDraft = clonePreferences(state.draft)
      nextDraft.groupOrder = reorderArray(
        nextDraft.groupOrder,
        action.activeId,
        action.overId,
      )
      return { ...state, draft: nextDraft }
    }
    case 'REORDER_ITEMS': {
      const nextDraft = clonePreferences(state.draft)
      const currentOrder = nextDraft.itemOrderByGroup[action.groupId] ?? []
      nextDraft.itemOrderByGroup[action.groupId] = reorderArray(
        currentOrder,
        action.activeId,
        action.overId,
      )
      return { ...state, draft: nextDraft }
    }
    case 'TOGGLE_ITEM_VISIBILITY': {
      const nextDraft = clonePreferences(state.draft)
      const isHidden = nextDraft.hiddenItemIds.includes(action.itemId)

      if (isHidden) {
        nextDraft.hiddenItemIds = nextDraft.hiddenItemIds.filter(
          (id: MenuItemId) => id !== action.itemId,
        )
        return { ...state, draft: nextDraft, toastMessage: null }
      }

      if (countVisibleItems(nextDraft) <= 1) {
        return {
          ...state,
          toastMessage: '최소 1개의 메뉴는 표시 상태를 유지해야 합니다.',
        }
      }

      nextDraft.hiddenItemIds = [...nextDraft.hiddenItemIds, action.itemId]
      return { ...state, draft: nextDraft, toastMessage: null }
    }
    case 'RESET_DRAFT':
      return {
        ...state,
        draft: createDefaultPreferences(),
        toastMessage: null,
      }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

const initialPreferences = loadMenuPreferences()

export function MenuPreferencesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(menuPreferencesReducer, {
    preferences: initialPreferences,
    draft: clonePreferences(initialPreferences),
    isCustomizeOpen: false,
    toastMessage: null,
  })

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
