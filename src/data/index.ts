// Điểm vào duy nhất của lớp dữ liệu. Màn hình dùng: import { kho, ai } from '../data'
// Khi B xong bảng: viết khoSupabase.ts (làm đúng giao diện Kho), rồi đổi dòng `kho` thành
//   export const kho: Kho = isSupabaseConfigured ? taoKhoSupabase(supabase!) : taoKhoTam(...)
// Khi B xong hàm scan-food: viết aiSupabase.ts (làm đúng giao diện AI), rồi đổi dòng `ai`.

import type { AI } from './ai'
import { taoAIGia } from './aiGia'
import type { Kho } from './kho'
import { taoKhoTam } from './khoTam'

export type { AI } from './ai'
export type { Kho } from './kho'
export { homNay } from './ngay'

export const kho: Kho = taoKhoTam({ noiLuu: localStorage })
export const ai: AI = taoAIGia()
