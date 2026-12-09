import { NavLink } from 'react-router'
import { navItems } from './navItems'
import { useSoCanhBao } from './useSoCanhBao'

// Thanh điều hướng dưới, chỉ hiện trên màn hình hẹp (điện thoại, máy tính bảng dọc).
export function BottomNav() {
  const canhBao = useSoCanhBao()
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {navItems.filter((n) => !('chiMayTinh' in n)).map(({ to, label, Icon, activeBg }) => (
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
                    <span className="relative">
                  <Icon className="size-5" />
                  {to === '/kho' && canhBao > 0 && (
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                      {canhBao}
                      <span className="sr-only"> đồ sắp hết hạn</span>
                    </span>
                  )}
                </span>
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
