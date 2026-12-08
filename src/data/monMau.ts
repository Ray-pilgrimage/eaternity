// DỮ LIỆU GIẢ để dựng và thử giao diện trước khi có bảng món thật của D.
// Số dinh dưỡng chỉ là ước lượng thô, CHƯA kiểm nguồn: không dùng cho pitch hay báo cáo.
// Khi B nạp foods.csv lên Supabase, app đọc bảng thật và file này chỉ còn dùng cho test.

import type { MonAn } from '../types'

const NGUON = 'dữ liệu mẫu, chưa kiểm nguồn'

type Dong = Omit<MonAn, 'loai' | 'nguon' | 'laUocTinh' | 'nguyenLieu'> & Partial<Pick<MonAn, 'loai' | 'nguyenLieu'>>

const dong = (m: Dong): MonAn => ({ loai: 'mon_an', nguyenLieu: [], nguon: NGUON, laUocTinh: false, ...m })
const nl = (m: Omit<Dong, 'khuVuc' | 'nhan'>): MonAn => dong({ khuVuc: 'tu_nau', nhan: [], loai: 'nguyen_lieu', ...m })

export const monMau: MonAn[] = [
  // Ăn ngoài
  dong({ id: 'mau-com-tam-suon', dangMon: 'com', ten: 'Cơm tấm sườn', khauPhan: '1 dĩa', khauPhanG: 400, kcal: 620, proteinG: 30, carbG: 80, fatG: 20, khuVuc: 'an_ngoai', nhan: ['nhieu_dam'] }),
  dong({ id: 'mau-com-ga-xe', dangMon: 'com', ten: 'Cơm gà xé', khauPhan: '1 dĩa', khauPhanG: 350, kcal: 480, proteinG: 28, carbG: 60, fatG: 12, khuVuc: 'an_ngoai', nhan: ['nhieu_dam', 'it_dau_mo'] }),
  dong({ id: 'mau-pho-bo', dangMon: 'nuoc', ten: 'Phở bò', khauPhan: '1 tô', khauPhanG: 500, kcal: 450, proteinG: 25, carbG: 60, fatG: 10, khuVuc: 'an_ngoai', nhan: ['nhieu_dam'] }),
  dong({ id: 'mau-bun-bo', dangMon: 'nuoc', ten: 'Bún bò Huế', khauPhan: '1 tô', khauPhanG: 500, kcal: 500, proteinG: 26, carbG: 60, fatG: 16, khuVuc: 'an_ngoai', nhan: [] }),
  dong({ id: 'mau-banh-mi-thit', dangMon: 'banh', ten: 'Bánh mì thịt', khauPhan: '1 ổ', khauPhanG: 200, kcal: 420, proteinG: 18, carbG: 50, fatG: 16, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),
  dong({ id: 'mau-xoi-ga', dangMon: 'com', ten: 'Xôi gà', khauPhan: '1 gói', khauPhanG: 250, kcal: 480, proteinG: 20, carbG: 70, fatG: 13, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),
  dong({ id: 'mau-com-chay', dangMon: 'com', ten: 'Cơm chay thập cẩm', khauPhan: '1 dĩa', khauPhanG: 400, kcal: 520, proteinG: 16, carbG: 80, fatG: 14, khuVuc: 'an_ngoai', nhan: ['chay', 'nhieu_rau'] }),
  dong({ id: 'mau-tra-sua', dangMon: 'uong', ten: 'Trà sữa trân châu', khauPhan: '1 ly 500 ml', khauPhanG: 500, kcal: 350, proteinG: 3, carbG: 60, fatG: 10, khuVuc: 'an_ngoai', nhan: ['do_uong', 'nhieu_duong'] }),
  dong({ id: 'mau-goi-ga', dangMon: 'nhe', ten: 'Gỏi gà xé phay', khauPhan: '1 dĩa', khauPhanG: 300, kcal: 320, proteinG: 30, carbG: 20, fatG: 10, khuVuc: 'an_ngoai', nhan: ['nhieu_dam', 'nhieu_rau', 'it_dau_mo'] }),
  dong({ id: 'mau-com-ca-hap', dangMon: 'com', ten: 'Cơm cá basa hấp (ít cơm)', khauPhan: '1 phần', khauPhanG: 350, kcal: 390, proteinG: 28, carbG: 45, fatG: 9, khuVuc: 'an_ngoai', nhan: ['nhieu_dam', 'it_dau_mo'] }),
  dong({ id: 'mau-sua-chua', dangMon: 'nhe', ten: 'Sữa chua không đường', khauPhan: '1 hộp', khauPhanG: 100, kcal: 70, proteinG: 4, carbG: 6, fatG: 3, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),

  // Tự nấu
  dong({ id: 'mau-trung-chien-ca-chua', dangMon: 'com', ten: 'Trứng chiên cà chua + cơm', khauPhan: '1 phần', khauPhanG: 350, kcal: 450, proteinG: 16, carbG: 60, fatG: 15, khuVuc: 'tu_nau', nhan: [], nguyenLieu: ['Trứng gà', 'Cà chua', 'Cơm trắng'] }),
  dong({ id: 'mau-mi-nau-trung', dangMon: 'nuoc', ten: 'Mì gói nấu trứng', khauPhan: '1 tô', khauPhanG: 400, kcal: 430, proteinG: 13, carbG: 52, fatG: 19, khuVuc: 'tu_nau', nhan: [], nguyenLieu: ['Mì gói', 'Trứng gà'] }),
  dong({ id: 'mau-dau-hu-sot-ca', dangMon: 'com', ten: 'Đậu hũ sốt cà + rau muống luộc + cơm', khauPhan: '1 phần', khauPhanG: 450, kcal: 480, proteinG: 18, carbG: 70, fatG: 12, khuVuc: 'tu_nau', nhan: ['chay', 'nhieu_rau'], nguyenLieu: ['Đậu hũ', 'Cà chua', 'Rau muống', 'Cơm trắng'] }),

  dong({ id: 'mau-uc-ga-ap-chao', dangMon: 'com', ten: 'Ức gà áp chảo + rau muống + cơm', khauPhan: '1 phần', khauPhanG: 450, kcal: 560, proteinG: 42, carbG: 55, fatG: 14, khuVuc: 'tu_nau', nhan: ['nhieu_dam', 'it_dau_mo'], nguyenLieu: ['Ức gà', 'Rau muống', 'Cơm trắng'] }),

  // Nguyên liệu (loai = nguyen_lieu). Số cho 1 đơn vị trong khau_phan.
  nl({ id: 'nl-trung', ten: 'Trứng gà', khauPhan: '1 quả', khauPhanG: 50, kcal: 72, proteinG: 6, carbG: 0, fatG: 5, soNgayBaoQuan: 14 }),
  nl({ id: 'nl-ca-chua', ten: 'Cà chua', khauPhan: '1 quả', khauPhanG: 100, kcal: 18, proteinG: 1, carbG: 4, fatG: 0, soNgayBaoQuan: 5 }),
  nl({ id: 'nl-mi-goi', ten: 'Mì gói', khauPhan: '1 gói', khauPhanG: 75, kcal: 350, proteinG: 7, carbG: 48, fatG: 14, soNgayBaoQuan: 180 }),
  nl({ id: 'nl-dau-hu', ten: 'Đậu hũ', khauPhan: '1 miếng', khauPhanG: 100, kcal: 76, proteinG: 8, carbG: 2, fatG: 5, soNgayBaoQuan: 2 }),
  nl({ id: 'nl-rau-muong', ten: 'Rau muống', khauPhan: '1 bó', khauPhanG: 300, kcal: 57, proteinG: 8, carbG: 9, fatG: 1, soNgayBaoQuan: 2 }),
  nl({ id: 'nl-uc-ga', ten: 'Ức gà', khauPhan: '100 g', khauPhanG: 100, kcal: 165, proteinG: 31, carbG: 0, fatG: 4, soNgayBaoQuan: 2 }),
  nl({ id: 'nl-com', ten: 'Cơm trắng', khauPhan: '1 chén', khauPhanG: 150, kcal: 200, proteinG: 4, carbG: 44, fatG: 0, nhom: 'co_san' }),
  nl({ id: 'nl-nuoc-mam', ten: 'Nước mắm', khauPhan: '1 muỗng', khauPhanG: 15, kcal: 5, proteinG: 1, carbG: 0, fatG: 0, nhom: 'co_san' }),
]
