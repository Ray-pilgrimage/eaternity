// Phép tính cho màn hình Nhật ký. Tách khỏi giao diện để test được.

import type { Bua, DinhDuong, Ngay, NhatKyCoMon } from '../types'

export const thuTuBua: readonly Bua[] = ['sang', 'trua', 'toi', 'phu']

/** Số khẩu phần chọn nhanh khi thêm món. */
export const khauPhanNhanh = [0.5, 1, 1.5, 2] as const

const lamTron = (n: number) => Math.round(n)

/** Dinh dưỡng của một dòng nhật ký = số của 1 phần × số khẩu phần. */
export function dinhDuongDong(d: NhatKyCoMon): DinhDuong {
  const k = d.soKhauPhan
  return {
    kcal: lamTron(d.mon.kcal * k),
    proteinG: lamTron(d.mon.proteinG * k),
    carbG: lamTron(d.mon.carbG * k),
    fatG: lamTron(d.mon.fatG * k),
  }
}

/** Cộng dồn trên số chưa làm tròn rồi mới làm tròn, để tổng không lệch vì làm tròn từng dòng. */
export function tongDinhDuong(ds: readonly NhatKyCoMon[]): DinhDuong {
  const t = ds.reduce(
    (a, d) => ({
      kcal: a.kcal + d.mon.kcal * d.soKhauPhan,
      proteinG: a.proteinG + d.mon.proteinG * d.soKhauPhan,
      carbG: a.carbG + d.mon.carbG * d.soKhauPhan,
      fatG: a.fatG + d.mon.fatG * d.soKhauPhan,
    }),
    { kcal: 0, proteinG: 0, carbG: 0, fatG: 0 },
  )
  return { kcal: lamTron(t.kcal), proteinG: lamTron(t.proteinG), carbG: lamTron(t.carbG), fatG: lamTron(t.fatG) }
}

/** Chia nhật ký theo bữa, trong mỗi bữa giữ thứ tự ghi. */
export function chiaTheoBua(ds: readonly NhatKyCoMon[]): Record<Bua, NhatKyCoMon[]> {
  const kq: Record<Bua, NhatKyCoMon[]> = { sang: [], trua: [], toi: [], phu: [] }
  for (const d of [...ds].sort((a, b) => a.taoLuc.localeCompare(b.taoLuc))) kq[d.bua].push(d)
  return kq
}

/** Lùi hoặc tiến ngày theo lịch giờ máy ('2026-12-01', -1 → '2026-11-30'). */
export function congNgay(ngay: Ngay, soNgay: number): Ngay {
  const [y, m, d] = ngay.split('-').map(Number)
  const t = new Date(y, m - 1, d + soNgay)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`
}

/** "1 dĩa", "0,5 × 1 dĩa", "2 × 1 tô". */
export function moTaKhauPhan(soKhauPhan: number, khauPhan: string): string {
  return soKhauPhan === 1 ? khauPhan : `${soKhauPhan.toLocaleString('vi-VN')} × ${khauPhan}`
}

/** "Hôm nay", "Hôm qua", hoặc "Thứ Hai, 7/12". */
export function tenNgay(ngay: Ngay, homNay: Ngay): string {
  if (ngay === homNay) return 'Hôm nay'
  if (ngay === congNgay(homNay, -1)) return 'Hôm qua'
  const [y, m, d] = ngay.split('-').map(Number)
  const thu = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][new Date(y, m - 1, d).getDay()]
  return `${thu}, ${d}/${m}`
}
