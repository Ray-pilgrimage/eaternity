// Thẻ "Calo 7 ngày" cuối Nhật ký: tính số cho biểu đồ và lời đề xuất.
// Tách khỏi giao diện để test được.

import type { Ngay } from '../types'
import { congNgay } from './nhatKy'

/** Một cột: kcal = null là ngày chưa tới, 0 là ngày không ghi món nào. */
export type NgayKcal = { ngay: Ngay; kcal: number | null }

/** Tua lại tối đa bao nhiêu lần 7 ngày (khoảng 2 tháng). */
export const soTuanToiDa = 8

/** 7 ngày kết thúc ở `denNgay`, cũ trước mới sau. */
export function bayNgay(denNgay: Ngay): Ngay[] {
  return [6, 5, 4, 3, 2, 1, 0].map((i) => congNgay(denNgay, -i))
}

export type ThongKe7Ngay = {
  /** Trung bình kcal/ngày, chỉ tính ngày đã qua có ghi món (hôm nay chưa ăn xong nên không tính). */
  trungBinh: number | null
  /** Số ngày có ghi / số ngày đã tới. */
  soNgayGhi: number
  soNgayDaToi: number
}

export function thongKe(ds: readonly NgayKcal[], homNay: Ngay): ThongKe7Ngay {
  const xong = ds.filter((x) => x.kcal && x.ngay < homNay) as { ngay: Ngay; kcal: number }[]
  return {
    trungBinh: xong.length ? Math.round(xong.reduce((a, x) => a + x.kcal, 0) / xong.length) : null,
    soNgayGhi: ds.filter((x) => x.kcal).length,
    soNgayDaToi: ds.filter((x) => x.kcal !== null).length,
  }
}

/** Vượt mục tiêu hơn 10% thì tô màu khác. */
export const vuotMucTieu = (kcal: number | null, mucTieu: number | null) =>
  !!kcal && !!mucTieu && kcal > mucTieu * 1.1

/** Một lời đề xuất theo trung bình so với mục tiêu (lệch quá 10% mới nhắc). Không gọi AI. */
export function deXuat(trungBinh: number | null, mucTieu: number | null): string {
  if (trungBinh === null) return 'Ghi đủ các bữa vài ngày để có nhận xét.'
  if (!mucTieu) return 'Nhập hồ sơ để so với mục tiêu mỗi ngày.'
  const lech = trungBinh - mucTieu
  const so = (n: number) => Math.round(n).toLocaleString('vi-VN')
  if (lech > mucTieu * 0.1) return `Dư khoảng ${so(lech)} kcal/ngày. Bớt 1 ly trà sữa (~300 kcal) hoặc chọn bữa tối nhẹ hơn.`
  if (lech < -mucTieu * 0.1) return `Thiếu khoảng ${so(-lech)} kcal/ngày. Thêm một bữa phụ như sữa chua, chuối (~100–200 kcal).`
  return 'Đang sát mục tiêu. Giữ nhịp này.'
}

/** Nhãn dưới cột: "Nay" hoặc T2…CN. */
export function nhanCot(ngay: Ngay, homNay: Ngay): string {
  if (ngay === homNay) return 'Nay'
  const [y, m, d] = ngay.split('-').map(Number)
  return ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(y, m - 1, d).getDay()]
}

/** "1/12 – 7/12". */
export function khoangNgay(ds: readonly Ngay[]): string {
  const dm = (n: Ngay) => {
    const [, m, d] = n.split('-').map(Number)
    return `${d}/${m}`
  }
  return `${dm(ds[0])} – ${dm(ds[ds.length - 1])}`
}
