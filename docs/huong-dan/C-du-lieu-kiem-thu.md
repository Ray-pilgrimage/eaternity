# Hướng dẫn cho C – Dữ liệu món, khảo sát, kiểm thử, pitch

Đọc [00-chung.md](00-chung.md) trước. C **không cần cài phần mềm hay viết code**: mọi việc làm trên trình duyệt (Google Sheets, Google Forms, GitHub).

## Việc 1 (7/12): Tạo tài khoản GitHub và nhận lời mời

**Để làm gì:** để C đưa file dữ liệu lên repo và duyệt PR của A, B.

1. Tạo tài khoản ở github.com (nếu chưa có), gửi tên tài khoản cho chủ repo.
2. Mở email, bấm **Accept invitation**.

## Việc 2 (7–9/12): Bảng dữ liệu món

**Để làm gì:** đây là "bộ não" của Meal Picker và Food Scanner. App chỉ gợi ý và nhận diện được những món có trong bảng này. Mục tiêu: **30 món trước 8/12, 50 món trước 9/12.**

### 2.1. Tạo Google Sheet

1. Tạo Google Sheet tên `eaternity-foods`, chia sẻ quyền sửa cho A, B.
2. **File** → **Settings** → **Locale** chọn **United States**. Lý do: để số thập phân dùng dấu chấm (12.5), nếu không file CSV xuất ra sẽ bị lỗi khi nạp vào database.
3. Dòng 1 là tên cột, **giữ đúng chính tả, không dấu**:

| Cột | Nghĩa | Ví dụ |
|---|---|---|
| `ten_mon` | Tên món tiếng Việt có dấu | Cơm gà xé |
| `loai` | `mon_an` hoặc `nguyen_lieu` | mon_an |
| `khau_phan` | Mô tả 1 phần | 1 dĩa |
| `khau_phan_g` | Khối lượng 1 phần (gam) | 350 |
| `kcal` | Năng lượng 1 phần | 480 |
| `protein_g` | Protein 1 phần | 28 |
| `carb_g` | Carb 1 phần | 60 |
| `fat_g` | Fat 1 phần | 12 |
| `gia_vnd` | Giá, số nguyên, không dấu chấm | 38000 |
| `quan` | Tên quán (để trống nếu tự nấu) | Cơm gà Bà Ba |
| `khu_vuc` | `quanh_ftu2` hoặc `tu_nau` | quanh_ftu2 |
| `nhan` | Nhãn, cách nhau bằng dấu `;` | nhieu_dam;it_dau_mo |
| `nguon` | Nguồn số dinh dưỡng | Bảng TPTP VN 2007 + tính theo nguyên liệu |
| `ghi_chu` | Ghi chú thêm | Giá khảo sát 7/12 |

Nhãn dùng thống nhất: `chay`, `nhieu_dam`, `it_dau_mo`, `nhieu_rau`, `nhieu_duong`, `do_uong`, `an_sang`.

### 2.2. Lấy số liệu ở đâu

- **Dinh dưỡng:** *Bảng thành phần thực phẩm Việt Nam* (Viện Dinh dưỡng) cho nguyên liệu. Với món ăn, ước lượng khối lượng từng nguyên liệu trong 1 phần rồi cộng lại. Ghi rõ cách tính vào cột `nguon`.
- **Giá:** khảo sát thật các quán quanh FTU2 (khu đường D5, Bình Thạnh). Đây là điểm khác biệt khi pitch: giá thật, không phải giá minh họa trong mockup.
- **Không** lấy số kcal và giá trong ảnh mockup `docs/interface/`, vì đó là số minh họa chưa kiểm chứng.
- Ưu tiên món sinh viên hay ăn: cơm tấm, cơm gà, bún thịt nướng, phở, hủ tiếu, bánh mì, cơm phần, mì gói, trà sữa, trứng, đậu hũ.

### 2.3. Đưa dữ liệu lên repo

**Để làm gì:** để B nạp vào database, và để có lịch sử thay đổi.

1. Google Sheet → **File** → **Download** → **Comma-separated values (.csv)**. Đổi tên file thành `foods.csv`.
2. Trên GitHub, mở repo → vào thư mục `supabase/seed/` (A sẽ tạo sẵn trong khung web) → **Add file** → **Upload files** → kéo thả `foods.csv`.
3. Ở cuối trang chọn **Create a new branch for this commit and start a pull request**, đặt tên nhánh `data/mon-an-dot-1` → **Propose changes** → **Create pull request**.
4. Báo B duyệt. Đợt sau đặt tên `data/mon-an-dot-2`, ...

## Việc 3 (7–8/12): Khảo sát

**Để làm gì:** kiểm chứng các giả định trong docs (ví dụ ngân sách 30–70k/bữa chưa được xác nhận) và lấy số liệu cho pitch.

1. Tạo bằng Google Forms. Câu hỏi gợi ý: ngân sách mỗi bữa, số bữa ăn ngoài/tuần, món hay ăn, có hay bỏ bữa sáng không, đã từng dùng app theo dõi ăn uống chưa, muốn app giúp gì nhất.
2. Câu đầu tiên ghi rõ mục đích khảo sát và cam kết chỉ dùng cho môn học.
3. **Không hỏi** họ tên, số điện thoại, email, MSSV, tình trạng sức khỏe hay bệnh lý.
4. Kết quả để trong Google Drive của nhóm, **không** đưa lên repo (repo public).
5. Khi trình bày kết quả, luôn ghi **số người trả lời** (ví dụ "62% trong 45 người trả lời").

## Việc 4 (11/12): Thử Food Scanner với 30 ảnh

**Để làm gì:** đo AI nhận đúng bao nhiêu, làm căn cứ cho quyết định tối 11/12.

1. Chụp 30 ảnh món ăn thật (tự chụp, không lấy ảnh trên mạng), đa dạng món, góc chụp và ánh sáng. **Không có mặt người trong ảnh.**
2. Lưu ảnh vào Google Drive, đặt tên `01.jpg` ... `30.jpg`.
3. Tạo Sheet kết quả:

| `anh` | `mon_thuc_te` | `ai_doan_1` | `dung` (co/khong) | `ghi_chu` |
|---|---|---|---|---|
| 01.jpg | Cơm tấm sườn | Cơm tấm sườn | co | |

4. Tính **tỉ lệ đúng = số dòng "co" ÷ 30**. Gửi kết quả cho nhóm trước tối 11/12.

## Việc 5: Duyệt PR

C là người duyệt quan trọng vì nhìn app như người dùng thật. Làm theo danh sách kiểm tra ở mục 5 trong `00-chung.md`: mở link xem thử trên điện thoại, xem chữ tiếng Việt, dòng "ước tính", và **không có file `.env`**. Duyệt: vào PR → **Files changed** → **Review changes** → **Approve** → **Submit review**.

## Việc 6 (14/12): Người dùng thử

1. Mời 5–10 sinh viên, mỗi người dùng **một trình duyệt cố định** suốt buổi (đăng nhập ẩn danh: đổi trình duyệt là mất dữ liệu).
2. Báo B trước ngày 14/12 để B tăng giới hạn đăng nhập (nhiều người dùng chung wifi).
3. Giao cho họ 3–4 nhiệm vụ: nhập hồ sơ, ghi một bữa ăn, xin gợi ý món, chụp ảnh món ăn.
4. Ghi lỗi vào Sheet: `nguoi_thu`, `man_hinh`, `mo_ta_loi`, `muc_do` (nặng/vừa/nhẹ). Cuối ngày gửi danh sách cho A, B.

## Việc 7 (16–18/12): Pitch

- Kiểm tra lại từng trích dẫn trong `docs/source/problem-needs-doi-thu.md` (docs đã ghi là cần đối chiếu): mở đúng bài gốc, đúng tác giả, đúng con số. Một số link đang có đuôi `utm_source=chatgpt.com` và tài liệu [5], [6] chưa ghi tên tác giả, cần bổ sung.
- Số liệu nên dùng trong pitch: kết quả khảo sát (kèm số người trả lời), tỉ lệ Food Scanner nhận đúng, số món trong dữ liệu, giá thật quanh FTU2.
- Luôn nói rõ: số dinh dưỡng là **ước tính**, app không thay thế tư vấn y tế.
