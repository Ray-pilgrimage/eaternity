// DỮ LIỆU GIẢ để dựng và thử giao diện trước khi có bảng món thật của D.
// Số dinh dưỡng và giá chỉ là ước lượng thô, CHƯA kiểm nguồn: không dùng cho pitch hay báo cáo.
// Khi B nạp foods.csv lên Supabase, app đọc bảng thật và file này chỉ còn dùng cho test.

import type { MonAn } from '../types'

const NGUON = 'dữ liệu mẫu, chưa kiểm nguồn'

type Dong = Omit<MonAn, 'loai' | 'nguon' | 'laUocTinh' | 'nguyenLieu'> & Partial<Pick<MonAn, 'loai' | 'nguyenLieu'>>

const dong = (m: Dong): MonAn => ({ loai: 'mon_an', nguyenLieu: [], nguon: NGUON, laUocTinh: false, ...m })

export const monMau: MonAn[] = [
  // Ăn ngoài
  dong({ id: 'mau-com-tam-suon', ten: 'Cơm tấm sườn', khauPhan: '1 dĩa', khauPhanG: 400, kcal: 620, proteinG: 30, carbG: 80, fatG: 20, giaVnd: 40_000, khuVuc: 'an_ngoai', nhan: ['nhieu_dam'] }),
  dong({ id: 'mau-com-ga-xe', ten: 'Cơm gà xé', khauPhan: '1 dĩa', khauPhanG: 350, kcal: 480, proteinG: 28, carbG: 60, fatG: 12, giaVnd: 38_000, khuVuc: 'an_ngoai', nhan: ['nhieu_dam', 'it_dau_mo'] }),
  dong({ id: 'mau-pho-bo', ten: 'Phở bò', khauPhan: '1 tô', khauPhanG: 500, kcal: 450, proteinG: 25, carbG: 60, fatG: 10, giaVnd: 50_000, khuVuc: 'an_ngoai', nhan: ['nhieu_dam'] }),
  dong({ id: 'mau-bun-bo', ten: 'Bún bò Huế', khauPhan: '1 tô', khauPhanG: 500, kcal: 500, proteinG: 26, carbG: 60, fatG: 16, giaVnd: 45_000, khuVuc: 'an_ngoai', nhan: [] }),
  dong({ id: 'mau-banh-mi-thit', ten: 'Bánh mì thịt', khauPhan: '1 ổ', khauPhanG: 200, kcal: 420, proteinG: 18, carbG: 50, fatG: 16, giaVnd: 25_000, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),
  dong({ id: 'mau-xoi-ga', ten: 'Xôi gà', khauPhan: '1 gói', khauPhanG: 250, kcal: 480, proteinG: 20, carbG: 70, fatG: 13, giaVnd: 25_000, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),
  dong({ id: 'mau-com-chay', ten: 'Cơm chay thập cẩm', khauPhan: '1 dĩa', khauPhanG: 400, kcal: 520, proteinG: 16, carbG: 80, fatG: 14, giaVnd: 30_000, khuVuc: 'an_ngoai', nhan: ['chay', 'nhieu_rau'] }),
  dong({ id: 'mau-tra-sua', ten: 'Trà sữa trân châu', khauPhan: '1 ly 500 ml', khauPhanG: 500, kcal: 350, proteinG: 3, carbG: 60, fatG: 10, giaVnd: 30_000, khuVuc: 'an_ngoai', nhan: ['do_uong', 'nhieu_duong'] }),
  dong({ id: 'mau-sua-chua', ten: 'Sữa chua không đường', khauPhan: '1 hộp', khauPhanG: 100, kcal: 70, proteinG: 4, carbG: 6, fatG: 3, giaVnd: 8_000, khuVuc: 'an_ngoai', nhan: ['an_sang'] }),

  // Tự nấu
  dong({ id: 'mau-trung-chien-ca-chua', ten: 'Trứng chiên cà chua + cơm', khauPhan: '1 phần', khauPhanG: 350, kcal: 450, proteinG: 16, carbG: 60, fatG: 15, giaVnd: 15_000, khuVuc: 'tu_nau', nhan: [], nguyenLieu: ['Trứng gà', 'Cà chua', 'Cơm trắng'] }),
  dong({ id: 'mau-mi-nau-trung', ten: 'Mì gói nấu trứng', khauPhan: '1 tô', khauPhanG: 400, kcal: 430, proteinG: 13, carbG: 52, fatG: 19, giaVnd: 10_000, khuVuc: 'tu_nau', nhan: [], nguyenLieu: ['Mì gói', 'Trứng gà'] }),
  dong({ id: 'mau-dau-hu-sot-ca', ten: 'Đậu hũ sốt cà + rau muống luộc + cơm', khauPhan: '1 phần', khauPhanG: 450, kcal: 480, proteinG: 18, carbG: 70, fatG: 12, giaVnd: 18_000, khuVuc: 'tu_nau', nhan: ['chay', 'nhieu_rau'], nguyenLieu: ['Đậu hũ', 'Cà chua', 'Rau muống', 'Cơm trắng'] }),
]
