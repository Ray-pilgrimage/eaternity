import { describe, expect, it } from 'vitest'
import { dinhDuongTuNguyenLieu } from './dinhDuongCongThuc'
import { mon } from './khoTest.fixture'

// Số cho 1 đơn vị (khau_phan) của mỗi nguyên liệu.
const bang = [
  mon('trung', { loai: 'nguyen_lieu', khauPhan: '1 quả', kcal: 78, proteinG: 6.3, carbG: 0.6, fatG: 5.3 }),
  mon('com', { loai: 'nguyen_lieu', khauPhan: '1 chén', kcal: 200, proteinG: 4, carbG: 44, fatG: 0.4 }),
  mon('ca_chua', { loai: 'nguyen_lieu', khauPhan: '1 quả', kcal: 22, proteinG: 1.1, carbG: 4.8, fatG: 0.2 }),
  mon('nuoc_mam', { loai: 'nguyen_lieu', khauPhan: '1 muỗng canh', kcal: 6, proteinG: 1, carbG: 0.5, fatG: 0 }),
]
const nl = (ds: [string, number][]) => ds.map(([monId, luong]) => ({ monId, luong }))

describe('dinhDuongTuNguyenLieu', () => {
  it('2 trứng + 1 chén cơm, tính tay: 2×78 + 200 = 356 kcal', () => {
    const kq = dinhDuongTuNguyenLieu(
      nl([
        ['trung', 2],
        ['com', 1],
      ]),
      bang,
    )
    // protein 2×6,3 + 4 = 16,6; carb 2×0,6 + 44 = 45,2; fat 2×5,3 + 0,4 = 11
    expect(kq.dd).toEqual({ kcal: 356, proteinG: 16.6, carbG: 45.2, fatG: 11 })
    expect(kq.khongTinh).toEqual([])
  })
  it('lượng lẻ: 1,5 quả cà chua = 33 kcal', () => {
    expect(dinhDuongTuNguyenLieu(nl([['ca_chua', 1.5]]), bang).dd).toEqual({
      kcal: 33,
      proteinG: 1.7,
      carbG: 7.2,
      fatG: 0.3,
    })
  })
  it('lượng 0 (chỉ cần có) không cộng, ghi vào khongTinh', () => {
    const kq = dinhDuongTuNguyenLieu(
      nl([
        ['trung', 1],
        ['nuoc_mam', 0],
      ]),
      bang,
    )
    expect(kq.dd.kcal).toBe(78)
    expect(kq.khongTinh).toEqual(['nuoc_mam'])
  })
  it('nguyên liệu không có trong bảng: bỏ qua, báo trong khongCoTrongBang', () => {
    const kq = dinhDuongTuNguyenLieu(
      nl([
        ['trung', 1],
        ['ga', 300],
      ]),
      new Map(bang.map((m) => [m.id, m])),
    )
    expect(kq.dd.kcal).toBe(78)
    expect(kq.khongCoTrongBang).toEqual(['ga'])
  })
  it('công thức rỗng: tất cả bằng 0', () => {
    expect(dinhDuongTuNguyenLieu([], bang).dd).toEqual({ kcal: 0, proteinG: 0, carbG: 0, fatG: 0 })
  })
})
