import { describe, expect, it } from 'vitest'
import { monMau } from '../data/monMau'
import type { DinhDuong, MonAn } from '../types'
import type { LuaChonGoiY } from './goiYMon'
import { chonMon, SO_MON_TOI_DA, type DauVaoGoiY } from './mealPicker'

const trua40k: LuaChonGoiY = { bua: 'trua', nganSach: 40_000, cachAn: 'tat_ca' }
const chuaAn: DinhDuong = { kcal: 2000, proteinG: 80, carbG: 250, fatG: 60 }
const goi = (p: Partial<DauVaoGoiY> = {}) =>
  chonMon({ mon: monMau, luaChon: trua40k, cheDoAn: 'binh_thuong', conLai: chuaAn, ...p })

describe('chonMon: lọc', () => {
  it('ngân sách 40.000 đ: 3–5 món, không món nào trên 40.000 đ', () => {
    const kq = goi()
    expect(kq.length).toBeGreaterThanOrEqual(3)
    expect(kq.length).toBeLessThanOrEqual(SO_MON_TOI_DA)
    for (const { mon } of kq) expect(mon.giaVnd).toBeLessThanOrEqual(40_000)
  })

  it('ăn chay chỉ ra món có nhãn chay', () => {
    const kq = goi({ cheDoAn: 'chay' })
    expect(kq.length).toBeGreaterThan(0)
    for (const { mon } of kq) expect(mon.nhan).toContain('chay')
  })

  it('"Tự nấu" chỉ ra món tự nấu', () => {
    const kq = goi({ luaChon: { ...trua40k, cachAn: 'tu_nau' } })
    expect(kq.length).toBeGreaterThan(0)
    for (const { mon } of kq) expect(mon.khuVuc).toBe('tu_nau')
  })

  it('bữa chính không gợi ý đồ uống, bữa phụ thì có', () => {
    const anNgoai30k: LuaChonGoiY = { bua: 'trua', nganSach: 30_000, cachAn: 'an_ngoai' }
    const ten = (bua: LuaChonGoiY['bua']) => goi({ luaChon: { ...anNgoai30k, bua } }).map((g) => g.mon.ten)
    expect(ten('trua')).not.toContain('Trà sữa trân châu')
    expect(ten('phu')).toContain('Trà sữa trân châu')
  })

  it('bỏ món chưa có giá và dòng nguyên liệu', () => {
    const khongGia: MonAn = { ...monMau[0], id: 'x1', giaVnd: null }
    const nguyenLieu: MonAn = { ...monMau[0], id: 'x2', loai: 'nguyen_lieu', giaVnd: 5_000 }
    const ids = goi({ mon: [khongGia, nguyenLieu] }).map((g) => g.mon.id)
    expect(ids).toEqual([])
  })

  it('ngân sách quá thấp thì trả danh sách rỗng', () => {
    expect(goi({ luaChon: { ...trua40k, nganSach: 5_000 } })).toEqual([])
  })
})

describe('chonMon: chấm điểm và lý do', () => {
  it('còn thiếu nhiều protein: món nhiều protein nhất trong ngân sách lên đầu, có lý do protein', () => {
    const [dau] = goi()
    expect(dau.mon.ten).toBe('Cơm tấm sườn')
    expect(dau.lyDo[0]).toContain('protein')
    expect(dau.lyDo.at(-1)).toBe('40.000 đ, trong ngân sách 40.000 đ')
  })

  it('đã ăn đủ kcal: món nhẹ nhất lên đầu và có cảnh báo vượt', () => {
    const daDu: DinhDuong = { kcal: -100, proteinG: 0, carbG: 0, fatG: 0 }
    const [dau] = goi({ conLai: daDu })
    expect(dau.mon.ten).toBe('Sữa chua không đường')
    expect(dau.lyDo).toContain('Ăn món này sẽ vượt mục tiêu kcal hôm nay')
  })

  it('chưa có hồ sơ vẫn gợi ý, ưu tiên món nhiều protein', () => {
    const kq = goi({ conLai: null })
    expect(kq[0].mon.ten).toBe('Cơm tấm sườn')
    expect(kq[0].lyDo).toContain('Nhiều protein')
  })
})
