// Logic Kho: lô còn hạn, trừ Kho theo lô hết hạn sớm nhất trước, món đủ đồ hay thiếu gì.
// Các hàm chỉ nhận dữ liệu và trả kết quả, không gọi Supabase (B đọc ghi bảng kho_lo).

import type { CongThuc, LoKho, MonAn, Ngay, NguyenLieuCongThuc } from '../types'
import { congNgay } from './nhatKy'

const sangDate = (n: Ngay) => {
  const [y, m, d] = n.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

/** Số ngày từ `tu` đến `den` ('2026-12-08' → '2026-12-10' là 2). Âm nếu `den` ở trước. */
export function soNgayGiua(tu: Ngay, den: Ngay): number {
  return Math.round((sangDate(den) - sangDate(tu)) / 86_400_000)
}

/** Hạn dùng mặc định khi thêm lô: ngày nhập + so_ngay_bao_quan (không có thì 3 ngày). */
export function hanDungMacDinh(ngayNhap: Ngay, soNgayBaoQuan: number | null | undefined): Ngay {
  return congNgay(ngayNhap, soNgayBaoQuan && soNgayBaoQuan > 0 ? soNgayBaoQuan : 3)
}

/** Còn dùng được trong ngày `ngay` (hết hạn hôm nay vẫn tính là còn). */
export const conHan = (lo: LoKho, ngay: Ngay) => lo.hanDung >= ngay

/** Đồ luôn có (nhom = co_san): không vào Kho, không vào Đi chợ. */
export function tapCoSan(ds: readonly MonAn[]): Set<string> {
  return new Set(ds.filter((m) => m.nhom === 'co_san').map((m) => m.id))
}

/** Tổng lượng còn hạn của một nguyên liệu. */
export function luongDangCo(lo: readonly LoKho[], monId: string, ngay: Ngay): number {
  return lo.filter((l) => l.monId === monId && conHan(l, ngay)).reduce((a, l) => a + l.soLuong, 0)
}

/** Số ngày còn lại của lô hết hạn sớm nhất; null nếu không còn lô nào. */
export function hanSomNhat(lo: readonly LoKho[], monId: string, ngay: Ngay): number | null {
  const ds = lo.filter((l) => l.monId === monId && conHan(l, ngay)).map((l) => soNgayGiua(ngay, l.hanDung))
  return ds.length ? Math.min(...ds) : null
}

/** Độ gấp 0–1 theo số ngày còn lại: hôm nay 1, mai 0,9, 2 ngày 0,6, 3 ngày 0,4, 4–5 ngày 0,15. */
export function doGap(soNgayConLai: number | null): number {
  if (soNgayConLai === null) return 0
  if (soNgayConLai <= 0) return 1
  return ({ 1: 0.9, 2: 0.6, 3: 0.4, 4: 0.15, 5: 0.15 } as Record<number, number>)[soNgayConLai] ?? 0
}

export type NhomHan = 'qua_han' | 'dung_ngay' | 'trong_3_ngay' | 'con_dai'

/** Nhóm hiện trên màn Kho: quá hạn, dùng ngay (hôm nay, ngày mai), trong 3 ngày, còn dài. */
export function nhomHan(lo: LoKho, ngay: Ngay): NhomHan {
  const con = soNgayGiua(ngay, lo.hanDung)
  if (con < 0) return 'qua_han'
  if (con <= 1) return 'dung_ngay'
  if (con <= 3) return 'trong_3_ngay'
  return 'con_dai'
}

/** Xếp lô theo hạn dùng, gần hết hạn lên trước. */
export function xepTheoHan(lo: readonly LoKho[]): LoKho[] {
  return [...lo].sort((a, b) => a.hanDung.localeCompare(b.hanDung) || a.monId.localeCompare(b.monId))
}

/** Số lô quá hạn hoặc hết hạn hôm nay, ngày mai: số đỏ trên mục Kho và màu thẻ đầu Tổng quan. */
export function soLoCanhBao(lo: readonly LoKho[], ngay: Ngay): number {
  return lo.filter((l) => l.soLuong > 0 && soNgayGiua(ngay, l.hanDung) <= 1).length
}

/**
 * Trừ Kho: lô hết hạn sớm nhất dùng trước. Lô quá hạn không dùng.
 * Trả Kho mới (bỏ lô về 0) và lượng đã trừ thật của từng nguyên liệu.
 */
export function truKho(
  lo: readonly LoKho[],
  can: readonly NguyenLieuCongThuc[],
  ngay: Ngay,
): { lo: LoKho[]; daDung: NguyenLieuCongThuc[] } {
  const moi = lo.map((l) => ({ ...l }))
  const daDung: NguyenLieuCongThuc[] = []
  for (const { monId, luong } of can) {
    if (!luong) continue
    let conCan = luong
    for (const l of moi.filter((x) => x.monId === monId && conHan(x, ngay)).sort((a, b) => a.hanDung.localeCompare(b.hanDung))) {
      const lay = Math.min(l.soLuong, conCan)
      l.soLuong -= lay
      conCan -= lay
      if (conCan <= 0) break
    }
    if (luong - conCan > 0) daDung.push({ monId, luong: luong - conCan })
  }
  return { lo: moi.filter((l) => l.soLuong > 0), daDung }
}

export type TrangThaiCongThuc = {
  /** Nguyên liệu còn thiếu và thiếu bao nhiêu (luong 0: đồ chỉ cần có mà không có). */
  thieu: NguyenLieuCongThuc[]
  /** Nguyên liệu lấy từ Kho, kèm số ngày còn lại của lô sớm nhất. */
  dung: (NguyenLieuCongThuc & { conNgay: number | null })[]
  /** 0–1: món dùng đồ sắp hết hạn tới đâu. Dùng trong điểm Meal Picker. */
  cuuDo: number
}

/** Món tự nấu đủ đồ hay thiếu gì, và dùng đồ sắp hết hạn tới đâu. */
export function trangThaiCongThuc(ct: CongThuc, lo: readonly LoKho[], coSan: ReadonlySet<string>, ngay: Ngay): TrangThaiCongThuc {
  const thieu: NguyenLieuCongThuc[] = []
  const dung: TrangThaiCongThuc['dung'] = []
  let gap = 0
  for (const { monId, luong } of ct.nguyenLieu) {
    if (coSan.has(monId)) continue
    const co = luongDangCo(lo, monId, ngay)
    if (!luong) {
      if (co <= 0) thieu.push({ monId, luong: 0 })
      continue
    }
    if (co < luong) thieu.push({ monId, luong: luong - co })
    if (co > 0) {
      const conNgay = hanSomNhat(lo, monId, ngay)
      gap += doGap(conNgay)
      dung.push({ monId, luong: Math.min(co, luong), conNgay })
    }
  }
  return { thieu, dung, cuuDo: Math.min(1, gap / 1.2) }
}
