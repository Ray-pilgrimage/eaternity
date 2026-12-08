import { describe, expect, it } from 'vitest'
import { taoAIGia } from './aiGia'
import { monMau } from './monMau'

describe('AI giả', () => {
  it('trả 3 món, xếp theo độ tự tin, món có id đều tồn tại', async () => {
    const kq = await taoAIGia({ choMs: 0 }).nhanDienMon(new Blob(['abc']))
    expect(kq.ok).toBe(true)
    if (!kq.ok) return
    expect(kq.duLieu).toHaveLength(3)
    const tuTin = kq.duLieu.map((m) => m.doTuTin)
    expect(tuTin).toEqual([...tuTin].sort((x, y) => y - x))
    for (const m of kq.duLieu) {
      if (m.monId) expect(monMau.some((x) => x.id === m.monId)).toBe(true)
      else expect(m.uocTinh).not.toBeNull()
    }
  })
  it('cùng ảnh ra cùng kết quả', async () => {
    const ai = taoAIGia({ choMs: 0 })
    const anh = new Blob(['ảnh giống nhau'])
    expect(await ai.nhanDienMon(anh)).toEqual(await ai.nhanDienMon(anh))
  })
  it('không có món thì báo lỗi dễ hiểu, không ném lỗi', async () => {
    const kq = await taoAIGia({ mon: [], choMs: 0 }).nhanDienMon(new Blob(['x']))
    expect(kq.ok).toBe(false)
  })
})

describe('AI giả: ước tính từ chữ', () => {
  it('trả đúng số phần và thứ tự, dùng đơn vị người dùng gõ', async () => {
    const kq = await taoAIGia({ choMs: 0 }).uocTinh([
      { ten: 'trứng chiên', donVi: null },
      { ten: 'cơm', donVi: 'chén' },
      { ten: 'món gì đó lạ', donVi: null },
    ])
    expect(kq.ok).toBe(true)
    if (!kq.ok) return
    expect(kq.duLieu.map((m) => [m.ten, m.khauPhan, m.dinhDuong.kcal])).toEqual([
      ['Trứng chiên', '1 quả', 90],
      ['Cơm', '1 chén', 200],
      ['Món gì đó lạ', '1 phần', 300],
    ])
  })
})
