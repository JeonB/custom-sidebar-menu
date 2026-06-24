import { MENU_CATALOG } from './catalog'
import { createDefaultPreferences } from './resolve'
import type { MenuGroupId, MenuItemId, MenuPreset } from './types'

function buildItemOrderByGroup(): Record<MenuGroupId, MenuItemId[]> {
  return Object.fromEntries(
    MENU_CATALOG.groups.map((group) => [group.id, [...group.itemIds]]),
  ) as Record<MenuGroupId, MenuItemId[]>
}

const defaultSnapshot = createDefaultPreferences(MENU_CATALOG)

const PRESET_DEFAULT: MenuPreset = {
  id: 'preset-default',
  name: '기본',
  description: '전체 30개 메뉴 표시, 카탈로그 기본 순서',
  preferences: {
    version: defaultSnapshot.version,
    groupOrder: [...defaultSnapshot.groupOrder],
    itemOrderByGroup: buildItemOrderByGroup(),
    hiddenItemIds: [],
  },
}

const PRESET_TRADER: MenuPreset = {
  id: 'preset-trader',
  name: '트레이더용',
  description: '실시간 시세·주문·관심종목 중심, AI·설정 부가 메뉴 축소',
  preferences: {
    version: 1,
    groupOrder: [
      'trading',
      'dashboard',
      'market',
      'portfolio',
      'ai',
      'settings',
    ],
    itemOrderByGroup: buildItemOrderByGroup(),
    hiddenItemIds: [
      'ai-report',
      'ai-assistant',
      'market-news',
      'portfolio-tax',
      'portfolio-dividend',
      'portfolio-rebalance',
      'settings-theme',
      'settings-api',
      'trading-paper',
      'dashboard-indices',
    ],
  },
}

const PRESET_AI_ANALYST: MenuPreset = {
  id: 'preset-ai-analyst',
  name: 'AI 분석용',
  description: 'AI 도구·시장 분석·리포트 중심, 주문·모의투자 축소',
  preferences: {
    version: 1,
    groupOrder: [
      'ai',
      'market',
      'dashboard',
      'portfolio',
      'trading',
      'settings',
    ],
    itemOrderByGroup: buildItemOrderByGroup(),
    hiddenItemIds: [
      'trading-order',
      'trading-history',
      'trading-paper',
      'portfolio-tax',
      'settings-api',
      'settings-theme',
      'dashboard-alerts',
      'market-domestic',
    ],
  },
}

const MINIMAL_VISIBLE_IDS: MenuItemId[] = [
  'dashboard-overview',
  'dashboard-realtime',
  'trading-watchlist',
  'trading-order',
  'portfolio-holdings',
  'ai-recommend',
  'market-technical',
  'settings-account',
]

const minimalVisibleSet = new Set<MenuItemId>(MINIMAL_VISIBLE_IDS)

const PRESET_MINIMAL: MenuPreset = {
  id: 'preset-minimal',
  name: '최소',
  description: '핵심 8개 메뉴만 표시, 나머지 숨김',
  preferences: {
    version: 1,
    groupOrder: ['dashboard', 'trading', 'portfolio', 'settings', 'market', 'ai'],
    itemOrderByGroup: buildItemOrderByGroup(),
    hiddenItemIds: MENU_CATALOG.groups
      .flatMap((group) => group.itemIds)
      .filter((itemId) => !minimalVisibleSet.has(itemId)),
  },
}

export const MENU_PRESETS: MenuPreset[] = [
  PRESET_DEFAULT,
  PRESET_TRADER,
  PRESET_AI_ANALYST,
  PRESET_MINIMAL,
]

export function getPresetById(presetId: string): MenuPreset | undefined {
  return MENU_PRESETS.find((preset) => preset.id === presetId)
}
