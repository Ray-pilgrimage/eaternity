// Tính dinh dưỡng món tự nấu từ nguyên liệu: lượng × số của 1 đơn vị nguyên liệu (khau_phan trong bảng món).
// Chỉ phép tính, không gọi Supabase hay AI.

import type { DinhDuong, MonAn, NguyenLieuCongThuc } from '../types'

export type KetQuaDinhDuongCongThuc = {
  dd: DinhDuong
  /** Nguyên liệu lượng = 0 (chỉ cần có, ví dụ gia vị): không cộng vào số. */
  khongTinh: string[]
  /** Mã nguyên liệu không có trong bảng món: số bị thiếu phần này. */
  khongCoTrongBang: string[]
}

const lamTron1 = (x: number) => Math.round(x * 10) / 10

/**
 * Cộng dinh dưỡng các nguyên liệu: mỗi dòng = luong × (kcal, protein, carb, fat của 1 đơn vị).
 * Ví dụ 2 quả trứng (1 quả = 78 kcal) + 1 phần cơm (200 kcal) = 356 kcal.
 * kcal làm tròn số nguyên; protein, carb, fat 1 chữ số thập phân.
 */
export function dinhDuongTuNguyenLieu(
  nguyenLieu: readonly NguyenLieuCongThuc[],
  bangMon: ReadonlyMap<string, MonAn> | readonly MonAn[],
): KetQuaDinhDuongCongThuc {
  const bang = bangMon instanceof Map ? bangMon : new Map((bangMon as readonly MonAn[]).map((m) => [m.id, m]))
  const tong = { kcal: 0, proteinG: 0, carbG: 0, fatG: 0 }
  const khongTinh: string[] = []
  const khongCoTrongBang: string[] = []
  for (const { monId, luong } of nguyenLieu) {
    const m = bang.get(monId)
    if (!m) {
      khongCoTrongBang.push(monId)
      continue
    }
    if (luong <= 0) {
      khongTinh.push(monId)
      continue
    }
    tong.kcal += luong * m.kcal
    tong.proteinG += luong * m.proteinG
    tong.carbG += luong * m.carbG
    tong.fatG += luong * m.fatG
  }
  return {
    dd: {
      kcal: Math.round(tong.kcal),
      proteinG: lamTron1(tong.proteinG),
      carbG: lamTron1(tong.carbG),
      fatG: lamTron1(tong.fatG),
    },
    khongTinh,
    khongCoTrongBang,
  }
}
