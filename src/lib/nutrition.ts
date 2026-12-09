// Công thức mục tiêu dinh dưỡng mỗi ngày, theo bảng ở docs/tech-stack.md mục 4.
// File này chỉ chứa phép tính: không gọi database, không đụng giao diện.
//
// Nhóm chốt số ngày 8/12: giảm cân −400 kcal, nước 33 ml/kg, mục tiêu tự động không xuống dưới BMR
// (người dùng tự sửa thấp hơn thì app cảnh báo và hỏi lại).
//
// Nguồn (điền 9/12):
// - BMR Mifflin-St Jeor: Mifflin MD và cộng sự, Am J Clin Nutr 1990;51(2):241–247. Tổng quan hệ thống
//   Frankenfield và cộng sự, J Am Diet Assoc 2005;105(5):775–789: công thức sát thực tế nhất trong các công thức
//   phổ biến ở người lớn khỏe mạnh.
// - Hệ số vận động 1,2 / 1,375 / 1,55 / 1,725 / 1,9: bộ hệ số dùng phổ biến (thường dẫn từ McArdle, Katch & Katch,
//   Exercise Physiology). Đối chiếu: FAO/WHO/UNU 2004, Human energy requirements, mức vận động (PAL) 1,40–2,40.
// - Giảm cân −400 kcal: NHLBI 1998, Clinical Guidelines on Overweight and Obesity in Adults, khuyên thâm hụt
//   500–1.000 kcal/ngày; nhóm chọn mức nhẹ hơn (khoảng 0,35 kg/tuần, tính 1 kg mỡ ≈ 7.700 kcal).
// - Không xuống dưới BMR: quy ước an toàn của nhóm, không lấy từ một nguồn riêng.
// - Protein g/kg: mức tối thiểu cho người lớn 0,8 g/kg (IOM 2005, Dietary Reference Intakes). Người tập luyện
//   1,4–2,0 g/kg (ISSN, Jäger và cộng sự, J Int Soc Sports Nutr 2017;14:20); tăng cơ khoảng 1,6 g/kg
//   (Morton và cộng sự, Br J Sports Med 2018;52(6):376–384). App dùng 1,2 mặc định, 1,6 khi tăng cơ.
// - Fat 25% kcal: nằm trong khoảng 20–35% (IOM 2005, AMDR); carb là phần còn lại (AMDR 45–65%).
// - Nước ml/kg: EFSA 2010, Dietary Reference Values for water (EFSA Journal 8(3):1459): tổng nước 2,0 L/ngày
//   với nữ, 2,5 L với nam. 33 ml/kg cho 60 kg ra khoảng 2,0 L, cùng mức đó. Số của EFSA tính cả nước trong
//   thức ăn (khoảng 20%), nên đây là mức tham khảo, không phải lượng bắt buộc phải uống.

import type { DinhDuong, HoSo, MucTieu, MucTieuNgay, MucVanDong } from '../types'

export const heSoVanDong: Record<MucVanDong, number> = {
  it: 1.2,
  nhe: 1.375,
  vua: 1.55,
  nhieu: 1.725,
  rat_nhieu: 1.9,
}

/** Cộng/trừ vào TDEE theo mục tiêu. Giảm cân −400 (tech-stack ghi 300–500, nhóm chốt 8/12). */
export const dieuChinhKcal: Record<MucTieu, number> = {
  giam_can: -400,
  giu_can: 0,
  tang_can: 300,
  tang_co: 300,
}

/** Nước ml/kg (tech-stack ghi 30–35, nhóm chốt 33 ngày 8/12). */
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
   * true khi TDEE + điều chỉnh thấp hơn BMR, nên kcal gợi ý được giữ ở mức BMR.
   * Lưu ý: người ít vận động có BMR dưới 2.000 kcal mà chọn giảm cân sẽ luôn gặp trường hợp này
   * (vì TDEE − BMR = 0,2 × BMR < 400).
   */
  daGiuMucBMR: boolean
  /** kcal công thức gợi ý (trước khi người dùng tự sửa). */
  kcalGoiY: number
  /** Mục tiêu đang dùng thấp hơn BMR (chỉ xảy ra khi người dùng tự sửa): ô mục tiêu báo đỏ. */
  duoiBMR: boolean
}

export function tinhMucTieu(h: HoSo): KetQuaMucTieu {
  const bmr = tinhBMR(h)
  const tdee = bmr * heSoVanDong[h.mucVanDong]
  const kcalTho = tdee + dieuChinhKcal[h.mucTieu]
  const daGiuMucBMR = kcalTho < bmr
  const kcalGoiY = Math.round(Math.max(kcalTho, bmr))
  const kcal = h.kcalTuChon ?? kcalGoiY

  const proteinG = Math.round(h.canNangKg * (h.mucTieu === 'tang_co' ? PROTEIN_G_MOI_KG.tangCo : PROTEIN_G_MOI_KG.macDinh))
  const fatG = Math.round((kcal * TI_LE_FAT) / 9)
  const carbG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4))
  const nuocMl = Math.round((h.canNangKg * NUOC_ML_MOI_KG) / 50) * 50 // làm tròn 50 ml cho dễ đọc

  return { bmr, tdee, mucTieu: { kcal, proteinG, carbG, fatG, nuocMl }, daGiuMucBMR, kcalGoiY, duoiBMR: kcal < bmr }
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
