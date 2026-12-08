// Dữ liệu nhỏ dùng chung cho test kho, mealPicker, diCho. Không dùng trong app.
import type { CongThuc, LoKho, MonAn } from '../types'

export const HOM = '2026-12-08'

export const lo = (id: string, monId: string, soLuong: number, hanDung: string): LoKho => ({
  id,
  monId,
  soLuong,
  ngayNhap: '2026-12-05',
  hanDung,
  nguonNhap: 'tay',
})

export const ct = (id: string, ten: string, nguyenLieu: [string, number][], dd: [number, number] = [450, 18]): CongThuc => ({
  id,
  ten,
  kcal: dd[0],
  proteinG: dd[1],
  carbG: 60,
  fatG: 12,
  loaiDam: 'trung',
  soPhut: 15,
  cacBuoc: [],
  nguon: 'nhom',
  nguyenLieu: nguyenLieu.map(([monId, luong]) => ({ monId, luong })),
})

export const mon = (id: string, p: Partial<MonAn>): MonAn => ({
  id,
  ten: id,
  loai: 'mon_an',
  khauPhan: '1 phần',
  khauPhanG: null,
  giaVnd: null,
  khuVuc: 'an_ngoai',
  nguyenLieu: [],
  nhan: [],
  nguon: 'test',
  laUocTinh: false,
  kcal: 500,
  proteinG: 20,
  carbG: 60,
  fatG: 15,
  ...p,
})
