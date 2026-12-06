import { NavLink } from 'react-router'
import { navItems } from './navItems'

// Thanh điều hướng dưới, chỉ hiện trên màn hình hẹp (điện thoại, máy tính bảng dọc).
export function BottomNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {navItems.map(({ to, label, Icon, activeBg }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${
                  isActive ? 'font-bold text-ink' : 'font-medium text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-10 items-center justify-center rounded-full ${isActive ? activeBg : ''}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
