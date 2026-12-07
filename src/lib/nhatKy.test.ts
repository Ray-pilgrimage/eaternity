import { describe, expect, it } from 'vitest'
import { monMau } from '../data/monMau'
import type { Bua, NhatKyCoMon } from '../types'
import { chiaTheoBua, congNgay, dinhDuongDong, moTaKhauPhan, tenNgay, tongDinhDuong } from './nhatKy'

const pho = monMau.find((m) => m.id === 'mau-pho-bo')! // 450 kcal, 25 P, 60 C, 10 F
const xoi = monMau.find((m) => m.id === 'mau-xoi-ga')! // 480 kcal, 20 P, 70 C, 13 F

let n = 0
function dong(mon: typeof pho, soKhauPhan: number, bua: Bua = 'trua'): NhatKyCoMon {
  n++
  return {
    id: `d${n}`,
    ngay: '2026-12-08',
    bua,
    monId: mon.id,
    soKhauPhan,
    cachNhap: 'tay',
    taoLuc: `2026-12-08T0${n}:00:00.000Z`,
    mon,
  }
}

describe('dinh dưỡng', () => {
  it('một dòng nhân theo số khẩu phần', () => {
    expect(dinhDuongDong(dong(pho, 0.5))).toEqual({ kcal: 225, proteinG: 13, carbG: 30, fatG: 5 })
  })
  it('tổng cả ngày', () => {
    expect(tongDinhDuong([dong(pho, 1), dong(xoi, 2)])).toEqual({ kcal: 1410, proteinG: 65, carbG: 200, fatG: 36 })
  })
  it('ngày trống thì bằng 0', () => {
    expect(tongDinhDuong([])).toEqual({ kcal: 0, proteinG: 0, carbG: 0, fatG: 0 })
  })
  it('cộng rồi mới làm tròn', () => {
    // 3 lần nửa phần phở: protein 12,5 × 3 = 37,5 → 38 (làm tròn từng dòng sẽ ra 39)
    expect(tongDinhDuong([dong(pho, 0.5), dong(pho, 0.5), dong(pho, 0.5)]).proteinG).toBe(38)
  })
})

describe('chia theo bữa', () => {
  it('đủ 4 bữa, đúng chỗ, giữ thứ tự ghi', () => {
    const a = dong(pho, 1, 'sang')
    const b = dong(xoi, 1, 'toi')
    const c = dong(xoi, 1, 'sang')
    const kq = chiaTheoBua([c, b, a])
    expect(kq.sang.map((d) => d.id)).toEqual([a.id, c.id])
    expect(kq.toi).toEqual([b])
    expect(kq.trua).toEqual([])
    expect(kq.phu).toEqual([])
  })
})

describe('ngày', () => {
  it('lùi qua đầu tháng và đầu năm', () => {
    expect(congNgay('2026-12-01', -1)).toBe('2026-11-30')
    expect(congNgay('2027-01-01', -1)).toBe('2026-12-31')
    expect(congNgay('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('tên ngày', () => {
    expect(tenNgay('2026-12-08', '2026-12-08')).toBe('Hôm nay')
    expect(tenNgay('2026-12-07', '2026-12-08')).toBe('Hôm qua')
    expect(tenNgay('2026-12-06', '2026-12-08')).toBe('Chủ nhật, 6/12')
  })
  it('mô tả khẩu phần', () => {
    expect(moTaKhauPhan(1, '1 tô')).toBe('1 tô')
    expect(moTaKhauPhan(0.5, '1 tô')).toBe('0,5 × 1 tô')
  })
})
