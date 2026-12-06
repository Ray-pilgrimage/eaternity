import { NavLink } from 'react-router'
import { vi } from '../i18n/vi'
import { DiaryIcon, HomeIcon, SparkIcon, UserIcon } from './Icons'

const tabs = [
  { to: '/', label: vi.nav.tongQuan, Icon: HomeIcon },
  { to: '/nhat-ky', label: vi.nav.nhatKy, Icon: DiaryIcon },
  { to: '/goi-y-mon', label: vi.nav.goiYMon, Icon: SparkIcon },
  { to: '/ho-so', label: vi.nav.hoSo, Icon: UserIcon },
]

export function BottomNav() {
  return (
    <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white">
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map(({ to, label, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${
                  isActive ? 'font-bold text-brand' : 'font-medium text-muted'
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
  )
}
