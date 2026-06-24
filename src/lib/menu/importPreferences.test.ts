import { describe, expect, it } from 'vitest'
import { MENU_CATALOG } from './catalog'
import { createDefaultPreferences } from './resolve'
import {
  MAX_IMPORT_FILE_SIZE_BYTES,
  validateImportFile,
} from './importPreferences'

function createJsonFile(content: string, size?: number): File {
  const body = size !== undefined ? content.padEnd(size, ' ') : content
  return new File([body], 'import.json', { type: 'application/json' })
}

describe('validateImportFile', () => {
  it('accepts valid preferences', async () => {
    const preferences = createDefaultPreferences(MENU_CATALOG)
    const file = createJsonFile(JSON.stringify(preferences))

    const result = await validateImportFile(file)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.preferences.version).toBe(1)
      expect(result.warnings).toEqual([])
    }
  })

  it('rejects oversized files', async () => {
    const file = createJsonFile('{}', MAX_IMPORT_FILE_SIZE_BYTES + 1)
    const result = await validateImportFile(file)
    expect(result).toEqual({ ok: false, errors: ['파일이 너무 큽니다'] })
  })

  it('rejects invalid JSON', async () => {
    const result = await validateImportFile(createJsonFile('{invalid'))
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors).toContain('올바른 JSON 형식이 아닙니다')
    }
  })

  it('rejects unsupported versions', async () => {
    const file = createJsonFile(
      JSON.stringify({
        version: 2,
        groupOrder: [],
        itemOrderByGroup: {},
        hiddenItemIds: [],
      }),
    )
    const result = await validateImportFile(file)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors).toContain('지원하지 않는 버전입니다')
    }
  })

  it('strips unknown item ids with warnings', async () => {
    const preferences = createDefaultPreferences(MENU_CATALOG)
    const file = createJsonFile(
      JSON.stringify({
        ...preferences,
        hiddenItemIds: ['dashboard-overview', 'unknown-menu-id'],
        itemOrderByGroup: {
          ...preferences.itemOrderByGroup,
          dashboard: ['dashboard-overview', 'ghost-item'],
        },
      }),
    )

    const result = await validateImportFile(file)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.preferences.hiddenItemIds).toEqual(['dashboard-overview'])
      expect(result.warnings).toContain('알 수 없는 메뉴 2개 무시됨')
    }
  })

  it('rejects imports that hide every menu item', async () => {
    const preferences = createDefaultPreferences(MENU_CATALOG)
    const file = createJsonFile(
      JSON.stringify({
        ...preferences,
        hiddenItemIds: MENU_CATALOG.groups.flatMap((group) => group.itemIds),
      }),
    )

    const result = await validateImportFile(file)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors).toContain('최소 1개 메뉴는 표시되어야 합니다')
    }
  })
})
