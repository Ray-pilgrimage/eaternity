// Kiểu dữ liệu dùng chung cho cả nhóm.
// Mỗi kiểu ứng với một bảng trong docs/tech-stack.md mục 6 (B tạo trên Supabase).
// Trong code dùng tên camelCase; cột database dùng snake_case (ghi ở chú thích từng trường).
// Đổi tên hoặc thêm trường thì báo B (bảng) và C (công thức nutrition.ts).

// ---------- Giá trị cố định ----------

export type GioiTinh = 'nam' | 'nu'
export type MucVanDong = 'it' | 'nhe' | 'vua' | 'nhieu' | 'rat_nhieu'
export type MucTieu = 'giam_can' | 'giu_can' | 'tang_can' | 'tang_co'
export type CheDoAn = 'binh_thuong' | 'chay'

export type Bua = 'sang' | 'trua' | 'toi' | 'phu'

/** Món mua ở quán hay tự nấu. Cột `khu_vuc` trong file món của D. */
export type KhuVuc = 'an_ngoai' | 'tu_nau'

/** Một dòng trong bảng món là món ăn hay nguyên liệu. Cột `loai`. */
export type LoaiMon = 'mon_an' | 'nguyen_lieu'

/** Nhãn món, đúng danh sách trong docs/huong-dan/D-du-lieu-khao-sat-pitch.md mục 1.1. */
export type NhanMon = 'chay' | 'nhieu_dam' | 'it_dau_mo' | 'nhieu_rau' | 'nhieu_duong' | 'do_uong' | 'an_sang'

/** Ngày theo giờ máy người dùng, dạng 'YYYY-MM-DD'. */
export type Ngay = string

// ---------- Dinh dưỡng ----------

/** Số dinh dưỡng của 1 phần. Luôn là số ước tính. */
export type DinhDuong = {
  kcal: number
  proteinG: number // protein_g
  carbG: number // carb_g
  fatG: number // fat_g
}

/** Mục tiêu mỗi ngày, do công thức của C tính từ hồ sơ. */
export type MucTieuNgay = DinhDuong & {
  nuocMl: number
}

// ---------- Bảng profiles ----------

export type HoSo = {
  gioiTinh: GioiTinh // gioi_tinh
  tuoi: number
  chieuCaoCm: number // chieu_cao_cm
  canNangKg: number // can_nang_kg
  mucVanDong: MucVanDong // muc_van_dong
  mucTieu: MucTieu // muc_tieu
  cheDoAn: CheDoAn // che_do_an
  /** Chỉ có ở bản v1 (có ngân sách). Bản v2 bỏ trường này. VND. */
  nganSachNgay?: number // ngan_sach_ngay
}

// ---------- Bảng foods (và user_foods) ----------

export type MonAn = DinhDuong & {
  id: string
  ten: string // ten_mon
  loai: LoaiMon
  khauPhan: string // khau_phan, ví dụ "1 dĩa"
  khauPhanG: number | null // khau_phan_g
  /** Giá tham khảo tại TP.HCM, VND. Món tự nấu: chi phí nguyên liệu cho 1 phần. */
  giaVnd: number | null // gia_vnd
  khuVuc: KhuVuc // khu_vuc
  /** Chỉ với món tự nấu: tên các dòng nguyên liệu. Cột nguyen_lieu, ngăn bằng ';'. */
  nguyenLieu: string[]
  nhan: NhanMon[]
  nguon: string
  /** true: AI ước tính, người dùng đã xác nhận (bảng user_foods). Hiện nhãn "✦ AI ước tính". */
  laUocTinh: boolean // la_uoc_tinh
}

// ---------- Bảng meal_logs ----------

/** Cách món được ghi vào nhật ký: tự chọn, chụp ảnh, hay AI ước tính từ chữ người dùng gõ. */
export type CachNhap = 'tay' | 'anh' | 'uoc_tinh'

export type NhatKyMon = {
  id: string
  ngay: Ngay
  bua: Bua
  monId: string // mon_id
  soKhauPhan: number // so_khau_phan, ví dụ 1 hoặc 0.5
  cachNhap: CachNhap // cach_nhap
  taoLuc: string // tao_luc, ISO 8601
}

/** Dòng nhật ký kèm thông tin món, để màn hình hiển thị không phải tự ghép. */
export type NhatKyCoMon = NhatKyMon & { mon: MonAn }

export type NhatKyMoi = Omit<NhatKyMon, 'id' | 'taoLuc'>

// ---------- Bảng water_logs ----------

export type NuocUong = {
  id: string
  thoiDiem: string // thoi_diem, ISO 8601
  ml: number
}

// ---------- Kết quả AI (hàm scan-food, scan-menu, uoc-tinh của B) ----------

/** Một món AI đoán từ ảnh. scan-food trả tối đa 3 món. */
export type MonAIDoan = {
  ten: string
  /** id món trong bảng foods nếu khớp; null nếu là món lạ. */
  monId: string | null
  /** Độ tự tin 0–1. */
  doTuTin: number
  /** Chỉ có khi món không có trong bảng: số AI ước tính cho 1 phần. */
  uocTinh: DinhDuong | null
}

/** Số AI ước tính cho một phần gõ bằng chữ mà danh sách món không có (hàm uoc-tinh). */
export type MonUocTinhAI = {
  ten: string
  /** Khẩu phần của 1 đơn vị, ví dụ "1 quả", "1 chén". */
  khauPhan: string
  /** Số cho đúng 1 đơn vị trên; app tự nhân với số lượng người dùng gõ. */
  dinhDuong: DinhDuong
}

export type KetQuaAI<T> =
  | { ok: true; duLieu: T }
  /** Hết lượt (cả chuỗi model), mất mạng, hoặc AI trả sai định dạng. Hiện `thongBao` cho người dùng. */
  | { ok: false; thongBao: string }
