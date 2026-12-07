import { describe, expect, it } from 'vitest'
import { docSoThapPhan, docSoTien, hoSoTrong, kiemTraHoSo, sangNhap, type HoSoNhap } from './hoSo'

const hopLe: HoSoNhap = {
  gioiTinh: 'nam',
  tuoi: '20',
  chieuCaoCm: '170',
  canNangKg: '60,5',
  mucVanDong: 'vua',
  mucTieu: 'giu_can',
  cheDoAn: 'binh_thuong',
  nganSachNgay: '100.000',
}

describe('đọc số', () => {
  it('nhận dấu phẩy thập phân', () => expect(docSoThapPhan('60,5')).toBe(60.5))
  it('ô trống là NaN', () => expect(docSoThapPhan('  ')).toBeNaN())
  it('bỏ dấu chấm ngăn nghìn trong tiền', () => expect(docSoTien('100.000')).toBe(100000))
  it('nhận cả "100 000 đ"', () => expect(docSoTien('100 000 đ')).toBe(100000))
  it('chữ lạ trong tiền là NaN', () => expect(docSoTien('100k')).toBeNaN())
})

describe('kiemTraHoSo', () => {
  it('hồ sơ hợp lệ ra số đúng', () => {
    const { hoSo, loi } = kiemTraHoSo(hopLe)
    expect(loi).toEqual({})
    expect(hoSo).toMatchObject({ tuoi: 20, chieuCaoCm: 170, canNangKg: 60.5, nganSachNgay: 100000 })
  })

  it('form trống báo đủ 6 lỗi (ngân sách không bắt buộc)', () => {
    const { hoSo, loi } = kiemTraHoSo(hoSoTrong)
    expect(hoSo).toBeNull()
    expect(Object.keys(loi).sort()).toEqual(['canNangKg', 'chieuCaoCm', 'gioiTinh', 'mucTieu', 'mucVanDong', 'tuoi'].sort())
  })

  it('bỏ trống ngân sách vẫn hợp lệ, và không có trường nganSachNgay', () => {
    const { hoSo } = kiemTraHoSo({ ...hopLe, nganSachNgay: '' })
    expect(hoSo).not.toBeNull()
    expect(hoSo).not.toHaveProperty('nganSachNgay')
    expect(kiemTraHoSo(sangNhap(hoSo!)).hoSo).toEqual(hoSo)
  })

  it('có nhập ngân sách thì vẫn kiểm khoảng', () => {
    expect(kiemTraHoSo({ ...hopLe, nganSachNgay: '5.000' }).loi.nganSachNgay).toBeDefined()
  })

  it('chặn số ngoài khoảng (gõ nhầm 600 kg)', () => {
    const { loi } = kiemTraHoSo({ ...hopLe, canNangKg: '600' })
    expect(loi.canNangKg).toBe('Cân nặng từ 30 đến 200 kg')
  })

  it('tuổi phải là số nguyên', () => {
    expect(kiemTraHoSo({ ...hopLe, tuoi: '20,5' }).loi.tuoi).toBeDefined()
  })

  it('lưu rồi mở lại vẫn ra đúng hồ sơ', () => {
    const { hoSo } = kiemTraHoSo(hopLe)
    expect(kiemTraHoSo(sangNhap(hoSo!)).hoSo).toEqual(hoSo)
  })
})
