// Hồ sơ người dùng: kiểu dữ liệu, kiểm tra hợp lệ, lưu tạm trên trình duyệt.

import type { CheDoAn, GioiTinh, HoSo, MucTieu, MucVanDong } from '../types'

// Kiểu nằm trong src/types.ts; xuất lại ở đây để code cũ import từ file này vẫn chạy.
export type { CheDoAn, GioiTinh, HoSo, MucTieu, MucVanDong }

// Dữ liệu đang gõ trong form: số để dạng chữ cho tới khi bấm Lưu.
export type HoSoNhap = {
  gioiTinh: GioiTinh | ''
  tuoi: string
  chieuCaoCm: string
  canNangKg: string
  mucVanDong: MucVanDong | ''
  mucTieu: MucTieu | ''
  cheDoAn: CheDoAn
  /** Ô mục tiêu kcal; chuỗi rỗng = theo gợi ý. */
  kcalTuChon: string
}

export type LoiHoSo = Partial<Record<keyof HoSo, string>>

export const hoSoTrong: HoSoNhap = {
  gioiTinh: '',
  tuoi: '',
  chieuCaoCm: '',
  canNangKg: '',
  mucVanDong: '',
  mucTieu: '',
  cheDoAn: 'binh_thuong',
  kcalTuChon: '',
}

// Khoảng hợp lệ: chặn gõ nhầm (170 kg thay vì 70 kg), không phải ngưỡng y khoa.
export const gioiHan = {
  tuoi: { min: 15, max: 60 },
  chieuCaoCm: { min: 120, max: 220 },
  canNangKg: { min: 30, max: 200 },
  kcalTuChon: { min: 800, max: 5000 },
} as const

// "60,5" → 60.5 (người Việt hay gõ dấu phẩy thập phân)
export function docSoThapPhan(text: string): number {
  const t = text.trim().replace(',', '.')
  return t === '' ? NaN : Number(t)
}

function kiemTraKhoang(
  giaTri: number,
  khoang: { min: number; max: number },
  ten: string,
  donVi: string,
  soNguyen = false,
): string | undefined {
  if (Number.isNaN(giaTri)) return `Nhập ${ten}`
  if (soNguyen && !Number.isInteger(giaTri)) return `${ten[0].toUpperCase()}${ten.slice(1)} phải là số nguyên`
  if (giaTri < khoang.min || giaTri > khoang.max) {
    const fmt = (n: number) => n.toLocaleString('vi-VN')
    return `${ten[0].toUpperCase()}${ten.slice(1)} từ ${fmt(khoang.min)} đến ${fmt(khoang.max)}${donVi}`
  }
  return undefined
}

export function kiemTraHoSo(nhap: HoSoNhap): { hoSo: HoSo | null; loi: LoiHoSo } {
  const tuoi = docSoThapPhan(nhap.tuoi)
  const chieuCaoCm = docSoThapPhan(nhap.chieuCaoCm)
  const canNangKg = docSoThapPhan(nhap.canNangKg)

  const loi: LoiHoSo = {}
  if (!nhap.gioiTinh) loi.gioiTinh = 'Chọn giới tính'
  const lTuoi = kiemTraKhoang(tuoi, gioiHan.tuoi, 'tuổi', '', true)
  if (lTuoi) loi.tuoi = lTuoi
  const lCao = kiemTraKhoang(chieuCaoCm, gioiHan.chieuCaoCm, 'chiều cao', ' cm')
  if (lCao) loi.chieuCaoCm = lCao
  const lNang = kiemTraKhoang(canNangKg, gioiHan.canNangKg, 'cân nặng', ' kg')
  if (lNang) loi.canNangKg = lNang
  if (!nhap.mucVanDong) loi.mucVanDong = 'Chọn mức vận động'
  if (!nhap.mucTieu) loi.mucTieu = 'Chọn mục tiêu'
  const kcalTuChon = nhap.kcalTuChon.trim() === '' ? null : docSoThapPhan(nhap.kcalTuChon)
  if (kcalTuChon !== null) {
    const lKcal = kiemTraKhoang(kcalTuChon, gioiHan.kcalTuChon, 'mục tiêu', ' kcal', true)
    if (lKcal) loi.kcalTuChon = lKcal
  }

  if (Object.keys(loi).length > 0) return { hoSo: null, loi }
  return {
    hoSo: {
      gioiTinh: nhap.gioiTinh as GioiTinh,
      tuoi,
      chieuCaoCm,
      canNangKg,
      mucVanDong: nhap.mucVanDong as MucVanDong,
      mucTieu: nhap.mucTieu as MucTieu,
      cheDoAn: nhap.cheDoAn,
      kcalTuChon,
    },
    loi,
  }
}

// Bản v2 bỏ ngân sách: hồ sơ cũ còn trường nganSachNgay thì bỏ qua.
export function sangNhap(hoSo: HoSo): HoSoNhap {
  return {
    gioiTinh: hoSo.gioiTinh,
    mucVanDong: hoSo.mucVanDong,
    mucTieu: hoSo.mucTieu,
    cheDoAn: hoSo.cheDoAn,
    tuoi: String(hoSo.tuoi),
    chieuCaoCm: String(hoSo.chieuCaoCm),
    canNangKg: String(hoSo.canNangKg).replace('.', ','),
    kcalTuChon: hoSo.kcalTuChon ? String(hoSo.kcalTuChon) : '',
  }
}

// Lưu tạm trên trình duyệt. Lớp dữ liệu (src/data/khoTam.ts) dùng chung khóa và hàm đọc này.
// Khi B xong bảng `profiles`, màn hình chuyển sang dùng `kho` trong src/data.
export const KHOA_HO_SO = 'eaternity.hoSo'

/** Đọc hồ sơ đã lưu (chuỗi JSON); dữ liệu hỏng hoặc không hợp lệ trả về null. */
export function docHoSoTuChuoi(raw: string | null): HoSo | null {
  try {
    if (!raw) return null
    const { hoSo } = kiemTraHoSo(sangNhap(JSON.parse(raw) as HoSo))
    return hoSo
  } catch {
    return null
  }
}

export function docHoSoDaLuu(): HoSo | null {
  return docHoSoTuChuoi(localStorage.getItem(KHOA_HO_SO))
}

export function luuHoSo(hoSo: HoSo): void {
  localStorage.setItem(KHOA_HO_SO, JSON.stringify(hoSo))
}
