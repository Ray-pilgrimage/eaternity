// Test công thức What-if (Việc 9 của C). Số mong đợi tính tay, ghi trong từng ca.
import { describe, expect, it } from 'vitest'
import { kcalMoiTuan, kcalSauSoNgay, kgTuKcal, tinhWhatIf } from './nutrition'

describe('kcalMoiTuan', () => {
  it('đổi trà sữa 350 kcal sang trà không đường 0 kcal, 5 lần/tuần: −350 × 5 = −1.750', () => {
    expect(kcalMoiTuan(-350, 5)).toBe(-1750)
  })
  it('thêm 1 quả trứng 78 kcal mỗi ngày: 78 × 7 = 546', () => {
    expect(kcalMoiTuan(78, 7)).toBe(546)
  })
  it('0 lần mỗi tuần: 0', () => {
    expect(kcalMoiTuan(-350, 0)).toBe(0)
  })
  it('số lần không hợp lệ thì báo lỗi', () => {
    expect(() => kcalMoiTuan(-350, -1)).toThrow(RangeError)
    expect(() => kcalMoiTuan(-350, 2.5)).toThrow(RangeError)
    expect(() => kcalMoiTuan(-350, 22)).toThrow(RangeError)
  })
})

describe('kcalSauSoNgay', () => {
  it('giảm 140 kcal mỗi ngày trong 30 ngày: −140 × 7 × 30 / 7 = −4.200 (ví dụ trong hướng dẫn A)', () => {
    expect(kcalSauSoNgay(-140, 7, 30)).toBe(-4200)
  })
  it('−350 kcal, 5 lần/tuần, 30 ngày: −1.750 × 30 / 7 = −7.500', () => {
    expect(kcalSauSoNgay(-350, 5, 30)).toBe(-7500)
  })
  it('0 lần mỗi tuần hoặc 0 ngày: 0', () => {
    expect(kcalSauSoNgay(-350, 0, 30)).toBe(0)
    expect(kcalSauSoNgay(-350, 5, 0)).toBe(0)
  })
})

describe('kgTuKcal', () => {
  it('7.700 kcal = 1 kg', () => {
    expect(kgTuKcal(7700)).toBe(1)
  })
  it('−4.200 kcal ≈ −0,55 kg', () => {
    expect(kgTuKcal(-4200)).toBe(-0.55)
  })
  it('0 kcal = 0 kg', () => {
    expect(kgTuKcal(0)).toBe(0)
  })
})

describe('tinhWhatIf', () => {
  it('trà sữa 350 → trà không đường 0, 5 lần/tuần', () => {
    // mỗi tuần −1.750; 30 ngày −7.500; −7.500 / 7.700 = −0,97 kg
    expect(tinhWhatIf(350, 0, 5)).toEqual({ moiLan: -350, moiTuan: -1750, moiThang: -7500, kgMoiThang: -0.97 })
  })
  it('cơm trắng 200 → cơm gạo lứt 220, mỗi ngày (tăng)', () => {
    // mỗi tuần +140; 30 ngày +600; 600 / 7.700 = 0,08 kg
    expect(tinhWhatIf(200, 220, 7)).toEqual({ moiLan: 20, moiTuan: 140, moiThang: 600, kgMoiThang: 0.08 })
  })
  it('0 lần mỗi tuần: mọi chênh lệch là 0', () => {
    expect(tinhWhatIf(350, 0, 0)).toEqual({ moiLan: -350, moiTuan: 0, moiThang: 0, kgMoiThang: 0 })
  })
})
