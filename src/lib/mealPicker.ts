// Smart Meal Picker: lọc món theo ngân sách, chế độ ăn, cách ăn, rồi chấm điểm theo
// phần dinh dưỡng còn thiếu trong ngày (docs/tech-stack.md mục 3). Chỉ là phép tính,
// không gọi database, không dùng AI.

import { vi } from '../i18n/vi'
import type { Bua, CheDoAn, DinhDuong, MonAn } from '../types'
import type { LuaChonGoiY } from './goiYMon'

const l = vi.pages.goiYMon.lyDo

/** Bữa này nên chiếm bao nhiêu phần kcal và protein còn lại của ngày. Bữa tối là bữa chính cuối nên lấy gần hết. */
export const tiLeBua: Record<Bua, number> = { sang: 0.3, trua: 0.5, toi: 0.9, phu: 0.15 }

/** Khi hôm nay đã ăn gần đủ, vẫn gợi ý món nhẹ quanh mức này thay vì chia cho 0. */
const KCAL_BUA_TOI_THIEU = 150
export const SO_MON_TOI_DA = 5

export type DauVaoGoiY = {
  mon: readonly MonAn[]
  luaChon: LuaChonGoiY
  cheDoAn: CheDoAn
  /** Phần còn thiếu trong ngày (conLai của nutrition.ts); null khi chưa có hồ sơ. */
  conLai: DinhDuong | null
}

export type MonGoiY = { mon: MonAn & { giaVnd: number }; lyDo: string[] }

export function chonMon({ mon, luaChon, cheDoAn, conLai }: DauVaoGoiY): MonGoiY[] {
  const buaChinh = luaChon.bua !== 'phu'
  const hopLe = mon.filter(
    (m): m is MonAn & { giaVnd: number } =>
      m.loai === 'mon_an' &&
      m.giaVnd !== null && // chưa có giá thì không hứa được "trong ngân sách"
      m.giaVnd <= luaChon.nganSach &&
      (cheDoAn !== 'chay' || m.nhan.includes('chay')) &&
      (luaChon.cachAn === 'tat_ca' || m.khuVuc === luaChon.cachAn) &&
      !(buaChinh && m.nhan.includes('do_uong')), // đồ uống không thay được bữa chính
  )

  // Bữa này cần khoảng bao nhiêu kcal và protein.
  const tiLe = tiLeBua[luaChon.bua]
  const can = conLai && {
    kcal: Math.max(conLai.kcal * tiLe, KCAL_BUA_TOI_THIEU),
    proteinG: Math.max(conLai.proteinG, 0) * tiLe,
  }

  const diem = (m: MonAn) => {
    const duong = m.nhan.includes('nhieu_duong') ? 0.5 : 0
    if (!can) return m.proteinG / 30 - duong // chưa có hồ sơ: ưu tiên món nhiều protein
    const buProtein = can.proteinG > 0 ? Math.min(m.proteinG / can.proteinG, 1) : 0
    const lechKcal = Math.abs(m.kcal - can.kcal) / can.kcal
    return 2 * buProtein - lechKcal - duong
  }

  return hopLe
    .map((m) => ({ m, d: diem(m) }))
    .sort((a, b) => b.d - a.d || a.m.giaVnd - b.m.giaVnd) // bằng điểm thì món rẻ hơn lên trước
    .slice(0, SO_MON_TOI_DA)
    .map(({ m }) => {
      const lyDo: string[] = []
      if (can && conLai) {
        if (can.proteinG >= 5 && m.proteinG >= can.proteinG * 0.4) lyDo.push(l.protein(m.proteinG, Math.round(conLai.proteinG)))
        if (m.kcal > conLai.kcal) lyDo.push(l.vuotKcal)
        else if (Math.abs(m.kcal - can.kcal) <= can.kcal * 0.3) lyDo.push(l.vuaKcal)
      } else if (m.proteinG >= 20) {
        lyDo.push(l.nhieuProtein)
      }
      lyDo.push(l.nganSach(m.giaVnd, luaChon.nganSach))
      return { mon: m, lyDo }
    })
}
