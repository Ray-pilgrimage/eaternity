// Kiểm kết quả JSON của hàm goi-y-loc (nút ✦ AI gợi ý) trước khi đặt bộ lọc trong Gợi ý món.
// AI chỉ trả mã bộ lọc; mã lạ bị bỏ, không chọn món, không trả số.

import type { DangMon } from '../types'
import type { LocDinhDuong, TieuChiSapXep } from './mealPicker'

export type PhongCach = 'viet' | 'tay' | 'healthy' | 'ngot' | 'chay'

export type BoLocAI = {
  dangMon: DangMon[]
  phongCach: PhongCach | null
  dinhDuong: LocDinhDuong[]
  sapXep: TieuChiSapXep[]
  tuKho: boolean
  tim: string | null
  hieuLa: string
  tuChoi: string | null
}

const DANG_MON: readonly DangMon[] = ['com', 'nuoc', 'banh', 'nhe', 'uong']
const PHONG_CACH: readonly PhongCach[] = ['viet', 'tay', 'healthy', 'ngot', 'chay']
const DINH_DUONG: readonly LocDinhDuong[] = ['dam', 'itkcal', 'itbeo']
const SAP_XEP: readonly TieuChiSapXep[] = ['dam', 'kcal', 'beo']

const chuoi = (x: unknown) => (typeof x === 'string' && x.trim() ? x.trim() : null)
/** Giữ mã hợp lệ, bỏ trùng, giữ thứ tự. */
const locMa = <T extends string>(x: unknown, hopLe: readonly T[]): T[] =>
  Array.isArray(x) ? [...new Set(x.filter((v): v is T => hopLe.includes(v as T)))] : []

/** Trả bộ lọc đã làm sạch; null nếu không phải object hoặc thiếu cả `hieu_la` lẫn `tu_choi`. */
export function kiemTraBoLocAI(raw: unknown): BoLocAI | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const hieuLa = chuoi(r.hieu_la)
  const tuChoi = chuoi(r.tu_choi)
  if (!hieuLa && !tuChoi) return null
  if (tuChoi)
    return {
      dangMon: [],
      phongCach: null,
      dinhDuong: [],
      sapXep: [],
      tuKho: false,
      tim: null,
      hieuLa: hieuLa ?? '',
      tuChoi,
    }
  return {
    dangMon: locMa(r.dang_mon, DANG_MON),
    phongCach: PHONG_CACH.includes(r.phong_cach as PhongCach) ? (r.phong_cach as PhongCach) : null,
    dinhDuong: locMa(r.dinh_duong, DINH_DUONG),
    sapXep: locMa(r.sap_xep, SAP_XEP),
    tuKho: r.tu_kho === true,
    tim: chuoi(r.tim),
    hieuLa: hieuLa ?? '',
    tuChoi: null,
  }
}

/** Bộ lọc trống: không có điều kiện nào (câu khó hiểu hoặc bị từ chối). */
export const boLocTrong = (b: BoLocAI) =>
  !b.dangMon.length && !b.phongCach && !b.dinhDuong.length && !b.sapXep.length && !b.tuKho && !b.tim
