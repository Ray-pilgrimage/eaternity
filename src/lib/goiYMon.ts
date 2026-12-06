// Lựa chọn của người dùng trên màn hình Gợi ý món. Phần chọn món (lọc, chấm điểm)
// nằm trong mealPicker.ts của B; file này chỉ giữ bữa, ngân sách, cách ăn.

import type { Bua } from '../types'

export type { Bua }
export type CachAn = 'tat_ca' | 'an_ngoai' | 'tu_nau'

export type LuaChonGoiY = { bua: Bua; nganSach: number; cachAn: CachAn }

// Đoán bữa theo giờ mở app: 5–10h sáng, 10–14h trưa, 17–21h tối, còn lại là bữa phụ.
export function buaTheoGio(gio: number): Bua {
  if (gio >= 5 && gio < 10) return 'sang'
  if (gio >= 10 && gio < 14) return 'trua'
  if (gio >= 17 && gio < 21) return 'toi'
  return 'phu'
}

// Ngân sách gợi ý sẵn cho từng bữa (đ). Người dùng vẫn nhập được số khác.
export const nganSachMacDinh: Record<Bua, number> = { sang: 25_000, trua: 40_000, toi: 40_000, phu: 20_000 }
export const nganSachNhanh = [20_000, 30_000, 40_000, 50_000, 70_000]
export const gioiHanNganSachBua = { min: 5_000, max: 500_000 } as const
