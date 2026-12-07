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
