import { describe, expect, it } from 'vitest'
import { docSoThapPhan, hoSoTrong, kiemTraHoSo, sangNhap, type HoSoNhap } from './hoSo'

const hopLe: HoSoNhap = {
  gioiTinh: 'nam',
  tuoi: '20',
  chieuCaoCm: '170',
  canNangKg: '60,5',
  mucVanDong: 'vua',
  mucTieu: 'giu_can',
  cheDoAn: 'binh_thuong',
  kcalTuChon: '',
}

describe('đọc số', () => {
  it('nhận dấu phẩy thập phân', () => expect(docSoThapPhan('60,5')).toBe(60.5))
  it('ô trống là NaN', () => expect(docSoThapPhan('  ')).toBeNaN())
})

describe('kiemTraHoSo', () => {
  it('hồ sơ hợp lệ ra số đúng', () => {
    const { hoSo, loi } = kiemTraHoSo(hopLe)
    expect(loi).toEqual({})
    expect(hoSo).toMatchObject({ tuoi: 20, chieuCaoCm: 170, canNangKg: 60.5 })
  })

  it('form trống báo đủ 6 lỗi', () => {
    const { hoSo, loi } = kiemTraHoSo(hoSoTrong)
    expect(hoSo).toBeNull()
    expect(Object.keys(loi).sort()).toEqual(['canNangKg', 'chieuCaoCm', 'gioiTinh', 'mucTieu', 'mucVanDong', 'tuoi'].sort())
  })

  it('hồ sơ cũ còn ngân sách (bản v1): đọc được, bỏ trường ngân sách', () => {
    const { hoSo } = kiemTraHoSo(hopLe)
    const cu = { ...hoSo!, nganSachNgay: 100000 }
    const doc = kiemTraHoSo(sangNhap(cu)).hoSo
    expect(doc).toEqual(hoSo)
    expect(doc).not.toHaveProperty('nganSachNgay')
  })

  it('mục tiêu tự sửa: trống = theo gợi ý, số nguyên 800–5.000, lưu rồi đọc lại được', () => {
    expect(kiemTraHoSo(hopLe).hoSo?.kcalTuChon).toBeNull()
    const { hoSo } = kiemTraHoSo({ ...hopLe, kcalTuChon: '1100' })
    expect(hoSo?.kcalTuChon).toBe(1100)
    expect(kiemTraHoSo(sangNhap(hoSo!)).hoSo).toEqual(hoSo)
    expect(kiemTraHoSo({ ...hopLe, kcalTuChon: '300' }).loi.kcalTuChon).toBeTruthy()
    expect(kiemTraHoSo({ ...hopLe, kcalTuChon: 'abc' }).loi.kcalTuChon).toBeTruthy()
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
