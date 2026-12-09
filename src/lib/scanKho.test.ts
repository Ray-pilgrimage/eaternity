import { describe, expect, it } from 'vitest'
import viDu from '../../supabase/functions/scan-kho/vi-du.json'
import { kiemTraKetQuaKho } from './scanKho'

const bang = new Map([
  ['Trứng gà', 'n1'],
  ['Thịt ba rọi', 'n2'],
  ['Cà chua', 'n3'],
  ['Thịt heo', 'n4'],
  ['Mì gói', 'n5'],
  ['Bắp cải', 'n6'],
])

describe('kiemTraKetQuaKho', () => {
  it('hóa đơn: dòng khớp lấy mã và số lượng; thực phẩm ngoài danh sách và dòng mờ giữ lại để chọn tay', () => {
    expect(kiemTraKetQuaKho(viDu.hoa_don, bang)).toEqual([
      { chuGoc: 'TRUNG GA HOP 10', monId: 'n1', soLuong: 10, doTuTin: 0.92 },
      { chuGoc: 'THIT BA ROI 0.52KG', monId: 'n2', soLuong: 5.2, doTuTin: 0.9 },
      { chuGoc: 'CA CHUA 1KG', monId: 'n3', soLuong: 10, doTuTin: 0.8 },
      { chuGoc: 'XUC XICH TIET TRUNG 5C', monId: null, soLuong: null, doTuTin: 0.85 },
      { chuGoc: 'RAU ... 0.3', monId: null, soLuong: null, doTuTin: 0 },
    ])
  })

  it('ảnh đồ mới mua và kiểm kê: cùng định dạng', () => {
    expect(kiemTraKetQuaKho(viDu.anh_do_moi, bang)!.map((d) => [d.monId, d.soLuong])).toEqual([
      ['n1', 10],
      ['n4', 3],
      ['n5', 2],
    ])
    expect(kiemTraKetQuaKho(viDu.kiem_ke, bang)!.map((d) => [d.monId, d.soLuong])).toEqual([
      ['n1', 4],
      ['n6', 5],
    ])
  })

  it('không đọc được: danh sách rỗng', () => {
    expect(kiemTraKetQuaKho(viDu.khong_doc_duoc, bang)).toEqual([])
  })

  it('tên ngoài bảng thì bỏ số lượng; số lượng sai thành null, làm tròn 1 chữ số; kẹp độ tự tin', () => {
    const kq = kiemTraKetQuaKho(
      {
        doc_duoc: true,
        dong: [
          { chu_goc: 'Ba chỉ bò 300g', ten: 'Ba chỉ bò', so_luong: 3, do_tu_tin: 0.7 },
          { chu_goc: 'Trứng', ten: 'Trứng gà', so_luong: '10', do_tu_tin: 1.5 },
          { chu_goc: 'Thịt ba rọi', ten: 'Thịt ba rọi', so_luong: 3.14, do_tu_tin: -0.2 },
          { chu_goc: 'Cà chua', ten: 'Cà chua', so_luong: -2, do_tu_tin: 0.6 },
          { chu_goc: 'Mì gói', ten: 'Mì gói', so_luong: 0.01, do_tu_tin: 0.6 },
        ],
      },
      bang,
    )
    expect(kq).toEqual([
      { chuGoc: 'Ba chỉ bò 300g', monId: null, soLuong: null, doTuTin: 0.7 },
      { chuGoc: 'Trứng', monId: 'n1', soLuong: null, doTuTin: 1 },
      { chuGoc: 'Thịt ba rọi', monId: 'n2', soLuong: 3.1, doTuTin: 0 },
      { chuGoc: 'Cà chua', monId: 'n3', soLuong: null, doTuTin: 0.6 },
      { chuGoc: 'Mì gói', monId: 'n5', soLuong: null, doTuTin: 0.6 },
    ])
  })

  it('thiếu chữ gốc: dùng tên nếu khớp, bỏ dòng nếu không có gì; không cộng dòng trùng', () => {
    const kq = kiemTraKetQuaKho(
      {
        doc_duoc: true,
        dong: [
          { ten: 'Trứng gà', so_luong: 6, do_tu_tin: 0.9 },
          { chu_goc: '  ', ten: null, so_luong: null, do_tu_tin: 0 },
          null,
          { chu_goc: 'TRUNG GA', ten: 'Trứng gà', so_luong: 4, do_tu_tin: 0.9 },
        ],
      },
      bang,
    )!
    expect(kq.map((d) => [d.chuGoc, d.soLuong])).toEqual([
      ['Trứng gà', 6],
      ['TRUNG GA', 4],
    ])
  })

  it('sai định dạng thì null', () => {
    expect(kiemTraKetQuaKho(null, bang)).toBeNull()
    expect(kiemTraKetQuaKho({ doc_duoc: true }, bang)).toBeNull()
    expect(kiemTraKetQuaKho([], bang)).toBeNull()
  })
})
