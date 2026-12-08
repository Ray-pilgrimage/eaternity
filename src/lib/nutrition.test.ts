import { describe, expect, it } from 'vitest'
import type { HoSo } from '../types'
import { conLai, tinhBMR, tinhMucTieu, tinhTDEE } from './nutrition'

const nam20: HoSo = {
  gioiTinh: 'nam',
  tuoi: 20,
  chieuCaoCm: 170,
  canNangKg: 60,
  mucVanDong: 'vua',
  mucTieu: 'giu_can',
  cheDoAn: 'binh_thuong',
}

describe('BMR và TDEE (tính tay)', () => {
  it('nam 20 tuổi, 170 cm, 60 kg → BMR 1.567,5 (ví dụ trong hướng dẫn của C)', () => {
    expect(tinhBMR(nam20)).toBe(1567.5)
  })
  it('nữ cùng số đo → trừ 161 thay vì cộng 5: 1.401,5', () => {
    expect(tinhBMR({ ...nam20, gioiTinh: 'nu' })).toBe(1401.5)
  })
  it('ít vận động × 1,2; rất nhiều × 1,9', () => {
    expect(tinhTDEE({ ...nam20, mucVanDong: 'it' })).toBeCloseTo(1881)
    expect(tinhTDEE({ ...nam20, mucVanDong: 'rat_nhieu' })).toBeCloseTo(2978.25)
  })
})

describe('mục tiêu mỗi ngày', () => {
  it('giữ cân, vận động vừa: kcal = TDEE, macro cộng lại khớp kcal', () => {
    // TDEE = 1567,5 × 1,55 = 2429,6 → 2430 kcal
    const { mucTieu, daGiuMucBMR } = tinhMucTieu(nam20)
    expect(mucTieu.kcal).toBe(2430)
    expect(mucTieu.proteinG).toBe(72) // 1,2 × 60
    expect(mucTieu.fatG).toBe(68) // 25% × 2430 / 9 = 67,5
    expect(mucTieu.carbG).toBe(383) // (2430 − 288 − 612) / 4 = 382,5
    expect(mucTieu.nuocMl).toBe(2000) // 33 × 60 = 1980 → làm tròn 50 ml
    expect(daGiuMucBMR).toBe(false)
    const tuMacro = mucTieu.proteinG * 4 + mucTieu.carbG * 4 + mucTieu.fatG * 9
    expect(Math.abs(tuMacro - mucTieu.kcal)).toBeLessThan(10)
  })
  it('tăng cơ: +300 kcal và protein 1,6 g/kg', () => {
    const { mucTieu } = tinhMucTieu({ ...nam20, mucTieu: 'tang_co' })
    expect(mucTieu.kcal).toBe(2730)
    expect(mucTieu.proteinG).toBe(96)
  })
  it('giảm cân khi vận động vừa: TDEE − 400, chưa chạm BMR', () => {
    const kq = tinhMucTieu({ ...nam20, mucTieu: 'giam_can' })
    expect(kq.mucTieu.kcal).toBe(2030)
    expect(kq.daGiuMucBMR).toBe(false)
  })
  it('giảm cân khi ít vận động: không cho xuống dưới BMR và bật cảnh báo', () => {
    // nữ 20 tuổi, 158 cm, 50 kg: BMR 1.226,5; TDEE 1.471,8; −400 = 1.071,8 < BMR
    const kq = tinhMucTieu({ ...nam20, gioiTinh: 'nu', chieuCaoCm: 158, canNangKg: 50, mucVanDong: 'it', mucTieu: 'giam_can' })
    expect(kq.daGiuMucBMR).toBe(true)
    expect(kq.mucTieu.kcal).toBe(1227)
  })
  it('người dùng tự sửa mục tiêu: macro tính theo số mới, thấp hơn BMR thì báo', () => {
    const nu = { ...nam20, gioiTinh: 'nu' as const, chieuCaoCm: 158, canNangKg: 50, mucVanDong: 'it' as const, mucTieu: 'giam_can' as const }
    const kq = tinhMucTieu({ ...nu, kcalTuChon: 1100 })
    expect(kq.mucTieu.kcal).toBe(1100)
    expect(kq.kcalGoiY).toBe(1227)
    expect(kq.duoiBMR).toBe(true)
    expect(kq.mucTieu.fatG).toBe(31) // 25% × 1100 / 9
    expect(tinhMucTieu({ ...nu, kcalTuChon: 1500 }).duoiBMR).toBe(false)
    expect(tinhMucTieu(nu).duoiBMR).toBe(false)
  })
  it('còn lại có thể âm khi ăn vượt', () => {
    expect(conLai({ kcal: 2000, proteinG: 70, carbG: 250, fatG: 60 }, { kcal: 2100, proteinG: 50, carbG: 300, fatG: 40 })).toEqual({
      kcal: -100,
      proteinG: 20,
      carbG: -50,
      fatG: 20,
    })
  })
})
