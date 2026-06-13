import { createContext } from 'react'
import type { MenuPreferencesContextValue } from './menuPreferencesTypes'

export const SidebarPreferencesContext =
  createContext<MenuPreferencesContextValue | null>(null)
