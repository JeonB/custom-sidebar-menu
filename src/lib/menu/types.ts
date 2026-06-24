export type MenuGroupId =
  | 'dashboard'
  | 'market'
  | 'ai'
  | 'trading'
  | 'portfolio'
  | 'settings'

export type MenuItemId =
  | 'dashboard-overview'
  | 'dashboard-realtime'
  | 'dashboard-indices'
  | 'dashboard-ai-brief'
  | 'dashboard-alerts'
  | 'market-domestic'
  | 'market-global'
  | 'market-sector'
  | 'market-technical'
  | 'market-news'
  | 'ai-recommend'
  | 'ai-sentiment'
  | 'ai-forecast'
  | 'ai-assistant'
  | 'ai-report'
  | 'trading-order'
  | 'trading-history'
  | 'trading-watchlist'
  | 'trading-screener'
  | 'trading-paper'
  | 'portfolio-holdings'
  | 'portfolio-performance'
  | 'portfolio-rebalance'
  | 'portfolio-dividend'
  | 'portfolio-tax'
  | 'settings-account'
  | 'settings-notifications'
  | 'settings-sidebar'
  | 'settings-theme'
  | 'settings-api'

export type MenuIconName = string

export interface MenuItem {
  id: MenuItemId
  groupId: MenuGroupId
  label: string
  path: string
  description?: string
  icon: MenuIconName
}

export interface MenuGroup {
  id: MenuGroupId
  label: string
  icon: MenuIconName
  itemIds: MenuItemId[]
}

export interface MenuCatalog {
  groups: MenuGroup[]
  items: Record<MenuItemId, MenuItem>
}

export interface UserMenuPreferences {
  version: 1
  groupOrder: MenuGroupId[]
  itemOrderByGroup: Record<MenuGroupId, MenuItemId[]>
  hiddenItemIds: MenuItemId[]
  updatedAt: string
}

export interface ResolvedSidebarGroup {
  group: MenuGroup
  items: MenuItem[]
}

export interface ResolvedSidebar {
  groups: ResolvedSidebarGroup[]
}

export interface MenuPreset {
  id: string
  name: string
  description: string
  preferences: Omit<UserMenuPreferences, 'updatedAt'>
}

export type ImportPreferencesResult =
  | { ok: true; preferences: UserMenuPreferences; warnings: string[] }
  | { ok: false; errors: string[] }

export interface MenuSearchState {
  query: string
  matchedItemIds: MenuItemId[] | null
}
