import { describe, expect, it } from 'vitest'
import {
  doGap,
  hanDungMacDinh,
  luongDangCo,
  nhomHan,
  soLoCanhBao,
  soNgayGiua,
  tapCoSan,
  trangThaiCongThuc,
  truKho,
  xepTheoHan,
} from './kho'
import { ct, HOM, lo, mon } from './khoTest.fixture'

describe('ngày và hạn dùng', () => {
  it('đếm ngày qua tháng, qua năm', () => {
    expect(soNgayGiua('2026-11-30', '2026-12-02')).toBe(2)
    expect(soNgayGiua('2026-12-31', '2027-01-01')).toBe(1)
    expect(soNgayGiua(HOM, '2026-12-07')).toBe(-1)
  })
  it('hạn mặc định = ngày nhập + số ngày bảo quản, thiếu thì 3 ngày', () => {
    expect(hanDungMacDinh(HOM, 14)).toBe('2026-12-22')
    expect(hanDungMacDinh(HOM, null)).toBe('2026-12-11')
  })
  it('nhóm hạn cho màn Kho', () => {
    expect(nhomHan(lo('a', 'trung', 1, '2026-12-07'), HOM)).toBe('qua_han')
    expect(nhomHan(lo('a', 'trung', 1, HOM), HOM)).toBe('dung_ngay')
    expect(nhomHan(lo('a', 'trung', 1, '2026-12-09'), HOM)).toBe('dung_ngay')
    expect(nhomHan(lo('a', 'trung', 1, '2026-12-11'), HOM)).toBe('trong_3_ngay')
    expect(nhomHan(lo('a', 'trung', 1, '2026-12-12'), HOM)).toBe('con_dai')
  })
  it('độ gấp giảm dần theo số ngày còn lại', () => {
    expect([0, 1, 2, 3, 5, 6, null].map(doGap)).toEqual([1, 0.9, 0.6, 0.4, 0.15, 0, 0])
  })
  it('đếm lô cần cảnh báo (quá hạn, hôm nay, ngày mai)', () => {
    const ds = [lo('a', 'x', 1, '2026-12-07'), lo('b', 'x', 1, HOM), lo('c', 'x', 1, '2026-12-09'), lo('d', 'x', 1, '2026-12-10')]
    expect(soLoCanhBao(ds, HOM)).toBe(3)
    expect(xepTheoHan([ds[3], ds[0]]).map((l) => l.id)).toEqual(['a', 'd'])
  })
})

describe('trừ Kho', () => {
  const kho = [lo('moi', 'trung', 6, '2026-12-20'), lo('cu', 'trung', 2, '2026-12-09'), lo('hong', 'trung', 5, '2026-12-07')]

  it('lô hết hạn sớm nhất dùng trước, lô quá hạn không dùng', () => {
    expect(luongDangCo(kho, 'trung', HOM)).toBe(8)
    const kq = truKho(kho, [{ monId: 'trung', luong: 3 }], HOM)
    expect(kq.daDung).toEqual([{ monId: 'trung', luong: 3 }])
    expect(kq.lo.map((l) => [l.id, l.soLuong])).toEqual([
      ['moi', 5],
      ['hong', 5],
    ])
  })
  it('thiếu đồ thì trừ hết phần có, không ra số âm; không sửa mảng cũ', () => {
    const kq = truKho(kho, [{ monId: 'trung', luong: 20 }, { monId: 'com', luong: 0 }], HOM)
    expect(kq.daDung).toEqual([{ monId: 'trung', luong: 8 }])
    expect(kq.lo.map((l) => l.id)).toEqual(['hong'])
    expect(kho[0].soLuong).toBe(6)
  })
})

describe('món đủ đồ hay thiếu gì', () => {
  const coSan = tapCoSan([mon('com', { nhom: 'co_san', loai: 'nguyen_lieu' }), mon('trung', { loai: 'nguyen_lieu' })])
  const trungCa = ct('r1', 'Trứng chiên cà chua', [
    ['trung', 2],
    ['ca_chua', 2],
    ['com', 0],
    ['hanh_la', 0],
  ])

  it('đồ co_san coi như luôn có; đồ "chỉ cần có" mà không có thì báo thiếu', () => {
    expect(coSan.has('com')).toBe(true)
    const tt = trangThaiCongThuc(trungCa, [lo('a', 'trung', 1, HOM)], coSan, HOM)
    expect(tt.thieu).toEqual([
      { monId: 'trung', luong: 1 },
      { monId: 'ca_chua', luong: 2 },
      { monId: 'hanh_la', luong: 0 },
    ])
  })
  it('đủ đồ và dùng đồ sắp hết hạn thì điểm cứu đồ cao', () => {
    const kho = [lo('a', 'trung', 4, HOM), lo('b', 'ca_chua', 3, '2026-12-09'), lo('c', 'hanh_la', 1, '2026-12-20')]
    const tt = trangThaiCongThuc(trungCa, kho, coSan, HOM)
    expect(tt.thieu).toEqual([])
    expect(tt.cuuDo).toBe(1) // (1 + 0,9 + 0) / 1,2 > 1 → 1
    const xa = trangThaiCongThuc(trungCa, [lo('a', 'trung', 4, '2026-12-30'), lo('b', 'ca_chua', 3, '2026-12-30'), lo('c', 'hanh_la', 1, '2026-12-30')], coSan, HOM)
    expect(xa.cuuDo).toBe(0)
  })
})
