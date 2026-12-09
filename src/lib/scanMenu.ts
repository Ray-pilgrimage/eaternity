// Kiểm kết quả JSON của hàm scan-menu trước khi hiện danh sách món của quán.
// Món khớp bảng: chỉ lấy mã món (số dinh dưỡng lấy từ bảng). Món không khớp: giữ số AI ước tính. Giá chỉ để hiện.

import type { DinhDuong } from '../types'
import { docUocTinh } from './scanFood'

export type MonMenuAI = {
  /** Tên như trên menu. */
  ten: string
  /** Giá bằng đồng; null nếu AI không đọc được. */
  gia: number | null
  /** id món trong bảng foods nếu khớp; null nếu là món lạ. */
  monId: string | null
  /** Chỉ có khi món không khớp bảng: số AI ước tính cho 1 phần. */
  uocTinh: DinhDuong | null
}

const giaHopLe = (x: unknown) => (typeof x === 'number' && Number.isInteger(x) && x > 0 ? x : null)

/**
 * Trả các món theo thứ tự trên menu; null nếu JSON sai định dạng.
 * `monTheoTen`: ten_mon (đúng chữ) → id món trong bảng foods.
 * - `ten_trong_danh_sach` có trong bảng → monId, bỏ số AI. AI quên điền mà `ten_mon` có trong bảng → vẫn khớp.
 * - Không khớp → cần uoc_tinh hợp lệ, thiếu thì bỏ món đó.
 * - Trùng tên: giữ lần đầu. Giá không phải số nguyên dương → null.
 */
export function kiemTraKetQuaMenu(raw: unknown, monTheoTen: ReadonlyMap<string, string>): MonMenuAI[] | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (!Array.isArray(r.mon)) return null
  if (r.la_menu === false) return []
  const ds: MonMenuAI[] = []
  const daCo = new Set<string>()
  for (const m of r.mon) {
    if (!m || typeof m !== 'object') continue
    const x = m as Record<string, unknown>
    const ten = typeof x.ten_mon === 'string' ? x.ten_mon.trim() : ''
    if (!ten || daCo.has(ten)) continue
    const tenBang = typeof x.ten_trong_danh_sach === 'string' ? x.ten_trong_danh_sach.trim() : ''
    const monId = monTheoTen.get(tenBang) ?? monTheoTen.get(ten) ?? null
    const uocTinh = monId ? null : docUocTinh(x.uoc_tinh)
    if (!monId && !uocTinh) continue
    daCo.add(ten)
    ds.push({ ten, gia: giaHopLe(x.gia), monId, uocTinh })
  }
  return ds
}
