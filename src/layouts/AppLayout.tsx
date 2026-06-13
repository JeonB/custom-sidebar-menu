import { Menu, TrendingDown, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MENU_CATALOG } from '../lib/menu/catalog'
import { Sidebar } from '../features/sidebar/components/Sidebar'

export function AppLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentItem = Object.values(MENU_CATALOG.items).find(
    (item) => item.path === location.pathname,
  )

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => {
          setMobileOpen(false)
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border bg-background px-4">
          <button
            type="button"
            className="rounded-md p-2 text-muted hover:bg-surface hover:text-foreground md:hidden"
            aria-label="메뉴 열기"
            onClick={() => {
              setMobileOpen(true)
            }}
          >
            <Menu size={20} aria-hidden />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm text-muted">AI Stock</p>
            <h1 className="truncate text-base font-semibold">
              {currentItem?.label ?? '페이지'}
            </h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function MenuPlaceholderPage() {
  const location = useLocation()
  const item = Object.values(MENU_CATALOG.items).find(
    (entry) => entry.path === location.pathname,
  )

  if (!item) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6">
        <h2 className="text-xl font-semibold">페이지를 찾을 수 없습니다</h2>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-lg border border-border bg-surface p-6">
        <p className="text-sm text-muted">{item.groupId}</p>
        <h2 className="mt-1 text-2xl font-semibold">{item.label}</h2>
        {item.description && (
          <p className="mt-2 text-muted">{item.description}</p>
        )}
        <p className="mt-4 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
          준비 중
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-rise">
            <TrendingUp size={18} aria-hidden />
            <span className="text-sm font-medium">KOSPI</span>
          </div>
          <p className="mt-2 text-2xl font-semibold">2,645.12</p>
          <p className="text-sm text-rise">+0.84%</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-fall">
            <TrendingDown size={18} aria-hidden />
            <span className="text-sm font-medium">NASDAQ</span>
          </div>
          <p className="mt-2 text-2xl font-semibold">16,742.39</p>
          <p className="text-sm text-fall">-0.32%</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-sm text-muted">AI 인사이트</p>
          <p className="mt-2 text-sm leading-6">
            시장 변동성이 확대되는 구간입니다. 포트폴리오 리밸런싱을 검토해
            보세요.
          </p>
        </div>
      </section>
    </div>
  )
}
