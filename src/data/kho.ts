// Lớp dữ liệu: màn hình chỉ lấy và ghi dữ liệu qua đây, không gọi thẳng Supabase.
// Bản hiện tại (khoTam.ts) lưu trên trình duyệt với món mẫu. Khi B xong bảng,
// thêm khoSupabase.ts làm đúng giao diện `Kho` này rồi đổi một dòng trong index.ts;
// màn hình không phải sửa.
// Mọi hàm trả Promise vì Supabase đọc ghi qua mạng.

import type { CongThuc, HoSo, LoKho, MonAn, MucThucDon, Ngay, NhatKyCoMon, NhatKyMoi, NhatKyMon, NuocUong } from '../types'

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

  // Công thức tự nấu (recipes + recipe_ingredients). Ai cũng đọc.
  danhSachCongThuc(): Promise<CongThuc[]>

  // Kho (kho_lo) của người dùng
  danhSachLo(): Promise<LoKho[]>
  themLo(lo: Omit<LoKho, 'id'>): Promise<LoKho>
  /** Đổi số lượng hoặc hạn dùng của một lô. Số lượng về 0 thì xóa lô. */
  suaLo(id: string, doi: Partial<Pick<LoKho, 'soLuong' | 'hanDung'>>): Promise<void>
  xoaLo(id: string): Promise<void>

  // Thực đơn đã lên (plan_items)
  thucDon(): Promise<MucThucDon[]>
  themThucDon(muc: Omit<MucThucDon, 'id'>): Promise<MucThucDon>
  xoaThucDon(id: string): Promise<void>
}
