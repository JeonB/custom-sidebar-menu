import { ChevronDown } from 'lucide-react'
import type { ResolvedSidebarGroup } from '../../../lib/menu/types'
import { cn } from '../../../lib/cn'
import { MenuIcon } from './MenuIcon'
import { SidebarItem } from './SidebarItem'

interface SidebarGroupProps {
  entry: ResolvedSidebarGroup
  collapsed: boolean
  expanded: boolean
  onToggle: () => void
}

export function SidebarGroup({
  entry,
  collapsed,
  expanded,
  onToggle,
}: SidebarGroupProps) {
  const { group, items } = entry

  if (collapsed) {
    return (
      <div className="space-y-1">
        {items.map((item) => (
          <SidebarItem key={item.id} item={item} collapsed />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-foreground hover:bg-surface"
      >
        <MenuIcon name={group.icon} className="text-foreground" />
        <span className="flex-1 truncate">{group.label}</span>
        <ChevronDown
          size={16}
          className={cn(
            'text-muted transition-transform',
            expanded ? 'rotate-0' : '-rotate-90',
          )}
          aria-hidden
        />
      </button>
      {expanded && (
        <div className="space-y-1 pl-2">
          {items.map((item) => (
            <SidebarItem key={item.id} item={item} collapsed={false} />
          ))}
        </div>
      )}
    </div>
  )
}
