import { describe, expect, it } from 'vitest'
import { bayNgay, deXuat, khoangNgay, nhanCot, thongKe, vuotMucTieu } from './calo7Ngay'

describe('calo 7 ngày', () => {
  it('lấy 7 ngày kết thúc ở ngày cho trước, qua tháng', () => {
    expect(bayNgay('2026-12-03')).toEqual([
      '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03',
    ])
    expect(khoangNgay(bayNgay('2026-12-03'))).toBe('27/11 – 3/12')
  })

  it('trung bình bỏ hôm nay và ngày không ghi', () => {
    const tk = thongKe(
      [
        { ngay: '2026-12-02', kcal: 0 },
        { ngay: '2026-12-03', kcal: 1800 },
        { ngay: '2026-12-04', kcal: 2000 },
        { ngay: '2026-12-05', kcal: 500 }, // hôm nay
        { ngay: '2026-12-06', kcal: null },
      ],
      '2026-12-05',
    )
    expect(tk).toEqual({ trungBinh: 1900, soNgayGhi: 3, soNgayDaToi: 4 })
    expect(thongKe([{ ngay: '2026-12-05', kcal: 500 }], '2026-12-05').trungBinh).toBeNull()
  })

  it('đề xuất theo độ lệch so với mục tiêu', () => {
    expect(deXuat(null, 1800)).toMatch(/Ghi đủ/)
    expect(deXuat(1800, null)).toMatch(/hồ sơ/)
    expect(deXuat(2200, 1800)).toMatch(/Dư khoảng 400/)
    expect(deXuat(1400, 1800)).toMatch(/Thiếu khoảng 400/)
    expect(deXuat(1850, 1800)).toMatch(/sát mục tiêu/)
  })

  it('nhãn cột và tô màu vượt', () => {
    expect(nhanCot('2026-12-08', '2026-12-08')).toBe('Nay')
    expect(nhanCot('2026-12-07', '2026-12-08')).toBe('T2')
    expect(nhanCot('2026-12-06', '2026-12-08')).toBe('CN')
    expect(vuotMucTieu(2000, 1800)).toBe(true)
    expect(vuotMucTieu(1900, 1800)).toBe(false)
    expect(vuotMucTieu(2000, null)).toBe(false)
  })
})
