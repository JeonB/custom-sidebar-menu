import { PanelLeftClose, PanelLeftOpen, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../../lib/cn'
import type { ResolvedSidebarGroup } from '../../../lib/menu/types'
import { useMenuPreferences } from '../hooks/useMenuPreferences'
import { SidebarCustomizeDrawer } from './SidebarCustomizeDrawer'
import { SidebarGroup } from './SidebarGroup'

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const { resolved, openCustomize } = useMenuPreferences()
  const [collapsed, setCollapsed] = useState(false)
  const [collapsedGroupIds, setCollapsedGroupIds] = useState<Set<string>>(
    () => new Set(),
  )

  const isGroupExpanded = (groupId: string) => !collapsedGroupIds.has(groupId)

  const toggleGroup = (groupId: string) => {
    setCollapsedGroupIds((current) => {
      const next = new Set(current)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }

  const sidebarContent = (
    <>
      <div className="flex h-14 items-center border-b border-border px-3">
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">AI Stock</p>
            <p className="truncate text-xs text-muted">투자 플랫폼</p>
          </div>
        )}
        {collapsed && (
          <span
            className="mx-auto text-sm font-semibold text-primary"
            title="AI Stock"
          >
            AI
          </span>
        )}
      </div>

      <nav aria-label="주 메뉴" className="flex-1 overflow-y-auto p-2">
        {resolved.groups.length === 0 ? (
          <div className="space-y-3 px-2 py-6 text-center">
            <p className="text-sm text-muted">표시된 메뉴가 없습니다.</p>
            <button
              type="button"
              onClick={openCustomize}
              className="rounded-md bg-primary px-3 py-2 text-sm text-white hover:bg-primary/90"
            >
              메뉴 편집
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {resolved.groups.map((entry: ResolvedSidebarGroup) => (
              <SidebarGroup
                key={entry.group.id}
                entry={entry}
                collapsed={collapsed}
                expanded={isGroupExpanded(entry.group.id)}
                onToggle={() => {
                  toggleGroup(entry.group.id)
                }}
              />
            ))}
          </div>
        )}
      </nav>

      <div className="space-y-1 border-t border-border p-2">
        <button
          type="button"
          onClick={openCustomize}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-muted hover:bg-surface hover:text-foreground',
            collapsed && 'justify-center',
          )}
          title={collapsed ? '메뉴 편집' : undefined}
        >
          <SlidersHorizontal size={18} strokeWidth={1.75} aria-hidden />
          {!collapsed && <span>메뉴 편집</span>}
        </button>
        <button
          type="button"
          onClick={() => {
            setCollapsed((value) => !value)
          }}
          className={cn(
            'flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-muted hover:bg-surface hover:text-foreground',
            collapsed && 'justify-center',
          )}
          title={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} strokeWidth={1.75} aria-hidden />
          ) : (
            <>
              <PanelLeftClose size={18} strokeWidth={1.75} aria-hidden />
              <span>사이드바 접기</span>
            </>
          )}
        </button>
      </div>
    </>
  )

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="사이드바 닫기"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-background transition-transform md:static md:translate-x-0',
          collapsed ? 'w-16' : 'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        {sidebarContent}
      </aside>

      <SidebarCustomizeDrawer />
    </>
  )
}
