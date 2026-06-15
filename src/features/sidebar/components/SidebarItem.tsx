import { NavLink } from 'react-router-dom'
import type { MenuItem } from '../../../lib/menu/types'
import { cn } from '../../../lib/cn'
import { MenuIcon } from './MenuIcon'

interface SidebarItemProps {
  item: MenuItem
  collapsed: boolean
}

export function SidebarItem({ item, collapsed }: SidebarItemProps) {
  return (
    <NavLink
      to={item.path}
      end
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors',
          collapsed ? 'justify-center' : 'justify-start',
          isActive
            ? 'bg-primary/15 text-primary'
            : 'text-muted hover:bg-surface hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <MenuIcon
            name={item.icon}
            className={isActive ? 'text-primary' : 'text-muted'}
          />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  )
}
