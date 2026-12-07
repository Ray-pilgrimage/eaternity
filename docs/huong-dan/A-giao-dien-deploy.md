# Hướng dẫn cho A – Giao diện và deploy

> **Cập nhật 7/12:** nhóm đã chốt v2. Đọc [v2-cap-nhat.md](v2-cap-nhat.md) trước; chỗ nào khác file này thì làm theo file đó.
>
> **Cập nhật tối 7/12:** A nhận thêm logic Kho, Meal Picker, Đi chợ (`src/lib/kho.ts`, `mealPicker.ts`, `diCho.ts`). Xem mục cuối của [v2-cap-nhat.md](v2-cap-nhat.md).

Đọc [00-chung.md](00-chung.md) trước. Mọi việc dưới đây làm trên nhánh riêng và mở PR.

## Việc 1 (7/12): Tạo khung web

**Để làm gì:** tạo bộ khung React để cả nhóm có chỗ ghép tính năng vào, và để Vercel có code mà đưa lên mạng.

1. Tải repo về máy (chỉ lần đầu): `git clone https://github.com/npunnie/eaternity` rồi `cd eaternity`.
2. Tạo nhánh: `git checkout -b feat/khung-web`.
3. Mở Claude Code trong thư mục repo và yêu cầu:
   > Tạo khung web React + Vite + TypeScript + Tailwind CSS theo `docs/tech-stack.md`. Có thanh điều hướng dưới cùng cho điện thoại với các mục: Tổng quan, Nhật ký, Gợi ý món, Hồ sơ. Thêm `.gitignore` chặn `.env*` (trừ `.env.example`), thêm `.env.example` và `vercel.json` để mở thẳng link con không bị lỗi 404.
4. Chạy thử: `npm install` rồi `npm run dev`. Mở link hiện ra (thường là `http://localhost:5173`).
5. Đọc lại danh sách file trước khi commit: **không có file `.env`**.
6. Mở PR, nhờ B duyệt. Sau khi merge, cùng chủ repo làm mục 3.4 trong `00-chung.md` (kết nối Vercel).

**Vì sao cần `vercel.json`:** app có nhiều trang (ví dụ `/nhat-ky`). Nếu không cấu hình, mở thẳng link đó hoặc bấm tải lại trang sẽ ra lỗi 404 trên Vercel.

## Việc 2: Nhận thông tin Supabase từ B

**Để làm gì:** để web trên máy A đọc/ghi được database.

1. B gửi 2 giá trị: `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` (gửi qua tin nhắn riêng, không đăng lên nhóm công khai).
2. Trong thư mục repo, copy `.env.example` thành `.env.local`, điền 2 giá trị vào.
3. `.env.local` chỉ nằm trên máy A, Git đã được cấu hình để không đẩy lên.

**Quan trọng:** mọi biến bắt đầu bằng `VITE_` sẽ bị đưa vào trang web và ai cũng xem được. Hai giá trị trên được thiết kế để công khai nên không sao. **Không bao giờ đặt Gemini key thành biến `VITE_...`**: Gemini key chỉ nằm ở Supabase (B lo).

## Việc 3 (8–10/12): Dựng màn hình theo mẫu v2

**Để làm gì:** biến ảnh `docs/interface/v2-dashboard-gon.jpg` thành web chạy được, bằng tiếng Việt, **ưu tiên máy tính**, vẫn dùng được trên điện thoại.

Thứ tự đề xuất:

| Ngày | Màn hình | Phần trong ảnh v2 | Tình trạng (7/12) |
|---|---|---|---|
| 8/12 | Hồ sơ (form nhập tuổi, chiều cao, cân nặng, mục tiêu, vận động, chế độ ăn, ngân sách) | Không có trong ảnh, làm đơn giản | Đã merge; thẻ mục tiêu ở PR [#8](https://github.com/npunnie/eaternity/pull/8) |
| 9/12 | Tổng quan | "Your daily nutrition", "Today's habits" (chỉ phần nước) | PR [#9](https://github.com/npunnie/eaternity/pull/9) |
| 9/12 | Nhật ký | Thêm món bằng tay, xóa món | PR [#7](https://github.com/npunnie/eaternity/pull/7) |
| 10/12 | Gợi ý món | "What should you eat next?" | Chờ chốt v1/v2 (9/12) |
| 11/12 | Chụp ảnh | "What's on your plate?" | PR [#10](https://github.com/npunnie/eaternity/pull/10), AI giả lập chờ `scan-food` của B |

Cách làm với Claude Code: đưa ảnh v2 và mô tả màn hình, yêu cầu làm **từng phần nhỏ một**, chạy thử sau mỗi phần.

Quy tắc giao diện:
- Dịch toàn bộ chữ sang tiếng Việt, gom vào `src/i18n/vi.ts` (ví dụ "Chào buổi sáng", "Còn lại 820 kcal").
- Bỏ phần **giấc ngủ, vận động, "Near campus" bản đồ, Student budget mode** khỏi Tổng quan (để sau hoặc không làm).
- Mọi chỗ có số dinh dưỡng phải có dòng *"Số liệu là ước tính, không thay thế tư vấn y tế."*
- **Thiết kế cho máy tính trước** (rộng khoảng 1280–1440 px, menu bên trái), rồi kiểm tra lại trên điện thoại (khoảng 375 px, thanh điều hướng dưới). Khung chung đã tự đổi giữa hai kiểu ở mốc 1024 px; mỗi màn hình chỉ cần thêm class `lg:` cho bố cục nhiều cột.
- Màn hình chụp ảnh: trên máy tính là nút **tải ảnh lên**, trên điện thoại là **mở máy ảnh**; cùng một ô chọn file (`<input type="file" accept="image/*">`).

**Xem trên điện thoại khi đang làm:** chạy `npm run dev -- --host`, điện thoại và máy tính dùng chung wifi, mở địa chỉ `http://<IP máy tính>:5173` mà Terminal in ra.

## Việc 4 (12–13/12, nếu nhóm chốt làm): What-if Simulation

**Để làm gì:** cho người dùng chọn một thay đổi (ví dụ "thay trà sữa bằng nước lọc trong 30 ngày") và xem chênh lệch kcal/đường bằng biểu đồ trước–sau.

- Dùng thư viện Recharts để vẽ biểu đồ.
- Ghi rõ trên màn hình: đây là mô phỏng theo số liệu dinh dưỡng, không phải dự đoán y khoa.
- Kiểm tra số: giảm 140 kcal/ngày × 30 ngày = 4.200 kcal (đúng với ví dụ trong `docs/idea.md`).

## Việc 5: Theo dõi deploy

- Mỗi PR: Vercel tự để lại bình luận có link xem thử. Gửi link này cho người duyệt.
- Sau khi merge: kiểm tra link chính có cập nhật chưa (vài phút).
- Deploy lỗi: mở Vercel → project → **Deployments** → bấm bản lỗi → đọc **Build Logs**, dán đoạn lỗi cho Claude Code hỏi cách sửa.
- Đổi biến môi trường trên Vercel thì phải deploy lại mới có hiệu lực.
