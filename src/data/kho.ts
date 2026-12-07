// Lớp dữ liệu: màn hình chỉ lấy và ghi dữ liệu qua đây, không gọi thẳng Supabase.
// Bản hiện tại (khoTam.ts) lưu trên trình duyệt với món mẫu. Khi B xong bảng,
// thêm khoSupabase.ts làm đúng giao diện `Kho` này rồi đổi một dòng trong index.ts;
// màn hình không phải sửa.
// Mọi hàm trả Promise vì Supabase đọc ghi qua mạng.

import type { HoSo, MonAn, Ngay, NhatKyCoMon, NhatKyMoi, NhatKyMon, NuocUong } from '../types'

export type Kho = {
  // Hồ sơ (profiles)
  docHoSo(): Promise<HoSo | null>
  luuHoSo(hoSo: HoSo): Promise<void>

  // Món (foods + user_foods của người dùng)
  danhSachMon(): Promise<MonAn[]>
  /** Tìm theo tên, không phân biệt dấu và hoa thường ("com ga" tìm được "Cơm gà xé"). */
  timMon(tuKhoa: string): Promise<MonAn[]>
  /** Lưu món AI ước tính sau khi người dùng xác nhận (user_foods). Trả về món đã có id. */
  luuMonUocTinh(mon: Omit<MonAn, 'id' | 'laUocTinh'>): Promise<MonAn>

  // Nhật ký ăn (meal_logs)
  nhatKyTheoNgay(ngay: Ngay): Promise<NhatKyCoMon[]>
  themNhatKy(dong: NhatKyMoi): Promise<NhatKyMon>
  xoaNhatKy(id: string): Promise<void>

  // Nước (water_logs)
  nuocTheoNgay(ngay: Ngay): Promise<NuocUong[]>
  themNuoc(ml: number): Promise<NuocUong>
  xoaNuoc(id: string): Promise<void>
}
