# Kế hoạch EATERNITY

Code: [github.com/npunnie/eaternity](https://github.com/npunnie/eaternity)

Viết lại ngày 9/12. Lịch dưới đây thay cho mọi lịch cũ.

Làm tính năng đến hết **16/12**, **17/12** chỉ sửa lỗi, nộp **18/12**. Giao diện ưu tiên máy tính (chiếu khi pitch), vẫn dùng được trên điện thoại; giao diện tiếng Việt.
Công nghệ: `docs/tech-stack.md`. Hướng dẫn từng người: `docs/huong-dan/`.

## Phạm vi (đã chốt)

- **Phần chính (đã có giao diện):** Hồ sơ, Nhật ký chia bữa và ô chat ở nút +, Tổng quan, Chụp ảnh món, Gợi ý món và Bộ lọc, Lên món, Kho và Đi chợ, cảnh báo hạn dùng.
- **Phần nâng cao (chốt 9/12):** What-if, Trợ lý chat, Menu quán (`scan-menu`), Nhập Kho bằng ảnh (`scan-kho`).
- **Bỏ:** Công thức AI, thông báo đẩy, ngân sách.

## Ai làm gì

- **A (kiêm phần của C, cùng 1 bạn):** giao diện, deploy, nối AI vào màn hình, What-if; viết prompt, đo AI, công thức dinh dưỡng. File: [huong-dan/A-giao-dien-deploy.md](huong-dan/A-giao-dien-deploy.md).
- **B:** Supabase, các hàm AI (Edge Function). File: [huong-dan/B-database-ai.md](huong-dan/B-database-ai.md).
- **Người phụ giúp (3–7 người):** chụp ảnh, thử prompt, viết công thức nấu, dùng thử, tổng hợp góp ý. Nhóm tự chia gói. File: [huong-dan/phu-giup.md](huong-dan/phu-giup.md).
- **Bảng món:** đã xong 9/12. Cột, mã và luật để tra cứu: [huong-dan/D-du-lieu-khao-sat-pitch.md](huong-dan/D-du-lieu-khao-sat-pitch.md).

## Đã xong (đến 9/12)

- Giao diện đủ các màn hình phần chính, chạy bằng dữ liệu thật trên Supabase (PR #42).
- Bảng món 168 dòng (117 món, 51 nguyên liệu) đã nạp vào database.
- Công thức dinh dưỡng có nguồn, công thức What-if, trọng số Meal Picker, script kiểm tra bảng món.
- Prompt bản đầu của `uoc-tinh`, `goi-y-loc`, `scan-food` (chưa đo bằng AI thật).
- Trợ lý chat: code xong (PR #37), chờ duyệt và deploy.

## Lịch

### Đến 10h30 ngày 12/12

Cả nhóm ôn thi. Ai rảnh thì làm trước, theo đúng thứ tự trong file của mình.

### Chiều 12/12 – 13/12: phần lõi

- **A:** merge Trợ lý (#37) và deploy hàm `tro-ly`; nối AI thật vào Chụp ảnh, ô chat ở nút +, nút ✦ AI gợi ý (khi B xong hàm tương ứng); màn What-if; chuyển công thức nấu của người phụ giúp vào database.
- **Phần C (A + bạn cùng tab):** viết prompt `scan-menu`, `scan-kho`; gom kết quả thử AI của người phụ giúp, sửa prompt.
- **B:** Việc 6 (cho link web đọc được database, làm đầu tiên), Việc 7 (`scan-food`, `_shared/llm.ts`, `aiSupabase.ts`), Việc 8 (`uoc-tinh`, `goi-y-loc`).
- **Người phụ giúp:** gói 1–7 (ảnh, thử prompt, công thức nấu).

### 14/12 – 16/12: phần nâng cao, người dùng thử

- **A:** màn Menu quán, màn Nhập Kho bằng ảnh.
- **Phần C:** đo `scan-menu`, `scan-kho` bằng ảnh của người phụ giúp.
- **B:** Việc 9 (`scan-menu`, rồi `scan-kho`); tăng giới hạn đăng nhập ẩn danh trước 15/12.
- **Người phụ giúp:** gói 8–12 (thử Trợ lý, dùng thử, **buổi người dùng thử 15/12**, trích dẫn, tổng hợp góp ý).

### 17/12: chỉ sửa lỗi

Sửa lỗi từ danh sách người dùng thử, quay video demo. B xuất dữ liệu prod ra file (Việc 10).

### 18/12: nộp

Link web, pitch, video.

## Quy tắc cắt

- Phần lõi phải chạy trên link web trước khi làm phần nâng cao.
- **18h ngày 16/12:** phần nâng cao nào chưa chạy trên link web thì bỏ, `scan-kho` bỏ trước.
- Từ 17/12 không thêm tính năng.
- Mỗi PR: Vercel build thành công và có ít nhất 1 người duyệt mới merge.
