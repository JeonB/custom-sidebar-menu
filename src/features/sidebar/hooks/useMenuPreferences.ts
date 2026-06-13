import { useContext } from 'react'
import { SidebarPreferencesContext } from '../context/sidebarContext'
import type { MenuPreferencesContextValue } from '../context/menuPreferencesTypes'

export function useMenuPreferences(): MenuPreferencesContextValue {
  const context = useContext(SidebarPreferencesContext)
  if (!context) {
    throw new Error(
      'useMenuPreferences must be used within MenuPreferencesProvider',
    )
  }
  return context
}
