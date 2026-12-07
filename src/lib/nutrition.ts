// Công thức mục tiêu dinh dưỡng mỗi ngày, theo bảng ở docs/tech-stack.md mục 4.
// File này chỉ chứa phép tính: không gọi database, không đụng giao diện.
//
// BẢN TẠM DO A VIẾT ĐỂ GIAO DIỆN CÓ SỐ, CHỜ C DUYỆT (việc 2 của C).
// C cần: (1) ghi nguồn cho từng hệ số vào đây, (2) chốt 3 chỗ đánh dấu "CHỜ C".
//
// Nguồn (C điền):
// - BMR Mifflin-St Jeor: …
// - Hệ số vận động: …
// - Protein g/kg: …
// - Nước ml/kg: …

import type { DinhDuong, HoSo, MucTieu, MucTieuNgay, MucVanDong } from '../types'

export const heSoVanDong: Record<MucVanDong, number> = {
  it: 1.2,
  nhe: 1.375,
  vua: 1.55,
  nhieu: 1.725,
  rat_nhieu: 1.9,
}

/** Cộng/trừ vào TDEE theo mục tiêu. CHỜ C: tech-stack ghi giảm cân "−300 đến 500", tạm lấy giữa là −400. */
export const dieuChinhKcal: Record<MucTieu, number> = {
  giam_can: -400,
  giu_can: 0,
  tang_can: 300,
  tang_co: 300,
}

/** CHỜ C: tech-stack ghi "30–35 ml/kg, cần nguồn"; tạm lấy 33. */
export const NUOC_ML_MOI_KG = 33

export const PROTEIN_G_MOI_KG = { macDinh: 1.2, tangCo: 1.6 } as const
export const TI_LE_FAT = 0.25

/** BMR (kcal/ngày), Mifflin-St Jeor. */
export function tinhBMR(h: Pick<HoSo, 'gioiTinh' | 'canNangKg' | 'chieuCaoCm' | 'tuoi'>): number {
  const goc = 10 * h.canNangKg + 6.25 * h.chieuCaoCm - 5 * h.tuoi
  return goc + (h.gioiTinh === 'nam' ? 5 : -161)
}

/** TDEE = BMR × hệ số vận động. */
export function tinhTDEE(h: HoSo): number {
  return tinhBMR(h) * heSoVanDong[h.mucVanDong]
}

export type KetQuaMucTieu = {
  bmr: number
  tdee: number
  mucTieu: MucTieuNgay
  /**
   * true khi TDEE + điều chỉnh thấp hơn BMR, nên kcal mục tiêu được giữ ở mức BMR.
   * CHỜ C: tech-stack chỉ ghi "cảnh báo"; bản này vừa cảnh báo vừa không cho xuống dưới BMR.
   * Lưu ý: người ít vận động có BMR dưới 2.000 kcal mà chọn giảm cân sẽ luôn gặp trường hợp này
   * (vì TDEE − BMR = 0,2 × BMR < 400).
   */
  daGiuMucBMR: boolean
}

export function tinhMucTieu(h: HoSo): KetQuaMucTieu {
  const bmr = tinhBMR(h)
  const tdee = bmr * heSoVanDong[h.mucVanDong]
  const kcalTho = tdee + dieuChinhKcal[h.mucTieu]
  const daGiuMucBMR = kcalTho < bmr
  const kcal = Math.round(Math.max(kcalTho, bmr))

  const proteinG = Math.round(h.canNangKg * (h.mucTieu === 'tang_co' ? PROTEIN_G_MOI_KG.tangCo : PROTEIN_G_MOI_KG.macDinh))
  const fatG = Math.round((kcal * TI_LE_FAT) / 9)
  const carbG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4))
  const nuocMl = Math.round((h.canNangKg * NUOC_ML_MOI_KG) / 50) * 50 // làm tròn 50 ml cho dễ đọc

  return { bmr, tdee, mucTieu: { kcal, proteinG, carbG, fatG, nuocMl }, daGiuMucBMR }
}

/** Còn lại so với mục tiêu; số âm nghĩa là đã vượt. */
export function conLai(mucTieu: DinhDuong, daAn: DinhDuong): DinhDuong {
  return {
    kcal: mucTieu.kcal - daAn.kcal,
    proteinG: mucTieu.proteinG - daAn.proteinG,
    carbG: mucTieu.carbG - daAn.carbG,
    fatG: mucTieu.fatG - daAn.fatG,
  }
}
