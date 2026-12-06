import { NavLink } from 'react-router'
import { vi } from '../i18n/vi'
import { LeafIcon } from './Icons'
import { navItems } from './navItems'

// Menu bên trái, chỉ hiện trên màn hình rộng (từ 1024 px).
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r border-line bg-white/70 px-5 py-6 backdrop-blur lg:flex">
      <div className="flex items-center gap-2 px-2">
        <LeafIcon className="size-8" />
        <span className="text-xl font-bold text-brand">{vi.appName}</span>
      </div>
      <nav aria-label="Điều hướng chính">
        <ul className="flex flex-col gap-1">
          {navItems.map(({ to, label, Icon, activeBg }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    isActive ? `${activeBg} font-bold text-ink` : 'font-medium text-muted hover:bg-cream'
                  }`
                }
              >
                <Icon className="size-6" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-auto px-2 text-xs text-muted">{vi.estimateNote}</p>
    </aside>
  )
}
