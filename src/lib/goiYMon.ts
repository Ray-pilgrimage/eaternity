// Lựa chọn của người dùng trên màn hình Gợi ý món. Phần chọn món (lọc, chấm điểm)
// nằm trong mealPicker.ts; file này chỉ giữ bữa và cách ăn. Bản v2 không có ngân sách.

import type { Bua } from '../types'

export type { Bua }
export type CachAn = 'tat_ca' | 'an_ngoai' | 'tu_nau'

export type LuaChonGoiY = { bua: Bua; cachAn: CachAn }

// Đoán bữa theo giờ mở app: 5–10h sáng, 10–14h trưa, 17–21h tối, còn lại là bữa phụ.
export function buaTheoGio(gio: number): Bua {
  if (gio >= 5 && gio < 10) return 'sang'
  if (gio >= 10 && gio < 14) return 'trua'
  if (gio >= 17 && gio < 21) return 'toi'
  return 'phu'
}
