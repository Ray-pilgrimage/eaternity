import { vi } from '../i18n/vi'
import { DiaryIcon, HomeIcon, SparkIcon, UserIcon } from './Icons'

// Danh sách mục điều hướng dùng chung cho menu bên trái (máy tính) và thanh dưới (điện thoại).
// activeBg: màu nền khi đang chọn, cùng tông với icon.
export const navItems = [
  { to: '/', label: vi.nav.tongQuan, Icon: HomeIcon, activeBg: 'bg-[#E3F2D9]' },
  { to: '/nhat-ky', label: vi.nav.nhatKy, Icon: DiaryIcon, activeBg: 'bg-[#FFF0DC]' },
  { to: '/goi-y-mon', label: vi.nav.goiYMon, Icon: SparkIcon, activeBg: 'bg-[#F1E8FC]' },
  { to: '/ho-so', label: vi.nav.hoSo, Icon: UserIcon, activeBg: 'bg-[#E3EFFA]' },
]
