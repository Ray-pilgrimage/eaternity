import { vi } from '../i18n/vi'
import { DiaryIcon, HomeIcon, SparkIcon, UserIcon } from './Icons'

// Danh sách mục điều hướng dùng chung cho menu bên trái (máy tính) và thanh dưới (điện thoại).
export const navItems = [
  { to: '/', label: vi.nav.tongQuan, Icon: HomeIcon },
  { to: '/nhat-ky', label: vi.nav.nhatKy, Icon: DiaryIcon },
  { to: '/goi-y-mon', label: vi.nav.goiYMon, Icon: SparkIcon },
  { to: '/ho-so', label: vi.nav.hoSo, Icon: UserIcon },
]
