import { LayoutGrid, Settings } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { menuIconMap, resolveMenuIcon } from './iconMap'

describe('menuIconMap', () => {
  it('maps all 6 group icons from the plan', () => {
    const groupIcons = [
      'LayoutDashboard',
      'LineChart',
      'Sparkles',
      'ArrowLeftRight',
      'PieChart',
      'Settings',
    ]

    for (const iconName of groupIcons) {
      expect(menuIconMap[iconName as keyof typeof menuIconMap]).toBeDefined()
    }
  })
})

describe('resolveMenuIcon', () => {
  it('returns the mapped icon component', () => {
    expect(resolveMenuIcon('Settings')).toBe(Settings)
  })

  it('falls back to LayoutGrid for unknown names', () => {
    expect(resolveMenuIcon('UnknownIconName')).toBe(LayoutGrid)
  })
})
