// Kiểm kết quả JSON của hàm scan-kho (hóa đơn, ảnh đồ mới mua, kiểm kê tủ lạnh) trước khi người dùng xem lại.
// AI chỉ chọn tên nguyên liệu có sẵn và số lượng; hạn dùng và dinh dưỡng app tự tính từ bảng foods.

export type DongKhoAI = {
  /** Dòng trên hóa đơn hoặc mô tả thứ nhìn thấy, để người dùng đối chiếu. */
  chuGoc: string
  /** id dòng nguyên liệu trong foods; null: không khớp hoặc không đọc được, người dùng chọn tay. */
  monId: string | null
  /** Số đơn vị theo khau_phan của nguyên liệu (giống LoKho.soLuong); null khi chưa có mã hoặc AI không đưa số. */
  soLuong: number | null
  /** Độ tự tin 0–1. */
  doTuTin: number
}

const lamTron1 = (x: number) => Math.round(x * 10) / 10

/**
 * Trả các dòng theo thứ tự AI đọc; null nếu JSON sai định dạng.
 * `nguyenLieuTheoTen`: ten_mon (đúng chữ) → id dòng nguyên liệu trong foods.
 * - Tên có trong bảng → monId. Tên không có → monId null, bỏ số lượng (đơn vị không xác định).
 * - Số lượng phải là số dương, làm tròn 1 chữ số thập phân. Độ tự tin kẹp về 0–1.
 * - Bỏ dòng không có cả chữ gốc lẫn tên khớp. Không cộng dòng trùng: mỗi dòng là một lô.
 */
export function kiemTraKetQuaKho(raw: unknown, nguyenLieuTheoTen: ReadonlyMap<string, string>): DongKhoAI[] | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (!Array.isArray(r.dong)) return null
  if (r.doc_duoc === false) return []
  const ds: DongKhoAI[] = []
  for (const d of r.dong) {
    if (!d || typeof d !== 'object') continue
    const x = d as Record<string, unknown>
    const ten = typeof x.ten === 'string' ? x.ten.trim() : ''
    const monId = nguyenLieuTheoTen.get(ten) ?? null
    const chuGoc = (typeof x.chu_goc === 'string' ? x.chu_goc.trim() : '') || (monId ? ten : '')
    if (!chuGoc) continue
    const sl = monId && typeof x.so_luong === 'number' && Number.isFinite(x.so_luong) ? lamTron1(x.so_luong) : 0
    const doTuTin = Math.min(1, Math.max(0, typeof x.do_tu_tin === 'number' ? x.do_tu_tin : 0))
    ds.push({ chuGoc, monId, soLuong: sl > 0 ? sl : null, doTuTin })
  }
  return ds
}
