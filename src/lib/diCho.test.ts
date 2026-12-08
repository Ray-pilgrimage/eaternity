import { describe, expect, it } from 'vitest'
import type { MucThucDon } from '../types'
import { lapDanhSachDiCho } from './diCho'
import { ct, HOM, lo } from './khoTest.fixture'

const r1 = ct('r1', 'Trứng chiên cà chua', [['trung', 2], ['ca_chua', 2], ['com', 0], ['nuoc_mam', 0]])
const r2 = ct('r2', 'Mì nấu trứng', [['mi_goi', 1], ['trung', 2]])
const ds = new Map([r1, r2].map((c) => [c.id, c]))
const coSan = new Set(['com'])
const muc = (id: string, ngay: string, bua: MucThucDon['bua'], congThucId: string | null): MucThucDon => ({
  id,
  ngay,
  bua,
  congThucId,
  monId: congThucId ? null : 'pho',
})

describe('lapDanhSachDiCho', () => {
  it('món trước giữ đồ trong Kho, món sau thiếu phần còn lại; gộp theo nguyên liệu', () => {
    const kq = lapDanhSachDiCho(
      [muc('p2', '2026-12-09', 'sang', 'r2'), muc('p1', HOM, 'toi', 'r1'), muc('p3', HOM, 'trua', null)],
      ds,
      [lo('a', 'trung', 3, '2026-12-20'), lo('b', 'nuoc_mam', 1, '2027-06-01')],
      coSan,
    )
    // r1 (hôm nay tối) dùng 2 trứng; r2 (mai sáng) còn 1 trứng → thiếu 1
    expect(kq.thieuTheoMon).toEqual({
      p1: [{ monId: 'ca_chua', luong: 2 }],
      p2: [
        { monId: 'mi_goi', luong: 1 },
        { monId: 'trung', luong: 1 },
      ],
    })
    expect(kq.canMua).toEqual([
      { monId: 'ca_chua', luong: 2, choMon: ['Trứng chiên cà chua'] },
      { monId: 'mi_goi', luong: 1, choMon: ['Mì nấu trứng'] },
      { monId: 'trung', luong: 1, choMon: ['Mì nấu trứng'] },
    ])
  })
  it('lô hết hạn trước ngày nấu không được tính; đồ "chỉ cần có" mà thiếu thì ghi lượng 0', () => {
    const kq = lapDanhSachDiCho([muc('p1', '2026-12-12', 'toi', 'r1')], ds, [lo('a', 'trung', 5, '2026-12-10')], coSan)
    expect(kq.canMua).toEqual([
      { monId: 'trung', luong: 2, choMon: ['Trứng chiên cà chua'] },
      { monId: 'ca_chua', luong: 2, choMon: ['Trứng chiên cà chua'] },
      { monId: 'nuoc_mam', luong: 0, choMon: ['Trứng chiên cà chua'] },
    ])
  })
  it('chỉ có món ăn ngoài thì không cần mua gì', () => {
    expect(lapDanhSachDiCho([muc('p', HOM, 'trua', null)], ds, [], coSan)).toEqual({ canMua: [], thieuTheoMon: {} })
  })
})
