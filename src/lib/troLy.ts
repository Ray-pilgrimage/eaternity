// ✦ Trợ lý: phần logic không gọi AI. Lập bối cảnh gửi AI (ứng viên lấy từ chonMon),
// chặn câu y tế trước khi gửi, kiểm tra JSON AI trả: chỉ giữ mon_id có trong danh sách ứng viên.
// Số dinh dưỡng luôn lấy từ bảng món (qua GoiY), không lấy từ AI.

import { boDau } from '../data/ngay'
import type { Bua, DangMon, DinhDuong, LoKho, Ngay } from '../types'
import type { CachAn } from './goiYMon'
import { soNgayGiua } from './kho'
import { chonMon, type DauVaoChonMon, type GoiY, type LocDinhDuong, type TieuChiSapXep } from './mealPicker'
import { thuTuBua } from './nhatKy'

/** Số ứng viên mỗi bữa gửi cho AI. */
export const SO_UNG_VIEN = 15

export type UngVien = {
  /** 'm:<id món>' hoặc 'ct:<id công thức>'. AI chỉ được trả lại đúng chuỗi này. */
  id: string
  ten: string
  kieu: CachAn
  kcal: number
  protein_g: number
  /** Chỉ món tự nấu: tên nguyên liệu còn thiếu, nguyên liệu sắp hết hạn sẽ dùng. */
  thieu: string[]
  dung_do_sap_het: string[]
}

export type BoiCanhTroLy = {
  ngay: Ngay
  muc_tieu: { kcal: number; protein_g: number }
  da_an: { kcal: number; protein_g: number }
  bua_da_ghi: Bua[]
  kho_sap_het: { ten: string; con_ngay: number }[]
  /** Chỉ các bữa chưa ghi. */
  ung_vien: Partial<Record<Bua, UngVien[]>>
}

export type TinNhan = { vai: 'nguoi_dung' | 'tro_ly'; noi_dung: string }
export type YeuCauTroLy = { cau: string; lich_su: TinNhan[]; boi_canh: BoiCanhTroLy }

export type BoLocTroLy = {
  bua: Bua
  cach_an: CachAn
  dang_mon: DangMon[]
  dinh_duong: LocDinhDuong[]
  sap_xep: TieuChiSapXep[]
  nau_tu_kho: boolean
}
export type MonThucDon = { bua: Bua; mon_id: string; ly_do: string }
export type TraLoiTroLy = {
  loi_nhan: string
  hoi_lai: string | null
  goi_y_tra_loi: string[]
  thuc_don: MonThucDon[]
  loi_khuyen: string[]
  bo_loc: BoLocTroLy | null
}

// ---------- Chặn câu y tế (không gửi AI) ----------

const TU_Y_TE =
  /\b(tieu duong|huyet ap|benh|uong thuoc|thuoc giam can|mang thai|co bau|bau bi|cho con bu|di ung|gout|dau da day|bac si|nhin an|tram cam|chan an|an uong vo do|giam can cap toc)\b/

export function laCauYTe(cau: string): boolean {
  return TU_Y_TE.test(boDau(cau))
}

// ---------- Lập bối cảnh ----------

export const idUngVien = (g: GoiY) => (g.kieu === 'mon' ? `m:${g.mon.id}` : `ct:${g.congThuc.id}`)
const tenGoiY = (g: GoiY) => (g.kieu === 'mon' ? g.mon.ten : g.congThuc.ten)

export type DauVaoBoiCanh = Omit<DauVaoChonMon, 'bua' | 'cachAn' | 'nauTuKho' | 'dangMon' | 'dinhDuong' | 'sapXep'> & {
  buaDaGhi: readonly Bua[]
  tenMon: ReadonlyMap<string, string>
}

export type BoiCanhDayDu = {
  boiCanh: BoiCanhTroLy
  /** Khóa `${bua}|${id}` → món, để app tự lấy số dinh dưỡng và làm nút Ăn / Nấu. */
  goiY: Map<string, GoiY>
}

export const khoaGoiY = (bua: Bua, id: string) => `${bua}|${id}`

export function lapBoiCanh(v: DauVaoBoiCanh): BoiCanhDayDu {
  const ten = (id: string) => v.tenMon.get(id) ?? id
  const goiY = new Map<string, GoiY>()
  const ung_vien: BoiCanhTroLy['ung_vien'] = {}
  for (const bua of thuTuBua) {
    if (v.buaDaGhi.includes(bua)) continue
    const ds = chonMon({ ...v, bua }).slice(0, SO_UNG_VIEN)
    ung_vien[bua] = ds.map((g) => {
      const id = idUngVien(g)
      goiY.set(khoaGoiY(bua, id), g)
      const laNau = g.kieu === 'tu_nau' || g.mon.khuVuc === 'tu_nau'
      return {
        id,
        ten: tenGoiY(g),
        kieu: laNau ? 'tu_nau' : 'an_ngoai',
        kcal: Math.round(g.dd.kcal),
        protein_g: Math.round(g.dd.proteinG),
        thieu: g.kieu === 'tu_nau' ? g.trangThai.thieu.map((x) => ten(x.monId)) : [],
        dung_do_sap_het:
          g.kieu === 'tu_nau' ? g.trangThai.dung.filter((x) => x.conNgay !== null && x.conNgay <= 3).map((x) => ten(x.monId)) : [],
      }
    })
  }
  return {
    goiY,
    boiCanh: {
      ngay: v.ngay,
      muc_tieu: { kcal: Math.round(v.mucTieuNgay.kcal), protein_g: Math.round(v.mucTieuNgay.proteinG) },
      da_an: { kcal: Math.round(v.daAn.kcal), protein_g: Math.round(v.daAn.proteinG) },
      bua_da_ghi: [...v.buaDaGhi],
      kho_sap_het: khoSapHet(v.lo, v.ngay, ten),
      ung_vien,
    },
  }
}

function khoSapHet(lo: readonly LoKho[], ngay: Ngay, ten: (id: string) => string) {
  return lo
    .filter((l) => l.hanDung >= ngay && soNgayGiua(ngay, l.hanDung) <= 3)
    .sort((a, b) => a.hanDung.localeCompare(b.hanDung))
    .slice(0, 5)
    .map((l) => ({ ten: ten(l.monId), con_ngay: soNgayGiua(ngay, l.hanDung) }))
}

// ---------- Kiểm tra JSON AI trả ----------

const laChuoi = (x: unknown): x is string => typeof x === 'string' && x.trim() !== ''
const dsChuoi = (x: unknown, toiDa: number) => (Array.isArray(x) ? x.filter(laChuoi).map((s) => s.trim()).slice(0, toiDa) : [])
const trong = <T extends string>(ds: readonly T[], x: unknown): x is T => ds.includes(x as T)
const dsTrong = <T extends string>(ds: readonly T[], x: unknown): T[] => (Array.isArray(x) ? x.filter((y) => trong(ds, y)) : [])

const CACH_AN: readonly CachAn[] = ['tat_ca', 'an_ngoai', 'tu_nau']
const DANG_MON: readonly DangMon[] = ['com', 'nuoc', 'banh', 'nhe', 'uong']
const LOC_DD: readonly LocDinhDuong[] = ['dam', 'itkcal', 'itbeo']
const SAP_XEP: readonly TieuChiSapXep[] = ['dam', 'kcal', 'beo']

/**
 * Nhận JSON thô từ AI, trả bản đã làm sạch; null nếu thiếu loi_nhan (coi như AI trả sai).
 * Món có mon_id ngoài danh sách ứng viên của bữa đó bị bỏ; mỗi bữa giữ 1 món.
 */
export function kiemTraTraLoi(raw: unknown, bc: BoiCanhTroLy): TraLoiTroLy | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (!laChuoi(r.loi_nhan)) return null

  const daCo = new Set<Bua>()
  const thuc_don: MonThucDon[] = []
  for (const x of Array.isArray(r.thuc_don) ? r.thuc_don : []) {
    if (!x || typeof x !== 'object') continue
    const { bua, mon_id, ly_do } = x as Record<string, unknown>
    if (!trong(thuTuBua, bua) || daCo.has(bua) || !laChuoi(mon_id)) continue
    if (!bc.ung_vien[bua]?.some((u) => u.id === mon_id)) continue
    daCo.add(bua)
    thuc_don.push({ bua, mon_id, ly_do: laChuoi(ly_do) ? ly_do.trim() : '' })
  }
  thuc_don.sort((a, b) => thuTuBua.indexOf(a.bua) - thuTuBua.indexOf(b.bua))

  let bo_loc: BoLocTroLy | null = null
  const bl = r.bo_loc as Record<string, unknown> | null | undefined
  if (bl && typeof bl === 'object' && trong(thuTuBua, bl.bua)) {
    bo_loc = {
      bua: bl.bua,
      cach_an: trong(CACH_AN, bl.cach_an) ? bl.cach_an : 'tat_ca',
      dang_mon: dsTrong(DANG_MON, bl.dang_mon),
      dinh_duong: dsTrong(LOC_DD, bl.dinh_duong),
      sap_xep: dsTrong(SAP_XEP, bl.sap_xep),
      nau_tu_kho: bl.nau_tu_kho === true,
    }
  }

  return {
    loi_nhan: r.loi_nhan.trim(),
    hoi_lai: laChuoi(r.hoi_lai) ? r.hoi_lai.trim() : null,
    goi_y_tra_loi: dsChuoi(r.goi_y_tra_loi, 3),
    thuc_don,
    loi_khuyen: dsChuoi(r.loi_khuyen, 4),
    bo_loc,
  }
}

// ---------- Tính tổng và đường dẫn bộ lọc ----------

/** Tổng cả ngày nếu ăn đúng thực đơn: đã ăn + các món trong thực đơn (số từ bảng món). */
export function tongCaNgay(daAn: DinhDuong, thucDon: readonly MonThucDon[], goiY: ReadonlyMap<string, GoiY>): DinhDuong {
  return thucDon.reduce((t, m) => {
    const g = goiY.get(khoaGoiY(m.bua, m.mon_id))
    if (!g) return t
    return { kcal: t.kcal + g.dd.kcal, proteinG: t.proteinG + g.dd.proteinG, carbG: t.carbG + g.dd.carbG, fatG: t.fatG + g.dd.fatG }
  }, daAn)
}

/**
 * Link mở Gợi ý món với bộ lọc AI chọn. Hiện màn Gợi ý món mới đọc `kho=1`;
 * các tham số còn lại chờ màn đó đọc (ghi trong mô tả PR).
 */
export function duongDanBoLoc(bl: BoLocTroLy): string {
  const q = new URLSearchParams({ bua: bl.bua })
  if (bl.cach_an !== 'tat_ca') q.set('cachAn', bl.cach_an)
  if (bl.nau_tu_kho) q.set('kho', '1')
  if (bl.dang_mon.length) q.set('dangMon', bl.dang_mon.join(','))
  if (bl.dinh_duong.length) q.set('dinhDuong', bl.dinh_duong.join(','))
  if (bl.sap_xep.length) q.set('sapXep', bl.sap_xep.join(','))
  return `/goi-y-mon?${q}`
}
