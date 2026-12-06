import { Outlet } from 'react-router'
import { vi } from '../i18n/vi'
import { BottomNav } from './BottomNav'
import { LeafIcon } from './Icons'

// Khung chung: thanh trên, nội dung từng màn hình, thanh điều hướng dưới.
// Thiết kế cho điện thoại trước; trên máy tính nội dung nằm giữa, rộng tối đa 28rem.
export function Layout() {
  return (
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-md items-center gap-2 px-4">
          <LeafIcon className="size-6 text-brand" />
          <span className="text-lg font-bold text-brand">{vi.appName}</span>
        </div>
      </header>
      <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-5">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
