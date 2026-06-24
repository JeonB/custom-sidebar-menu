import { MENU_CATALOG } from './catalog'
import { countVisibleItems } from './resolve'
import type {
  ImportPreferencesResult,
  MenuGroupId,
  MenuItemId,
  UserMenuPreferences,
} from './types'

export const MAX_IMPORT_FILE_SIZE_BYTES = 32 * 1024
const MAX_GROUP_COUNT = 10
const MAX_ITEM_COUNT = 50

const CATALOG_GROUP_IDS = new Set<MenuGroupId>(
  MENU_CATALOG.groups.map((group) => group.id),
)

const CATALOG_ITEM_IDS = new Set<MenuItemId>(
  Object.keys(MENU_CATALOG.items) as MenuItemId[],
)

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseWhitelistPreferences(
  raw: Record<string, unknown>,
): Omit<UserMenuPreferences, 'updatedAt'> | null {
  if (raw.version !== 1) {
    return null
  }

  if (!Array.isArray(raw.groupOrder) || !Array.isArray(raw.hiddenItemIds)) {
    return null
  }

  if (!isPlainObject(raw.itemOrderByGroup)) {
    return null
  }

  return {
    version: 1,
    groupOrder: raw.groupOrder as MenuGroupId[],
    itemOrderByGroup: raw.itemOrderByGroup as Record<MenuGroupId, MenuItemId[]>,
    hiddenItemIds: raw.hiddenItemIds as MenuItemId[],
  }
}

export async function validateImportFile(
  file: File,
): Promise<ImportPreferencesResult> {
  if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
    return { ok: false, errors: ['파일이 너무 큽니다'] }
  }

  let text: string
  try {
    text = await file.text()
  } catch {
    return { ok: false, errors: ['파일을 읽을 수 없습니다'] }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['올바른 JSON 형식이 아닙니다'] }
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, errors: ['올바른 JSON 형식이 아닙니다'] }
  }

  const snapshot = parseWhitelistPreferences(parsed)
  if (!snapshot) {
    if (parsed.version !== undefined && parsed.version !== 1) {
      return { ok: false, errors: ['지원하지 않는 버전입니다'] }
    }
    return { ok: false, errors: ['올바른 JSON 형식이 아닙니다'] }
  }

  const errors: string[] = []
  const warnings: string[] = []

  if (snapshot.groupOrder.length > MAX_GROUP_COUNT) {
    return { ok: false, errors: ['그룹 수가 너무 많습니다'] }
  }

  const invalidGroups = snapshot.groupOrder.filter(
    (groupId) => !CATALOG_GROUP_IDS.has(groupId),
  )
  if (invalidGroups.length > 0) {
    errors.push(`알 수 없는 그룹: ${invalidGroups.join(', ')}`)
  }

  const sanitizedItemOrderByGroup = {} as Record<MenuGroupId, MenuItemId[]>
  let unknownItemCount = 0

  for (const [groupKey, itemIds] of Object.entries(snapshot.itemOrderByGroup)) {
    if (!CATALOG_GROUP_IDS.has(groupKey as MenuGroupId)) {
      unknownItemCount += Array.isArray(itemIds) ? itemIds.length : 0
      continue
    }

    if (!Array.isArray(itemIds)) {
      errors.push(`그룹 ${groupKey}의 항목 목록이 올바르지 않습니다`)
      continue
    }

    if (itemIds.length > MAX_ITEM_COUNT) {
      return { ok: false, errors: ['항목 수가 너무 많습니다'] }
    }

    const validItems: MenuItemId[] = []
    for (const itemId of itemIds) {
      if (typeof itemId !== 'string' || !CATALOG_ITEM_IDS.has(itemId as MenuItemId)) {
        unknownItemCount += 1
        continue
      }
      validItems.push(itemId as MenuItemId)
    }

    sanitizedItemOrderByGroup[groupKey as MenuGroupId] = validItems
  }

  for (const group of MENU_CATALOG.groups) {
    if (!sanitizedItemOrderByGroup[group.id]) {
      sanitizedItemOrderByGroup[group.id] = [...group.itemIds]
    }
  }

  const sanitizedHiddenItemIds: MenuItemId[] = []
  for (const itemId of snapshot.hiddenItemIds) {
    if (typeof itemId !== 'string' || !CATALOG_ITEM_IDS.has(itemId as MenuItemId)) {
      unknownItemCount += 1
      continue
    }
    sanitizedHiddenItemIds.push(itemId as MenuItemId)
  }

  if (unknownItemCount > 0) {
    warnings.push(`알 수 없는 메뉴 ${unknownItemCount}개 무시됨`)
  }

  const validGroupOrder = snapshot.groupOrder.filter((groupId) =>
    CATALOG_GROUP_IDS.has(groupId),
  )

  if (validGroupOrder.length === 0) {
    errors.push('유효한 그룹 순서가 없습니다')
  }

  if (errors.length > 0) {
    return { ok: false, errors }
  }

  const preferences: UserMenuPreferences = {
    version: 1,
    groupOrder: validGroupOrder,
    itemOrderByGroup: sanitizedItemOrderByGroup,
    hiddenItemIds: sanitizedHiddenItemIds,
    updatedAt:
      typeof parsed.updatedAt === 'string'
        ? parsed.updatedAt
        : new Date().toISOString(),
  }

  if (countVisibleItems(preferences) < 1) {
    return { ok: false, errors: ['최소 1개 메뉴는 표시되어야 합니다'] }
  }

  return { ok: true, preferences, warnings }
}
