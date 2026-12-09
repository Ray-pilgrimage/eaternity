// Kiểm tra bảng món (supabase/seed/foods.csv) trước khi nạp vào database.
// Chỉ phép tính, không đọc file: check-foods.ts đọc file rồi gọi hàm ở đây, test gọi thẳng.

/** Các cột của foods.csv, theo hướng dẫn của D (cập nhật 8/12). */
export const COT = [
  'ten_mon',
  'dang_mon',
  'loai',
  'khau_phan',
  'khau_phan_g',
  'kcal',
  'protein_g',
  'carb_g',
  'fat_g',
  'khu_vuc',
  'nguyen_lieu',
  'nhan',
  'nguon',
  'nhom',
  'so_ngay_bao_quan',
] as const
type Cot = (typeof COT)[number]

const BAT_BUOC: Cot[] = ['ten_mon', 'loai', 'kcal', 'protein_g', 'carb_g', 'fat_g', 'nguon']
const COT_SO: Cot[] = ['khau_phan_g', 'kcal', 'protein_g', 'carb_g', 'fat_g', 'so_ngay_bao_quan']
const TRAN: Partial<Record<Cot, number>> = {
  khau_phan_g: 2000,
  kcal: 2000,
  protein_g: 200,
  carb_g: 400,
  fat_g: 200,
  so_ngay_bao_quan: 60,
}
const LOAI = ['mon_an', 'nguyen_lieu']
const KHU_VUC = ['an_ngoai', 'tu_nau']
const DANG_MON = ['com', 'nuoc', 'banh', 'nhe', 'uong']
const NHAN = ['chay', 'nhieu_dam', 'it_dau_mo', 'nhieu_rau', 'nhieu_duong', 'do_uong', 'an_sang', 'mon_tay']
/** kcal tính từ macro lệch quá ngưỡng này so với cột kcal thì báo lỗi. Nhóm có thể đổi. */
export const LECH_KCAL_TOI_DA = 0.15

export type Loi = { dong: number; ten: string; cot: string; loi: string }
export type KetQua = {
  soDong: number
  /** Lỗi của cả file (thiếu cột…), dong = 1. */
  loi: Loi[]
  soDongHopLe: number
  soLechKcal: number
}

/** Đọc CSV (dấu phẩy, ngoặc kép, xuống dòng trong ô). Bỏ BOM và dòng trống ở cuối. */
export function docCsv(chu: string): string[][] {
  const s = chu.replace(/^﻿/, '')
  const dong: string[][] = []
  let o = ''
  let hang: string[] = []
  let trongNgoac = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (trongNgoac) {
      if (c === '"' && s[i + 1] === '"') {
        o += '"'
        i++
      } else if (c === '"') trongNgoac = false
      else o += c
    } else if (c === '"') trongNgoac = true
    else if (c === ',') {
      hang.push(o)
      o = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++
      hang.push(o)
      dong.push(hang)
      hang = []
      o = ''
    } else o += c
  }
  if (o !== '' || hang.length) {
    hang.push(o)
    dong.push(hang)
  }
  while (dong.length && dong[dong.length - 1].every((x) => x.trim() === '')) dong.pop()
  return dong
}

const tach = (o: string) => o.split(';').map((x) => x.trim())
const chuan = (ten: string) => ten.trim().toLowerCase().normalize('NFC')

/** Kiểm tra toàn bộ file. Số dòng tính như trên Sheet: dòng tiêu đề là dòng 1. */
export function kiemTraFoods(chu: string): KetQua {
  const bang = docCsv(chu)
  const loi: Loi[] = []
  if (bang.length === 0)
    return { soDong: 0, loi: [{ dong: 1, ten: '', cot: '', loi: 'File trống' }], soDongHopLe: 0, soLechKcal: 0 }

  const tieuDe = bang[0].map((x) => x.trim())
  for (const c of COT) if (!tieuDe.includes(c)) loi.push({ dong: 1, ten: '', cot: c, loi: 'Thiếu cột' })
  for (const c of tieuDe)
    if (c && !(COT as readonly string[]).includes(c)) loi.push({ dong: 1, ten: '', cot: c, loi: 'Cột thừa, cần bỏ' })
  tieuDe.forEach((c, i) => {
    if (!c && bang.slice(1).some((h) => (h[i] ?? '').trim()))
      loi.push({ dong: 1, ten: '', cot: `cột thứ ${i + 1}`, loi: 'Cột không tên nhưng có dữ liệu' })
  })

  const hang = bang.slice(1).map((h, i) => {
    const lay = (c: Cot) => {
      const j = tieuDe.indexOf(c)
      return j < 0 ? '' : (h[j] ?? '').trim()
    }
    return { dong: i + 2, lay }
  })
  const dongNguyenLieu = new Set(hang.filter((h) => h.lay('loai') === 'nguyen_lieu').map((h) => h.lay('ten_mon')))
  const daGap = new Map<string, number>()
  const dongLoi = new Set<number>()
  let soLechKcal = 0

  for (const { dong, lay } of hang) {
    const ten = lay('ten_mon')
    const bao = (cot: string, l: string) => {
      loi.push({ dong, ten, cot, loi: l })
      dongLoi.add(dong)
    }
    for (const c of BAT_BUOC) if (!lay(c)) bao(c, 'Trống')

    const so: Partial<Record<Cot, number>> = {}
    for (const c of COT_SO) {
      const o = lay(c)
      if (!o) continue
      if (/^-?\d+,\d+$/.test(o)) bao(c, `"${o}" dùng dấu phẩy, phải dùng dấu chấm`)
      else if (!/^-?\d+(\.\d+)?$/.test(o)) bao(c, `"${o}" không phải số`)
      else if (Number(o) < 0) bao(c, `${o} âm`)
      else {
        so[c] = Number(o)
        const tran = TRAN[c]
        if (tran !== undefined && so[c] > tran) bao(c, `${o} lớn bất thường (> ${tran})`)
      }
    }
    const { kcal, protein_g: p, carb_g: cb, fat_g: f } = so
    if (kcal !== undefined && p !== undefined && cb !== undefined && f !== undefined) {
      const tuMacro = 4 * p + 4 * cb + 9 * f
      const lech = kcal === 0 ? (tuMacro > 0 ? 1 : 0) : Math.abs(tuMacro - kcal) / kcal
      if (lech > LECH_KCAL_TOI_DA) {
        soLechKcal++
        bao('kcal', `Ghi ${kcal} kcal nhưng macro ra ${Math.round(tuMacro)} kcal (lệch ${Math.round(lech * 100)}%)`)
      }
    }

    const loai = lay('loai')
    const laNL = loai === 'nguyen_lieu'
    if (loai && !LOAI.includes(loai)) bao('loai', `"${loai}" không hợp lệ (${LOAI.join(', ')})`)

    const khuVuc = lay('khu_vuc')
    if (laNL && khuVuc) bao('khu_vuc', 'Dòng nguyên liệu phải để trống')
    if (!laNL && !khuVuc) bao('khu_vuc', 'Trống, ghi an_ngoai hoặc tu_nau')
    if (khuVuc && !KHU_VUC.includes(khuVuc)) bao('khu_vuc', `"${khuVuc}" không hợp lệ (${KHU_VUC.join(', ')})`)

    const dangMon = lay('dang_mon')
    if (laNL && dangMon) bao('dang_mon', 'Dòng nguyên liệu phải để trống')
    if (!laNL && !dangMon) bao('dang_mon', `Trống (${DANG_MON.join(', ')})`)
    if (dangMon && !DANG_MON.includes(dangMon)) bao('dang_mon', `"${dangMon}" không hợp lệ (${DANG_MON.join(', ')})`)

    const nhan = lay('nhan')
    if (nhan) {
      const ds = tach(nhan)
      if (ds.some((x) => !x)) bao('nhan', 'Có ô trống giữa hai dấu ;')
      const sai = ds.filter((x) => x && !NHAN.includes(x))
      if (sai.length) bao('nhan', `Nhãn không hợp lệ: ${sai.join(', ')}`)
    }

    const nhom = lay('nhom')
    if (nhom && nhom !== 'co_san') bao('nhom', `"${nhom}" không hợp lệ, chỉ co_san hoặc để trống`)
    if (nhom && !laNL) bao('nhom', 'Chỉ dòng nguyên liệu mới có nhom')
    const ngay = lay('so_ngay_bao_quan')
    if (laNL && nhom !== 'co_san' && !ngay) bao('so_ngay_bao_quan', 'Dòng nguyên liệu thiếu số ngày bảo quản')
    if (!laNL && ngay) bao('so_ngay_bao_quan', 'Chỉ điền cho dòng nguyên liệu')
    // Sửa số ở cột mà quên sửa chữ trong nguon (hoặc ngược lại) thì báo. Bỏ qua khoảng như "1-4 ngày".
    const ngayNguon = /(?<![\d-])(\d+) ngày/.exec(lay('nguon'))?.[1]
    if (ngay && ngayNguon && Number(ngayNguon) !== Number(ngay))
      bao('so_ngay_bao_quan', `Cột ghi ${ngay} ngày nhưng nguon ghi ${ngayNguon} ngày`)

    const nl = lay('nguyen_lieu')
    if (!laNL && khuVuc === 'tu_nau' && !nl) bao('nguyen_lieu', 'Món tự nấu thiếu nguyên liệu')
    if ((khuVuc === 'an_ngoai' || laNL) && nl)
      bao('nguyen_lieu', laNL ? 'Dòng nguyên liệu phải để trống' : 'Món ăn ngoài phải để trống')
    if (!laNL && khuVuc === 'tu_nau' && nl) {
      const ds = tach(nl)
      if (ds.some((x) => !x)) bao('nguyen_lieu', 'Có ô trống giữa hai dấu ;')
      const thieu = ds.filter((x) => x && !dongNguyenLieu.has(x))
      if (thieu.length) bao('nguyen_lieu', `Không có dòng nguyên liệu tên: ${thieu.join('; ')}`)
    }

    if (ten) {
      const k = chuan(ten)
      const truoc = daGap.get(k)
      if (truoc !== undefined) bao('ten_mon', `Trùng tên với dòng ${truoc}`)
      else daGap.set(k, dong)
    }
  }

  return { soDong: hang.length, loi, soDongHopLe: hang.length - dongLoi.size, soLechKcal }
}

/** Báo cáo dễ đọc: mỗi lỗi một dòng, cuối là dòng tóm tắt. */
export function inBaoCao(kq: KetQua): string {
  const dong = kq.loi.map((l) => `Dòng ${l.dong}${l.ten ? ` (${l.ten})` : ''} – ${l.cot || 'file'} – ${l.loi}`)
  const loiFile = kq.loi.some((l) => l.dong === 1)
  dong.push(
    '',
    `${kq.soDongHopLe}/${kq.soDong} dòng hợp lệ, ${kq.soLechKcal} dòng lệch kcal > ${LECH_KCAL_TOI_DA * 100}%, tổng ${kq.loi.length} lỗi` +
      (loiFile ? ' (có lỗi cột ở dòng tiêu đề)' : ''),
  )
  return dong.join('\n')
}
