import { describe, expect, it } from 'vitest'
import viDu from '../../supabase/functions/scan-menu/vi-du.json'
import { kiemTraKetQuaMenu } from './scanMenu'

const bang = new Map([
  ['Phở bò tái nạm', 'f1'],
  ['Phở gà', 'f2'],
  ['Gỏi cuốn tôm thịt', 'f3'],
  ['Bún bò Huế', 'f4'],
])

describe('kiemTraKetQuaMenu', () => {
  it('ví dụ menu quán phở: món khớp lấy mã món, món lạ giữ số ước tính, giữ thứ tự menu', () => {
    expect(kiemTraKetQuaMenu(viDu.menu_quan_pho, bang)).toEqual([
      { ten: 'Phở tái nạm (tô nhỏ)', gia: 40000, monId: 'f1', uocTinh: null },
      { ten: 'Phở gà', gia: 40000, monId: 'f2', uocTinh: null },
      { ten: 'Gỏi cuốn tôm thịt (2 cuốn)', gia: 20000, monId: 'f3', uocTinh: null },
      { ten: 'Quẩy', gia: 5000, monId: null, uocTinh: { kcal: 150, proteinG: 2.5, carbG: 17, fatG: 8 } },
      { ten: 'Trà tắc', gia: null, monId: null, uocTinh: { kcal: 120, proteinG: 0, carbG: 30, fatG: 0 } },
    ])
  })

  it('không phải menu: danh sách rỗng', () => {
    expect(kiemTraKetQuaMenu(viDu.khong_phai_menu, bang)).toEqual([])
  })

  it('AI quên ten_trong_danh_sach nhưng ten_mon trùng bảng: vẫn khớp, bỏ số AI', () => {
    const kq = kiemTraKetQuaMenu(
      {
        la_menu: true,
        mon: [
          {
            ten_mon: 'Bún bò Huế',
            gia: 45000,
            ten_trong_danh_sach: null,
            uoc_tinh: { khau_phan: '1 tô', kcal: 550, protein_g: 30, carb_g: 60, fat_g: 20 },
          },
        ],
      },
      bang,
    )
    expect(kq).toEqual([{ ten: 'Bún bò Huế', gia: 45000, monId: 'f4', uocTinh: null }])
  })

  it('tên khớp không có trong bảng và thiếu hoặc sai số ước tính thì bỏ món', () => {
    const kq = kiemTraKetQuaMenu(
      {
        la_menu: true,
        mon: [
          { ten_mon: 'Phở đặc biệt', gia: 60000, ten_trong_danh_sach: 'Phở bò đặc biệt', uoc_tinh: null },
          {
            ten_mon: 'Bánh cuốn',
            gia: 30000,
            ten_trong_danh_sach: null,
            uoc_tinh: { khau_phan: '1 dĩa', kcal: 0, protein_g: 10, carb_g: 50, fat_g: 8 },
          },
          { ten_mon: 'Phở gà', gia: 40000, ten_trong_danh_sach: 'Phở gà', uoc_tinh: null },
        ],
      },
      bang,
    )
    expect(kq).toEqual([{ ten: 'Phở gà', gia: 40000, monId: 'f2', uocTinh: null }])
  })

  it('giá sai thành null; bỏ tên trống và tên trùng', () => {
    const mon = (ten_mon: unknown, gia: unknown) => ({ ten_mon, gia, ten_trong_danh_sach: 'Phở gà', uoc_tinh: null })
    const kq = kiemTraKetQuaMenu(
      { la_menu: true, mon: [mon('Phở gà', '40k'), mon('  ', 1), mon('Phở gà', 40000), mon('Phở gà tô lớn', -5), mon('Phở gà tô nhỏ', 35000.5)] },
      bang,
    )!
    expect(kq.map((m) => [m.ten, m.gia])).toEqual([
      ['Phở gà', null],
      ['Phở gà tô lớn', null],
      ['Phở gà tô nhỏ', null],
    ])
  })

  it('sai định dạng thì null', () => {
    expect(kiemTraKetQuaMenu(null, bang)).toBeNull()
    expect(kiemTraKetQuaMenu({ la_menu: true }, bang)).toBeNull()
    expect(kiemTraKetQuaMenu([], bang)).toBeNull()
  })
})
