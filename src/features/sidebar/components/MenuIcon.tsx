import { createElement } from 'react'
import { resolveMenuIcon } from '../../../lib/menu/iconMap'
import { cn } from '../../../lib/cn'

interface MenuIconProps {
  name: string
  className?: string
}

export function MenuIcon({ name, className }: MenuIconProps) {
  return createElement(resolveMenuIcon(name), {
    size: 18,
    strokeWidth: 1.75,
    'aria-hidden': true,
    className: cn('shrink-0', className),
  })
}
