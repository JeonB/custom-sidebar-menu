import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Eye, EyeOff, GripVertical } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import { filterMenuItemsForSearch, highlightSearchMatch } from '../../../lib/menu/search'
import type { MenuGroupId, MenuItem, MenuItemId } from '../../../lib/menu/types'
import { cn } from '../../../lib/cn'
import { useMenuPreferences } from '../hooks/useMenuPreferences'
import { MenuIcon } from './MenuIcon'
import { MenuSearchInput } from './MenuSearchInput'
import { PreferencesDataPanel } from './PreferencesDataPanel'
import { PresetPicker } from './PresetPicker'

type DrawerTab = 'visible' | 'hidden'

function HighlightedText({ text, query }: { text: string; query: string }) {
  const parts = highlightSearchMatch(text, query)
  if (!parts) {
    return <>{text}</>
  }

  return (
    <>
      {parts.before}
      <mark className="rounded bg-primary/20 text-primary">{parts.match}</mark>
      {parts.after}
    </>
  )
}

interface SortableCustomizeRowProps {
  item: MenuItem
  groupLabel: string
  hidden: boolean
  searchQuery: string
  dragDisabled: boolean
  isKeyboardFocused: boolean
  rowRef?: (element: HTMLDivElement | null) => void
  onToggleVisibility: (itemId: MenuItemId) => void
}

function SortableCustomizeRow({
  item,
  groupLabel,
  hidden,
  searchQuery,
  dragDisabled,
  isKeyboardFocused,
  rowRef,
  onToggleVisibility,
}: SortableCustomizeRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: hidden || dragDisabled })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const setRef = (element: HTMLDivElement | null) => {
    setNodeRef(element)
    rowRef?.(element)
  }

  return (
    <div
      ref={setRef}
      style={style}
      data-search-row={item.id}
      tabIndex={isKeyboardFocused ? 0 : -1}
      className={cn(
        'flex items-center gap-2 rounded-md border border-border bg-background px-2 py-2 outline-none',
        isDragging && 'opacity-70',
        isKeyboardFocused && 'ring-2 ring-primary',
      )}
    >
      <button
        type="button"
        className={cn(
          'text-muted hover:text-foreground',
          (hidden || dragDisabled) && 'cursor-not-allowed opacity-40',
        )}
        aria-label={`${item.label} 순서 변경`}
        disabled={hidden || dragDisabled}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} aria-hidden />
      </button>
      <MenuIcon name={item.icon} className="text-muted" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">
          <HighlightedText text={item.label} query={searchQuery} />
        </p>
        <p className="truncate text-xs text-muted">
          <HighlightedText text={groupLabel} query={searchQuery} />
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          onToggleVisibility(item.id)
        }}
        className="rounded-md p-1 text-muted hover:bg-surface hover:text-foreground"
        aria-label={hidden ? `${item.label} 표시` : `${item.label} 숨김`}
      >
        {hidden ? (
          <EyeOff size={16} aria-hidden />
        ) : (
          <Eye size={16} aria-hidden />
        )}
      </button>
    </div>
  )
}

interface SortableGroupSectionProps {
  groupId: MenuGroupId
  label: string
  itemIds: MenuItemId[]
  hiddenItemIds: Set<MenuItemId>
  tab: DrawerTab
  searchQuery: string
  matchedItemIds: Set<MenuItemId> | null
  dragDisabled: boolean
  focusedItemId: MenuItemId | null
  registerRowRef: (itemId: MenuItemId, element: HTMLDivElement | null) => void
  onReorderItems: (
    groupId: MenuGroupId,
    activeId: MenuItemId,
    overId: MenuItemId,
  ) => void
  onToggleVisibility: (itemId: MenuItemId) => void
}

function SortableGroupSection({
  groupId,
  label,
  itemIds,
  hiddenItemIds,
  tab,
  searchQuery,
  matchedItemIds,
  dragDisabled,
  focusedItemId,
  registerRowRef,
  onReorderItems,
  onToggleVisibility,
}: SortableGroupSectionProps) {
  const filteredIds = itemIds.filter((itemId) => {
    const isHidden = hiddenItemIds.has(itemId)
    const matchesTab = tab === 'hidden' ? isHidden : !isHidden
    const matchesSearch =
      matchedItemIds === null ? true : matchedItemIds.has(itemId)
    return matchesTab && matchesSearch
  })

  if (filteredIds.length === 0) {
    return null
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) {
      return
    }

    onReorderItems(
      groupId,
      String(active.id) as MenuItemId,
      String(over.id) as MenuItemId,
    )
  }

  const list = (
    <div className="space-y-2">
      {filteredIds.map((itemId) => {
        const item = MENU_CATALOG.items[itemId]
        return (
          <SortableCustomizeRow
            key={item.id}
            item={item}
            groupLabel={label}
            hidden={tab === 'hidden'}
            searchQuery={searchQuery}
            dragDisabled={dragDisabled}
            isKeyboardFocused={focusedItemId === item.id}
            rowRef={(element) => {
              registerRowRef(item.id, element)
            }}
            onToggleVisibility={onToggleVisibility}
          />
        )
      })}
    </div>
  )

  return (
    <section className="space-y-2">
      <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
        <HighlightedText text={label} query={searchQuery} />
      </h3>
      {dragDisabled ? (
        list
      ) : (
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={filteredIds}
            strategy={verticalListSortingStrategy}
          >
            {list}
          </SortableContext>
        </DndContext>
      )}
    </section>
  )
}

function SortableGroupOrderRow({
  groupId,
  label,
  icon,
  dragDisabled,
}: {
  groupId: MenuGroupId
  label: string
  icon: string
  dragDisabled: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: groupId, disabled: dragDisabled })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-md border border-border bg-background px-2 py-2"
    >
      <button
        type="button"
        className={cn(
          'text-muted hover:text-foreground',
          dragDisabled && 'cursor-not-allowed opacity-40',
        )}
        aria-label={`${label} 그룹 순서 변경`}
        disabled={dragDisabled}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} aria-hidden />
      </button>
      <MenuIcon name={icon} />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function SidebarCustomizeDrawer() {
  const { isCustomizeOpen } = useMenuPreferences()

  if (!isCustomizeOpen) {
    return null
  }

  return <SidebarCustomizeDrawerContent />
}

function SidebarCustomizeDrawerContent() {
  const { draft, toastMessage, actions } = useMenuPreferences()
  const [tab, setTab] = useState<DrawerTab>('visible')
  const [searchQuery, setSearchQuery] = useState('')
  const [focusedItemId, setFocusedItemId] = useState<MenuItemId | null>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const rowRefs = useRef(new Map<MenuItemId, HTMLDivElement>())

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const matchedItemIds = useMemo(
    () => filterMenuItemsForSearch(MENU_CATALOG, draft, searchQuery),
    [draft, searchQuery],
  )

  const isSearchActive = matchedItemIds !== null
  const visibleMatchedIds = useMemo(() => {
    if (!matchedItemIds) {
      return []
    }
    const hidden = new Set(draft.hiddenItemIds)
    return matchedItemIds.filter((itemId) => {
      const isHidden = hidden.has(itemId)
      return tab === 'hidden' ? isHidden : !isHidden
    })
  }, [draft.hiddenItemIds, matchedItemIds, tab])

  useEffect(() => {
    if (!isSearchActive || visibleMatchedIds.length === 0) {
      return
    }

    const handleRowKeyDown = (event: KeyboardEvent) => {
      const currentIndex = focusedItemId
        ? visibleMatchedIds.indexOf(focusedItemId)
        : -1

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const nextIndex =
          currentIndex < visibleMatchedIds.length - 1 ? currentIndex + 1 : 0
        setFocusedItemId(visibleMatchedIds[nextIndex] ?? null)
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        const nextIndex =
          currentIndex > 0 ? currentIndex - 1 : visibleMatchedIds.length - 1
        setFocusedItemId(visibleMatchedIds[nextIndex] ?? null)
        return
      }

      if (event.key === 'Enter' && focusedItemId) {
        event.preventDefault()
        actions.toggleItemVisibility(focusedItemId)
      }
    }

    document.addEventListener('keydown', handleRowKeyDown)
    return () => {
      document.removeEventListener('keydown', handleRowKeyDown)
    }
  }, [
    actions,
    focusedItemId,
    isSearchActive,
    visibleMatchedIds,
  ])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && document.activeElement !== searchInputRef.current) {
        actions.cancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [actions])

  useEffect(() => {
    drawerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (focusedItemId) {
      rowRefs.current.get(focusedItemId)?.focus()
    }
  }, [focusedItemId])

  const hiddenItemIds = new Set<MenuItemId>(draft.hiddenItemIds)
  const matchedSet =
    matchedItemIds === null ? null : new Set<MenuItemId>(matchedItemIds)

  const handleGroupDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) {
      return
    }

    actions.reorderGroups(
      active.id as MenuGroupId,
      over.id as MenuGroupId,
    )
  }

  const clearSearch = () => {
    setSearchQuery('')
    setFocusedItemId(null)
    searchInputRef.current?.focus()
  }

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      clearSearch()
      return
    }

    if (event.key === 'ArrowDown' && visibleMatchedIds.length > 0) {
      event.preventDefault()
      setFocusedItemId(visibleMatchedIds[0] ?? null)
      return
    }

    if (event.key === 'ArrowUp' && visibleMatchedIds.length > 0) {
      event.preventDefault()
      setFocusedItemId(visibleMatchedIds.at(-1) ?? null)
    }
  }

  const registerRowRef = (itemId: MenuItemId, element: HTMLDivElement | null) => {
    if (element) {
      rowRefs.current.set(itemId, element)
    } else {
      rowRefs.current.delete(itemId)
    }
  }

  const showNoResults =
    isSearchActive && visibleMatchedIds.length === 0 && searchQuery.trim().length > 0

  return (
    <>
      <button
        type="button"
        aria-label="드로어 닫기"
        className="fixed inset-0 z-50 bg-black/50"
        onClick={actions.cancel}
      />

      <div
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-drawer-title"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[360px] flex-col border-l border-border bg-surface shadow-xl outline-none"
      >
        <header className="border-b border-border px-4 py-4">
          <h2 id="customize-drawer-title" className="text-lg font-semibold">
            메뉴 편집
          </h2>
          <p className="mt-1 text-sm text-muted">
            표시할 메뉴와 순서를 변경할 수 있습니다.
          </p>
        </header>

        <div className="space-y-4 border-b border-border px-4 py-3">
          <MenuSearchInput
            query={searchQuery}
            resultCount={matchedItemIds?.length ?? null}
            onQueryChange={(query) => {
              setSearchQuery(query)
              setFocusedItemId(null)
            }}
            onClear={clearSearch}
            onKeyDown={handleSearchKeyDown}
            inputRef={searchInputRef}
          />
          <PresetPicker />
        </div>

        <div className="border-b border-border px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('visible')
                setFocusedItemId(null)
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm',
                tab === 'visible'
                  ? 'bg-primary text-white'
                  : 'text-muted hover:bg-background',
              )}
            >
              표시 중
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('hidden')
                setFocusedItemId(null)
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm',
                tab === 'hidden'
                  ? 'bg-primary text-white'
                  : 'text-muted hover:bg-background',
              )}
            >
              숨김
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          {showNoResults && (
            <div className="rounded-md border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
              <p>검색 결과 없음</p>
              <button
                type="button"
                onClick={clearSearch}
                className="mt-2 text-primary hover:underline"
              >
                검색어 초기화
              </button>
            </div>
          )}

          {tab === 'visible' && !isSearchActive && (
            <section className="space-y-2">
              <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
                메인 메뉴 순서
              </h3>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleGroupDragEnd}
              >
                <SortableContext
                  items={draft.groupOrder}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {draft.groupOrder.map((groupId: MenuGroupId) => {
                      const group = MENU_CATALOG.groups.find(
                        (entry) => entry.id === groupId,
                      )
                      if (!group) {
                        return null
                      }
                      return (
                        <SortableGroupOrderRow
                          key={group.id}
                          groupId={group.id}
                          label={group.label}
                          icon={group.icon}
                          dragDisabled={false}
                        />
                      )
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </section>
          )}

          {!showNoResults &&
            draft.groupOrder.map((groupId: MenuGroupId) => {
              const group = MENU_CATALOG.groups.find(
                (entry) => entry.id === groupId,
              )
              if (!group) {
                return null
              }

              const itemOrder = draft.itemOrderByGroup[groupId] ?? group.itemIds

              return (
                <SortableGroupSection
                  key={`${group.id}-${tab}`}
                  groupId={group.id}
                  label={group.label}
                  itemIds={itemOrder}
                  hiddenItemIds={hiddenItemIds}
                  tab={tab}
                  searchQuery={searchQuery}
                  matchedItemIds={matchedSet}
                  dragDisabled={isSearchActive}
                  focusedItemId={focusedItemId}
                  registerRowRef={registerRowRef}
                  onReorderItems={actions.reorderItems}
                  onToggleVisibility={actions.toggleItemVisibility}
                />
              )
            })}

          <PreferencesDataPanel />
        </div>

        {toastMessage && (
          <div
            role="status"
            className={cn(
              'border-t border-border px-4 py-3 text-sm',
              toastMessage.includes('실패') || toastMessage.includes('최소')
                ? 'bg-fall/10 text-fall'
                : 'bg-background text-foreground',
            )}
          >
            {toastMessage}
          </div>
        )}

        <footer className="flex flex-wrap gap-2 border-t border-border px-4 py-4">
          <button
            type="button"
            onClick={actions.cancel}
            className="rounded-md border border-border px-3 py-2 text-sm hover:bg-background"
          >
            취소
          </button>
          <button
            type="button"
            onClick={actions.resetToDefault}
            className="rounded-md border border-border px-3 py-2 text-sm hover:bg-background"
          >
            기본값으로 초기화
          </button>
          <button
            type="button"
            onClick={actions.save}
            className="ml-auto rounded-md bg-primary px-3 py-2 text-sm text-white hover:bg-primary/90"
          >
            저장
          </button>
        </footer>
      </div>
    </>
  )
}
