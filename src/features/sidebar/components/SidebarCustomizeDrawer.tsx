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
import { useEffect, useRef, useState } from 'react'
import { MENU_CATALOG } from '../../../lib/menu/catalog'
import type { MenuGroupId, MenuItem, MenuItemId } from '../../../lib/menu/types'
import { cn } from '../../../lib/cn'
import { useMenuPreferences } from '../hooks/useMenuPreferences'
import { MenuIcon } from './MenuIcon'

type DrawerTab = 'visible' | 'hidden'

interface SortableCustomizeRowProps {
  item: MenuItem
  groupLabel: string
  hidden: boolean
  onToggleVisibility: (itemId: MenuItemId) => void
}

function SortableCustomizeRow({
  item,
  groupLabel,
  hidden,
  onToggleVisibility,
}: SortableCustomizeRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: hidden })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-2 rounded-md border border-border bg-background px-2 py-2',
        isDragging && 'opacity-70',
      )}
    >
      <button
        type="button"
        className={cn(
          'text-muted hover:text-foreground',
          hidden && 'cursor-not-allowed opacity-40',
        )}
        aria-label={`${item.label} 순서 변경`}
        disabled={hidden}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} aria-hidden />
      </button>
      <MenuIcon name={item.icon} className="text-muted" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{item.label}</p>
        <p className="truncate text-xs text-muted">{groupLabel}</p>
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
  onReorderItems,
  onToggleVisibility,
}: SortableGroupSectionProps) {
  const filteredIds = itemIds.filter((itemId) => {
    const isHidden = hiddenItemIds.has(itemId)
    return tab === 'hidden' ? isHidden : !isHidden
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

  return (
    <section className="space-y-2">
      <h3 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </h3>
      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={filteredIds}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {filteredIds.map((itemId) => {
              const item = MENU_CATALOG.items[itemId]
              return (
                <SortableCustomizeRow
                  key={item.id}
                  item={item}
                  groupLabel={label}
                  hidden={tab === 'hidden'}
                  onToggleVisibility={onToggleVisibility}
                />
              )
            })}
          </div>
        </SortableContext>
      </DndContext>
    </section>
  )
}

function SortableGroupOrderRow({
  groupId,
  label,
  icon,
}: {
  groupId: MenuGroupId
  label: string
  icon: string
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: groupId })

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
        className="text-muted hover:text-foreground"
        aria-label={`${label} 그룹 순서 변경`}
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
  const { draft, isCustomizeOpen, toastMessage, actions } = useMenuPreferences()
  const [tab, setTab] = useState<DrawerTab>('visible')
  const drawerRef = useRef<HTMLDivElement>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    if (!isCustomizeOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        actions.cancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [actions, isCustomizeOpen])

  useEffect(() => {
    if (isCustomizeOpen) {
      drawerRef.current?.focus()
    }
  }, [isCustomizeOpen])

  if (!isCustomizeOpen) {
    return null
  }

  const hiddenItemIds = new Set<MenuItemId>(draft.hiddenItemIds)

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

        <div className="border-b border-border px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('visible')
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
          {tab === 'visible' && (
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
                        />
                      )
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            </section>
          )}

          {draft.groupOrder.map((groupId: MenuGroupId) => {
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
                onReorderItems={actions.reorderItems}
                onToggleVisibility={actions.toggleItemVisibility}
              />
            )
          })}
        </div>

        {toastMessage && (
          <div
            role="status"
            className="border-t border-border bg-fall/10 px-4 py-3 text-sm text-fall"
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
