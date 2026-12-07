// Điểm vào duy nhất của lớp dữ liệu. Màn hình dùng: import { kho } from '../data'
// Khi B xong bảng: viết khoSupabase.ts (làm đúng giao diện Kho), rồi đổi dòng dưới thành
//   export const kho: Kho = isSupabaseConfigured ? taoKhoSupabase(supabase!) : taoKhoTam(...)

import type { Kho } from './kho'
import { taoKhoTam } from './khoTam'

export type { Kho } from './kho'
export { homNay } from './ngay'

export const kho: Kho = taoKhoTam({ noiLuu: localStorage })
