import { describe, expect, it } from 'vitest'
import { troLyGia } from '../data/troLyGia'
import { tapCoSan } from './kho'
import { ct, HOM, lo, mon } from './khoTest.fixture'
import { SO_UNG_VIEN, duongDanBoLoc, kiemTraTraLoi, laCauYTe, lapBoiCanh, tongCaNgay, type DauVaoBoiCanh } from './troLy'

const monAn = [
  mon('com_ga', { ten: 'Cơm gà', kcal: 700, proteinG: 35, dangMon: 'com' }),
  mon('pho_bo', { ten: 'Phở bò', kcal: 450, proteinG: 25, dangMon: 'nuoc' }),
  mon('trung', { ten: 'Trứng', loai: 'nguyen_lieu' }),
  mon('ca_chua', { ten: 'Cà chua', loai: 'nguyen_lieu' }),
  mon('com', { ten: 'Cơm', loai: 'nguyen_lieu', nhom: 'co_san' }),
]
const congThuc = [ct('r_trung', 'Trứng chiên cà chua', [['trung', 2], ['ca_chua', 1], ['com', 0]], [520, 20])]
const dauVao: DauVaoBoiCanh = {
  monAn,
  congThuc,
  lo: [lo('a', 'trung', 4, HOM), lo('b', 'ca_chua', 2, '2026-12-20')],
  coSan: tapCoSan(monAn),
  ngay: HOM,
  mucTieuNgay: { kcal: 2000, proteinG: 80, carbG: 250, fatG: 60 },
  daAn: { kcal: 400, proteinG: 15, carbG: 50, fatG: 10 },
  buaDaGhi: ['sang'],
  tenMon: new Map(monAn.map((m) => [m.id, m.ten])),
}

describe('laCauYTe', () => {
  it('chặn câu về bệnh, thuốc, thai kỳ (cả không dấu)', () => {
    expect(laCauYTe('Mình bị tiểu đường ăn gì')).toBe(true)
    expect(laCauYTe('dang mang thai nen an gi')).toBe(true)
    expect(laCauYTe('uống thuốc giảm cân được không')).toBe(true)
  })
  it('không chặn câu thường, kể cả chữ "thuộc"', () => {
    expect(laCauYTe('Trưa nay ăn gì, món thuộc loại nước')).toBe(false)
    expect(laCauYTe('bụng đã đầy rồi')).toBe(false)
  })
})

describe('lapBoiCanh', () => {
  const { boiCanh, goiY } = lapBoiCanh(dauVao)
  it('chỉ có ứng viên cho bữa chưa ghi, tối đa SO_UNG_VIEN món', () => {
    expect(Object.keys(boiCanh.ung_vien)).toEqual(['trua', 'toi', 'phu'])
    for (const ds of Object.values(boiCanh.ung_vien)) expect(ds!.length).toBeLessThanOrEqual(SO_UNG_VIEN)
  })
  it('id có tiền tố, công thức ghi đồ sắp hết hạn', () => {
    const trua = boiCanh.ung_vien.trua!
    expect(trua.map((u) => u.id).sort()).toEqual(['ct:r_trung', 'm:com_ga', 'm:pho_bo'])
    const r = trua.find((u) => u.id === 'ct:r_trung')!
    expect(r).toMatchObject({ kieu: 'tu_nau', thieu: [], dung_do_sap_het: ['Trứng'] })
    expect(goiY.has('trua|ct:r_trung')).toBe(true)
  })
  it('kho_sap_het: lô còn ≤ 3 ngày, có tên', () => {
    expect(boiCanh.kho_sap_het).toEqual([{ ten: 'Trứng', con_ngay: 0 }])
  })
})

describe('kiemTraTraLoi', () => {
  const { boiCanh } = lapBoiCanh(dauVao)
  it('bỏ món ngoài danh sách, bữa không hợp lệ, bữa trùng', () => {
    const r = kiemTraTraLoi(
      {
        loi_nhan: 'Thực đơn',
        thuc_don: [
          { bua: 'trua', mon_id: 'm:pho_bo', ly_do: 'món nước' },
          { bua: 'trua', mon_id: 'm:com_ga' },
          { bua: 'toi', mon_id: 'm:bun_dau_tu_che' },
          { bua: 'sang', mon_id: 'm:pho_bo' },
          { bua: 'khuya', mon_id: 'm:pho_bo' },
        ],
      },
      boiCanh,
    )
    expect(r?.thuc_don).toEqual([{ bua: 'trua', mon_id: 'm:pho_bo', ly_do: 'món nước' }])
  })
  it('thiếu loi_nhan hoặc không phải object: null', () => {
    expect(kiemTraTraLoi({ thuc_don: [] }, boiCanh)).toBeNull()
    expect(kiemTraTraLoi('xin chào', boiCanh)).toBeNull()
  })
  it('bo_loc: giữ giá trị hợp lệ, bỏ giá trị lạ', () => {
    const r = kiemTraTraLoi(
      { loi_nhan: 'ok', bo_loc: { bua: 'trua', cach_an: 'bay', dang_mon: ['nuoc', 'lau'], dinh_duong: ['itbeo'], nau_tu_kho: 'co' } },
      boiCanh,
    )
    expect(r?.bo_loc).toEqual({ bua: 'trua', cach_an: 'tat_ca', dang_mon: ['nuoc'], dinh_duong: ['itbeo'], sap_xep: [], nau_tu_kho: false })
  })
})

describe('tongCaNgay và duongDanBoLoc', () => {
  it('tổng = đã ăn + món trong thực đơn (số từ bảng món)', () => {
    const { goiY } = lapBoiCanh(dauVao)
    const t = tongCaNgay(dauVao.daAn, [{ bua: 'trua', mon_id: 'm:pho_bo', ly_do: '' }], goiY)
    expect(t.kcal).toBe(850)
    expect(t.proteinG).toBe(40)
  })
  it('link bộ lọc', () => {
    expect(
      duongDanBoLoc({ bua: 'trua', cach_an: 'tu_nau', dang_mon: ['nuoc'], dinh_duong: [], sap_xep: [], nau_tu_kho: true }),
    ).toBe('/goi-y-mon?bua=trua&cachAn=tu_nau&kho=1&dangMon=nuoc')
  })
})

describe('troLyGia (AI giả)', () => {
  const { boiCanh } = lapBoiCanh(dauVao)
  it('chưa biết ăn ngoài hay tự nấu: hỏi lại, chưa ra thực đơn', () => {
    const r = troLyGia({ cau: 'lên thực đơn hôm nay', lich_su: [], boi_canh: boiCanh })
    expect(r.hoi_lai).toBeTruthy()
    expect(r.thuc_don).toEqual([])
  })
  it('kết quả luôn qua được kiemTraTraLoi, món đúng ý', () => {
    const r = troLyGia({ cau: 'ăn ngoài, thèm phở bò', lich_su: [], boi_canh: boiCanh })
    const sach = kiemTraTraLoi(r, boiCanh)!
    expect(sach.thuc_don.length).toBe(r.thuc_don.length)
    expect(sach.thuc_don[0]).toMatchObject({ bua: 'trua', mon_id: 'm:pho_bo' })
  })
  it('không lặp món giữa các bữa', () => {
    const r = troLyGia({ cau: 'gì cũng được', lich_su: [], boi_canh: boiCanh })
    const ids = r.thuc_don.map((m) => m.mon_id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
