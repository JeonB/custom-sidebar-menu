import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MENU_CATALOG } from './lib/menu/catalog'
import { MenuPreferencesProvider } from './features/sidebar/context/MenuPreferencesProvider'
import { AppLayout, MenuPlaceholderPage } from './layouts/AppLayout'

export default function App() {
  const menuRoutes = Object.values(MENU_CATALOG.items)

  return (
    <MenuPreferencesProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            {menuRoutes.map((item) => (
              <Route
                key={item.id}
                path={item.path.replace(/^\//, '')}
                element={<MenuPlaceholderPage />}
              />
            ))}
          </Route>
        </Routes>
      </BrowserRouter>
    </MenuPreferencesProvider>
  )
}
