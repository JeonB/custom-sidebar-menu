import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom'
import { MenuPreferencesProvider } from '../features/sidebar/context/MenuPreferencesProvider'

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  routerProps?: MemoryRouterProps
}

export function renderWithProviders(
  ui: ReactElement,
  { routerProps, ...options }: RenderWithProvidersOptions = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MenuPreferencesProvider>
        <MemoryRouter {...routerProps}>{children}</MemoryRouter>
      </MenuPreferencesProvider>
    )
  }

  return render(ui, { wrapper: Wrapper, ...options })
}
