import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MENU_CATALOG } from '../../lib/menu/catalog'
import { MENU_PREFERENCES_STORAGE_KEY } from '../../lib/menu/storage'
import { Sidebar } from '../../features/sidebar/components/Sidebar'
import { AppLayout, MenuPlaceholderPage } from '../../layouts/AppLayout'
import { renderWithProviders } from '../test-utils'

function renderAppLayout(initialPath = '/dashboard') {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<AppLayout />}>
        {Object.values(MENU_CATALOG.items).map((item) => (
          <Route
            key={item.id}
            path={item.path.replace(/^\//, '')}
            element={<MenuPlaceholderPage />}
          />
        ))}
      </Route>
    </Routes>,
    { routerProps: { initialEntries: [initialPath] } },
  )
}

function getNavigation() {
  return screen.getByRole('navigation', { name: '주 메뉴' })
}

function getFooterEditButton() {
  const buttons = screen.getAllByRole('button', { name: '메뉴 편집' })
  return buttons[buttons.length - 1]!
}

describe('Sidebar integration', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
    cleanup()
  })

  it('renders 6 group headers and 30 navigation links by default', () => {
    renderAppLayout()

    const navigation = getNavigation()
    expect(within(navigation).getByRole('button', { name: /대시보드/ })).toBeInTheDocument()
    expect(within(navigation).getByRole('button', { name: /설정/ })).toBeInTheDocument()

    const links = within(navigation).getAllByRole('link')
    expect(links).toHaveLength(30)
    expect(within(navigation).getByRole('link', { name: '종합 현황' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
  })

  it('navigates to a menu placeholder page', async () => {
    const user = userEvent.setup()
    renderAppLayout()

    const navigation = getNavigation()
    await user.click(
      within(navigation).getAllByRole('link', { name: 'AI 종목 추천' })[0]!,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'AI 종목 추천' })).toBeInTheDocument()
    expect(screen.getByText('준비 중')).toBeInTheDocument()
  })

  it('highlights only the exact matching submenu on nested dashboard paths', async () => {
    renderAppLayout('/dashboard/ai-brief')

    const navigation = getNavigation()
    const overview = within(navigation).getByRole('link', { name: '종합 현황' })
    const aiBrief = within(navigation).getByRole('link', { name: 'AI 브리핑' })

    expect(overview).not.toHaveAttribute('aria-current', 'page')
    expect(aiBrief).toHaveAttribute('aria-current', 'page')
  })

  it('hides a menu item after saving customize changes', async () => {
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(getFooterEditButton())
    expect(screen.getByRole('dialog', { name: /메뉴 편집/ })).toBeInTheDocument()

    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })
    await user.click(
      within(drawer).getByRole('button', { name: '실시간 시세 숨김' }),
    )
    await user.click(within(drawer).getByRole('button', { name: '저장' }))

    const navigation = getNavigation()
    expect(
      within(navigation).queryByRole('link', { name: '실시간 시세' }),
    ).not.toBeInTheDocument()

    const raw = localStorage.getItem(MENU_PREFERENCES_STORAGE_KEY)
    expect(raw).toContain('dashboard-realtime')
  })

  it('discards draft changes on cancel', async () => {
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(getFooterEditButton())
    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })
    await user.click(
      within(drawer).getByRole('button', { name: '실시간 시세 숨김' }),
    )
    await user.click(within(drawer).getByRole('button', { name: '취소' }))

    const navigation = getNavigation()
    expect(
      within(navigation).getByRole('link', { name: '실시간 시세' }),
    ).toBeInTheDocument()
    expect(localStorage.getItem(MENU_PREFERENCES_STORAGE_KEY)).toBeNull()
  })

  it('restores default menu configuration', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      MENU_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        groupOrder: ['settings', 'dashboard', 'market', 'ai', 'trading', 'portfolio'],
        itemOrderByGroup: Object.fromEntries(
          MENU_CATALOG.groups.map((group) => [group.id, [...group.itemIds]]),
        ),
        hiddenItemIds: ['dashboard-realtime', 'market-domestic'],
        updatedAt: '2026-06-13T00:00:00.000Z',
      }),
    )

    renderAppLayout()

    const navigation = getNavigation()
    expect(
      within(navigation).queryByRole('link', { name: '실시간 시세' }),
    ).not.toBeInTheDocument()

    await user.click(getFooterEditButton())
    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })
    await user.click(within(drawer).getByRole('button', { name: '기본값으로 초기화' }))
    await user.click(within(drawer).getByRole('button', { name: '저장' }))

    expect(
      within(navigation).getByRole('link', { name: '실시간 시세' }),
    ).toBeInTheDocument()
    expect(within(navigation).getAllByRole('link')).toHaveLength(30)
  })

  it('filters menus in customize drawer search', async () => {
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(getFooterEditButton())
    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })

    const searchInput = within(drawer).getByRole('searchbox', { name: '메뉴 검색' })
    await user.type(searchInput, '주문하기')

    expect(within(drawer).getByText('1개 결과')).toBeInTheDocument()
    expect(within(drawer).getByText('주문하기')).toBeInTheDocument()
    expect(within(drawer).queryByText('종합 현황')).not.toBeInTheDocument()
  })

  it('applies trader preset after confirmation', async () => {
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(getFooterEditButton())
    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })

    await user.click(within(drawer).getByRole('button', { name: '트레이더용' }))
    await user.click(screen.getByRole('button', { name: '적용' }))

    expect(
      within(drawer).queryByRole('button', { name: '모의 투자 숨김' }),
    ).not.toBeInTheDocument()
  })

  it('imports preferences from json file', async () => {
    const user = userEvent.setup()
    const imported = {
      version: 1,
      groupOrder: MENU_CATALOG.groups.map((group) => group.id),
      itemOrderByGroup: Object.fromEntries(
        MENU_CATALOG.groups.map((group) => [group.id, [...group.itemIds]]),
      ),
      hiddenItemIds: ['dashboard-realtime'],
      updatedAt: '2026-06-20T00:00:00.000Z',
    }

    renderAppLayout()

    await user.click(getFooterEditButton())
    const drawer = screen.getByRole('dialog', { name: /메뉴 편집/ })

    const fileInput = drawer.querySelector('input[type="file"]')
    expect(fileInput).not.toBeNull()

    const file = new File([JSON.stringify(imported)], 'menu-preferences.json', {
      type: 'application/json',
    })
    await user.upload(fileInput as HTMLInputElement, file)

    await user.click(screen.getByRole('button', { name: '가져오기' }))

    const navigation = getNavigation()
    expect(
      within(navigation).queryByRole('link', { name: '실시간 시세' }),
    ).not.toBeInTheDocument()
    expect(localStorage.getItem(MENU_PREFERENCES_STORAGE_KEY)).toContain(
      'dashboard-realtime',
    )
  })

  it('keeps hidden menu routes accessible via direct navigation', async () => {
    localStorage.setItem(
      MENU_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        groupOrder: MENU_CATALOG.groups.map((group) => group.id),
        itemOrderByGroup: Object.fromEntries(
          MENU_CATALOG.groups.map((group) => [group.id, [...group.itemIds]]),
        ),
        hiddenItemIds: ['dashboard-realtime'],
        updatedAt: '2026-06-13T00:00:00.000Z',
      }),
    )

    renderAppLayout('/dashboard/realtime')

    expect(screen.getByRole('heading', { level: 2, name: '실시간 시세' })).toBeInTheDocument()

    const navigation = getNavigation()
    expect(
      within(navigation).queryByRole('link', { name: '실시간 시세' }),
    ).not.toBeInTheDocument()
  })
})

describe('Sidebar collapsed integration', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows customize entry when sidebar is used standalone', () => {
    renderWithProviders(
      <Sidebar mobileOpen={false} onMobileClose={() => undefined} />,
    )

    expect(getFooterEditButton()).toBeInTheDocument()
  })
})
