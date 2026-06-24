import {
  clonePreferences,
  countVisibleItems,
  createDefaultPreferences,
  reorderArray,
} from '../../../lib/menu/resolve'
import type {
  MenuGroupId,
  MenuItemId,
  UserMenuPreferences,
} from '../../../lib/menu/types'

export interface MenuPreferencesState {
  preferences: UserMenuPreferences
  draft: UserMenuPreferences
  isCustomizeOpen: boolean
  toastMessage: string | null
}

export type MenuPreferencesAction =
  | { type: 'OPEN_CUSTOMIZE' }
  | { type: 'CLOSE_CUSTOMIZE' }
  | { type: 'CANCEL' }
  | { type: 'SAVE_SUCCESS'; preferences: UserMenuPreferences }
  | { type: 'SAVE_FAILURE' }
  | { type: 'CLEAR_TOAST' }
  | { type: 'SHOW_TOAST'; message: string }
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
  | { type: 'APPLY_PRESET'; preferences: Omit<UserMenuPreferences, 'updatedAt'> }
  | { type: 'IMPORT_PREFERENCES'; preferences: UserMenuPreferences }

export function createInitialMenuPreferencesState(
  preferences: UserMenuPreferences,
): MenuPreferencesState {
  return {
    preferences,
    draft: clonePreferences(preferences),
    isCustomizeOpen: false,
    toastMessage: null,
  }
}

export function menuPreferencesReducer(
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
    case 'SHOW_TOAST':
      return { ...state, toastMessage: action.message }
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
          (id) => id !== action.itemId,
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
    case 'APPLY_PRESET': {
      const nextDraft = clonePreferences({
        ...action.preferences,
        updatedAt: state.draft.updatedAt,
      })
      return {
        ...state,
        draft: nextDraft,
        toastMessage: null,
      }
    }
    case 'IMPORT_PREFERENCES':
      return {
        ...state,
        preferences: action.preferences,
        draft: clonePreferences(action.preferences),
        isCustomizeOpen: false,
        toastMessage: null,
      }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}
