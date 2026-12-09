import { describe, expect, it } from 'vitest'
import viDu from '../../supabase/functions/scan-food/vi-du.json'
import { kiemTraKetQuaScan } from './scanFood'

const bang = new Map([
  ['Cơm tấm sườn', 'f1'],
  ['Cơm tấm sườn bì chả', 'f2'],
  ['Cơm gà', 'f3'],
  ['Bánh mì thịt', 'f4'],
])

describe('kiemTraKetQuaScan', () => {
  it('món trong bảng: lấy mã món, không lấy số AI', () => {
    expect(kiemTraKetQuaScan(viDu.trong_danh_sach, bang)).toEqual([
      { ten: 'Cơm tấm sườn', monId: 'f1', doTuTin: 0.86, uocTinh: null },
      { ten: 'Cơm tấm sườn bì chả', monId: 'f2', doTuTin: 0.4, uocTinh: null },
      { ten: 'Cơm gà', monId: 'f3', doTuTin: 0.12, uocTinh: null },
    ])
  })
  it('món lạ: giữ số ước tính', () => {
    expect(kiemTraKetQuaScan(viDu.ngoai_danh_sach, bang)![0]).toEqual({
      ten: 'Bánh xèo',
      monId: null,
      doTuTin: 0.78,
      uocTinh: { kcal: 400, proteinG: 12, carbG: 40, fatG: 21.5 },
    })
  })
  it('không phải đồ ăn: danh sách rỗng', () => {
    expect(kiemTraKetQuaScan(viDu.khong_phai_do_an, bang)).toEqual([])
  })
  it('tên ngoài bảng mà thiếu hoặc sai số ước tính thì bỏ; AI ghi sai trong_danh_sach vẫn tra theo tên', () => {
    const kq = kiemTraKetQuaScan(
      {
        la_do_an: true,
        mon: [
          { ten_mon: 'Lẩu thái', trong_danh_sach: true, do_tu_tin: 0.9, uoc_tinh: null },
          {
            ten_mon: 'Bún riêu',
            trong_danh_sach: false,
            do_tu_tin: 0.5,
            uoc_tinh: { kcal: -5, protein_g: 1, carb_g: 1, fat_g: 1 },
          },
          {
            ten_mon: 'Cơm gà',
            trong_danh_sach: false,
            do_tu_tin: 0.3,
            uoc_tinh: { kcal: 600, protein_g: 30, carb_g: 70, fat_g: 20 },
          },
        ],
      },
      bang,
    )
    expect(kq).toEqual([{ ten: 'Cơm gà', monId: 'f3', doTuTin: 0.3, uocTinh: null }])
  })
  it('xếp lại theo độ tự tin, kẹp về 0–1, bỏ trùng, tối đa 3', () => {
    const mon = (ten_mon: string, do_tu_tin: number) => ({ ten_mon, trong_danh_sach: true, do_tu_tin, uoc_tinh: null })
    const kq = kiemTraKetQuaScan(
      {
        la_do_an: true,
        mon: [
          mon('Cơm gà', 0.2),
          mon('Cơm tấm sườn', 1.4),
          mon('Cơm gà', 0.9),
          mon('Bánh mì thịt', 0.5),
          mon('Cơm tấm sườn bì chả', -1),
        ],
      },
      bang,
    )!
    expect(kq.map((m) => [m.monId, m.doTuTin])).toEqual([
      ['f1', 1],
      ['f4', 0.5],
      ['f3', 0.2],
    ])
  })
  it('sai định dạng thì null', () => {
    expect(kiemTraKetQuaScan(null, bang)).toBeNull()
    expect(kiemTraKetQuaScan({ la_do_an: true }, bang)).toBeNull()
    expect(kiemTraKetQuaScan([], bang)).toBeNull()
  })
})
