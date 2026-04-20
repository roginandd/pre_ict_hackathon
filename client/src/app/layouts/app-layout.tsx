import { NavLink, Outlet } from 'react-router-dom'
import { APP_NAME, PRIMARY_NAVIGATION } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function AppLayout() {
  return (
    <div className="app-shell">
      <header className="app-shell__topbar">
        <div className="app-shell__brand-block">
          <span className="app-shell__eyebrow">Vite + React</span>
          <div className="app-shell__brand">{APP_NAME}</div>
        </div>

        <nav className="app-shell__nav" aria-label="Primary navigation">
          {PRIMARY_NAVIGATION.map((item) => (
            <NavLink
              key={item.href}
              className={({ isActive }) =>
                cn('app-shell__nav-link', isActive && 'app-shell__nav-link--active')
              }
              to={item.href}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="app-shell__content">
        <Outlet />
      </main>
    </div>
  )
}
