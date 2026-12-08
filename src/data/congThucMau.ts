// DỮ LIỆU GIẢ: công thức tự nấu để dựng màn Gợi ý món, Kho, Đi chợ trước khi có bảng recipes của B.
// Lượng nguyên liệu theo đơn vị trong khau_phan của dòng nguyên liệu (quả, gói, miếng, bó, 100 g).

import type { CongThuc, NguyenLieuCongThuc } from '../types'

const nl = (ds: [string, number][]): NguyenLieuCongThuc[] => ds.map(([monId, luong]) => ({ monId, luong }))

export const congThucMau: CongThuc[] = [
  {
    id: 'ct-trung-chien-ca-chua',
    ten: 'Trứng chiên cà chua + cơm',
    monId: 'mau-trung-chien-ca-chua',
    kcal: 450, proteinG: 16, carbG: 60, fatG: 15,
    loaiDam: 'trung', soPhut: 15, nguon: 'nhom',
    cacBuoc: ['Cà chua cắt múi, xào mềm', 'Đổ trứng đã đánh vào, đảo đến khi chín', 'Nêm nhẹ, ăn với cơm'],
    nguyenLieu: nl([['nl-trung', 2], ['nl-ca-chua', 2], ['nl-com', 0], ['nl-nuoc-mam', 0]]),
  },
  {
    id: 'ct-mi-nau-trung',
    ten: 'Mì gói nấu trứng',
    monId: 'mau-mi-nau-trung',
    kcal: 430, proteinG: 13, carbG: 52, fatG: 19,
    loaiDam: 'trung', soPhut: 10, nguon: 'nhom',
    cacBuoc: ['Đun 400 ml nước sôi', 'Cho mì và gia vị, 2 phút', 'Đập trứng vào, khuấy nhẹ, tắt bếp'],
    nguyenLieu: nl([['nl-mi-goi', 1], ['nl-trung', 1]]),
  },
  {
    id: 'ct-dau-hu-sot-ca',
    ten: 'Đậu hũ sốt cà + rau muống luộc + cơm',
    monId: 'mau-dau-hu-sot-ca',
    kcal: 480, proteinG: 18, carbG: 70, fatG: 12,
    loaiDam: 'chay', soPhut: 20, nguon: 'nhom',
    cacBuoc: ['Đậu hũ cắt miếng, chiên vàng', 'Xào cà chua thành sốt, cho đậu vào rim 3 phút', 'Luộc rau muống, ăn với cơm'],
    nguyenLieu: nl([['nl-dau-hu', 2], ['nl-ca-chua', 1], ['nl-rau-muong', 1], ['nl-com', 0], ['nl-nuoc-mam', 0]]),
  },
  {
    id: 'ct-uc-ga-ap-chao',
    ten: 'Ức gà áp chảo + rau muống + cơm',
    monId: 'mau-uc-ga-ap-chao',
    kcal: 560, proteinG: 42, carbG: 55, fatG: 14,
    loaiDam: 'ga', soPhut: 25, nguon: 'nhom',
    cacBuoc: ['Ức gà ướp muối tiêu 10 phút', 'Áp chảo mỗi mặt 5 phút', 'Luộc rau muống, ăn với cơm'],
    nguyenLieu: nl([['nl-uc-ga', 2], ['nl-rau-muong', 1], ['nl-com', 0], ['nl-nuoc-mam', 0]]),
  },
]
