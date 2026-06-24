import { describe, expect, it } from 'vitest'
import { MENU_CATALOG } from './catalog'
import { getPresetById, MENU_PRESETS } from './presets'
import { countVisibleItems, createDefaultPreferences } from './resolve'

describe('MENU_PRESETS', () => {
  it('defines four presets', () => {
    expect(MENU_PRESETS).toHaveLength(4)
    expect(MENU_PRESETS.map((preset) => preset.id)).toEqual([
      'preset-default',
      'preset-trader',
      'preset-ai-analyst',
      'preset-minimal',
    ])
  })

  it('keeps preset-default aligned with createDefaultPreferences', () => {
    const preset = getPresetById('preset-default')!
    const defaults = createDefaultPreferences(MENU_CATALOG)

    expect(preset.preferences.groupOrder).toEqual(defaults.groupOrder)
    expect(preset.preferences.hiddenItemIds).toEqual([])
    expect(preset.preferences.itemOrderByGroup).toEqual(defaults.itemOrderByGroup)
  })

  it('ensures each preset leaves at least one visible menu item', () => {
    for (const preset of MENU_PRESETS) {
      const visible = countVisibleItems({
        ...preset.preferences,
        updatedAt: new Date().toISOString(),
      })
      expect(visible).toBeGreaterThanOrEqual(1)
    }
  })

  it('applies trader preset group order and hidden items', () => {
    const preset = getPresetById('preset-trader')!
    expect(preset.preferences.groupOrder[0]).toBe('trading')
    expect(preset.preferences.hiddenItemIds).toContain('trading-paper')
    expect(preset.preferences.hiddenItemIds).toContain('ai-report')
  })

  it('shows only eight items in minimal preset', () => {
    const preset = getPresetById('preset-minimal')!
    const preferences = {
      ...preset.preferences,
      updatedAt: new Date().toISOString(),
    }

    expect(countVisibleItems(preferences)).toBe(8)
    expect(preset.preferences.hiddenItemIds).toHaveLength(22)
  })
})
