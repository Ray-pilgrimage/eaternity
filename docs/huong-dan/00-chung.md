# Hướng dẫn chung cho cả nhóm

Đọc file này trước, sau đó đọc file của vai trò mình:
[A – giao diện, deploy](A-giao-dien-deploy.md) · [B – database, logic, AI](B-database-ai.md) · [C – dữ liệu, khảo sát, kiểm thử, pitch](C-du-lieu-kiem-thu.md)

## 1. Tạo tài khoản gì, để làm gì

| Tài khoản / công cụ | Ai tạo | Để làm gì | Chi phí |
|---|---|---|---|
| **GitHub** | A, B, C | Nơi chứa code chung. Mở và duyệt Pull Request | 0 đ |
| **Vercel** | **Chủ repo** (`npunnie`) | Đưa web lên mạng, có link để mở trên điện thoại | 0 đ (gói Hobby) |
| **Supabase** | B (mời A nếu được) | Database, đăng nhập ẩn danh, lưu ảnh, hàm gọi AI | 0 đ (gói Free) |
| **Google AI Studio** | B | Lấy API key để gọi Gemini đọc ảnh | 0 đ (gói miễn phí) |
| **Google Sheets / Forms / Drive** | C | Nhập dữ liệu món, khảo sát, lưu ảnh thử và kết quả khảo sát | 0 đ |
| **Claude Code** | A, B (có Claude Pro) | Trợ lý viết code, giải thích lỗi, tạo PR | Đã có trong Claude Pro |

Không ai cần nhập thẻ thanh toán. Nếu dịch vụ nào đòi thẻ, dừng lại và báo nhóm.

## 2. Phần mềm cài trên máy (A và B)

| Phần mềm | Để làm gì | Kiểm tra đã cài đúng |
|---|---|---|
| Git | Tải code về, tạo nhánh, gửi code lên GitHub | Mở Terminal, gõ `git --version` |
| Node.js bản LTS | Chạy web trên máy khi đang làm | `node --version` |
| VS Code | Xem và sửa file | Mở được ứng dụng |
| Claude Code | Trợ lý lập trình | `claude --version` |
| Supabase CLI (chỉ B) | Tạo bảng, đưa hàm AI lên Supabase | `supabase --version` |

C không cần cài gì: mọi việc của C làm trên trình duyệt.

## 3. Việc của chủ repo (làm ngày 7/12, khoảng 15 phút)

### 3.1. Chuyển repo sang public

**Để làm gì:** để Vercel miễn phí deploy được commit của cả nhóm, và để khóa được nhánh `main` mà không phải trả phí.

1. Mở repo trên GitHub → **Settings** → **General**.
2. Kéo xuống cuối, mục **Danger Zone** → **Change visibility** → **Change to public** → xác nhận.

Từ lúc này ai cũng đọc được repo. **Tuyệt đối không commit API key, mật khẩu, dữ liệu khảo sát có tên/số điện thoại.**

### 3.2. Mời thành viên

**Để làm gì:** để A, B, C được tạo nhánh và đẩy code lên.

**Settings** → **Collaborators** → **Add people** → nhập tên GitHub của từng người. Mỗi người phải mở email và bấm chấp nhận lời mời.

### 3.3. Bật khóa nhánh `main`

**`main` là gì:** nhánh chứa bản chính thức của app. Vercel lấy đúng nhánh này để đưa lên mạng, nên lỗi ở `main` là lỗi ngay trên link demo.

**"Khóa" nghĩa là gì:** đặt luật để không ai đẩy code thẳng vào `main` được. Mọi thay đổi phải đi qua Pull Request và có **ít nhất 1 người khác bấm duyệt**. Nhờ vậy luôn có người thứ hai nhìn qua trước khi code vào bản chính, và không ai vô tình xóa hay ghi đè `main`.

Cách bật:
1. **Settings** → **Rules** → **Rulesets** → **New ruleset** → **New branch ruleset**.
2. **Ruleset name:** `bao-ve-main`. **Enforcement status:** `Active`.
3. **Target branches** → **Add target** → **Include default branch**.
4. Trong **Rules**, đánh dấu:
   - **Restrict deletions** (cấm xóa `main`)
   - **Block force pushes** (cấm ghi đè lịch sử)
   - **Require a pull request before merging** → **Required approvals:** `1`
5. Bấm **Create**.

Lưu ý:
- Người mở PR không tự duyệt PR của chính mình được, nên luôn cần người thứ hai.
- Tên các mục trên GitHub có thể khác chút theo thời gian; nếu không thấy, nhờ Claude Code hướng dẫn theo giao diện hiện tại.

### 3.4. Kết nối Vercel (sau khi A merge bộ khung web)

**Vercel là gì:** dịch vụ nhận code từ GitHub, tự "build" thành trang web và cho một link dạng `eaternity.vercel.app`. Mỗi lần merge vào `main`, Vercel tự cập nhật link. Mỗi PR cũng được một link xem thử riêng, giúp người duyệt mở trên điện thoại xem trước khi bấm duyệt.

**Vì sao chủ repo làm:** Vercel phải được cài vào tài khoản GitHub sở hữu repo. Nếu A không phải chủ repo, chủ repo làm bước này và A ngồi cùng để nhập thông số.

**Vì sao chưa làm ngay:** repo đang chưa có code web, Vercel sẽ báo lỗi. Làm sau khi PR khung web đầu tiên của A được merge.

Các bước:
1. Vào vercel.com → **Sign Up** → chọn gói **Hobby** → **Continue with GitHub**.
2. **Add New** → **Project** → **Import** repo `eaternity` (nếu không thấy repo, bấm cấp quyền cho Vercel đọc repo đó).
3. **Framework Preset:** Vercel tự nhận là **Vite**, giữ nguyên.
4. **Environment Variables:** thêm 2 biến B cung cấp:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Bấm **Deploy**. Xong sẽ có link web, dán link vào `README.md`.
6. **Kiểm tra bắt buộc:** B tạo một PR nhỏ, merge vào `main`, xem Vercel có deploy thành công không. Nếu bị báo lỗi kiểu *"commit author does not have contributing access"*, báo cả nhóm để chuyển sang Cloudflare.

## 4. Quy trình làm một việc (A và B dùng Claude Code)

1. Lấy code mới nhất: `git checkout main` rồi `git pull`.
2. Tạo nhánh mới: `git checkout -b feat/ten-viec` (ví dụ `feat/ho-so`).
3. Làm việc, nhờ Claude Code viết code và giải thích.
4. Chạy thử trên máy, mở trên điện thoại nếu được.
5. Nhờ Claude Code commit và đẩy nhánh lên, rồi mở Pull Request.
6. Báo người duyệt trong nhóm chat, gửi link PR.
7. Sau khi được duyệt: bấm **Merge** trên GitHub, rồi xóa nhánh.

**Đặt tên nhánh:** `feat/...` (tính năng), `fix/...` (sửa lỗi), `data/...` (dữ liệu món), `docs/...` (tài liệu).

## 5. Khi duyệt PR của người khác, kiểm tra gì

- [ ] Mở link xem thử của Vercel trên điện thoại: màn hình có vỡ không?
- [ ] Chữ trên giao diện là tiếng Việt chưa?
- [ ] Màn hình có số liệu dinh dưỡng có dòng "ước tính" chưa?
- [ ] Trong danh sách file thay đổi **không có** file `.env` hay đoạn nào giống API key.
- [ ] PR chỉ làm đúng việc ghi trong tiêu đề, không lẫn thứ khác.

Không hiểu code thì cứ hỏi trong PR; người duyệt không cần hiểu từng dòng, nhưng phải kiểm tra được các mục trên.

## 6. Quy tắc về API key và dữ liệu (repo public)

| Được để trong repo | **Không bao giờ** để trong repo |
|---|---|
| `.env.example` (chỉ có tên biến) | File `.env` |
| `VITE_SUPABASE_URL` và publishable key (an toàn vì database đã khóa bằng RLS) | **Gemini API key**, **Supabase secret key**, mật khẩu database |
| Dữ liệu món (tên, kcal, giá) | Kết quả khảo sát có tên, số điện thoại, email |
| Ảnh minh họa giao diện | Ảnh có mặt người thật |

**Lỡ commit key lên GitHub:** báo B ngay. Việc đầu tiên là **xóa key đó và tạo key mới** (xem file của B). Xóa file khỏi repo thôi là không đủ vì lịch sử Git vẫn còn.

## 7. Lịch theo vai trò (theo `docs/plan.md`)

| Ngày | A | B | C |
|---|---|---|---|
| 7/12 | Khung web, mở PR đầu tiên; cùng chủ repo nối Vercel | Tạo Supabase, Gemini key, bảng database | Mẫu Google Sheet, nhập món, soạn khảo sát |
| 8/12 | Màn hình Hồ sơ | Công thức BMR/TDEE, nạp 30 món | Đủ 30 món, gửi khảo sát |
| 9/12 | Dashboard, Nhật ký, nước | Lưu nhật ký, nước | Đủ 50 món |
| 10/12 | Màn hình gợi ý món | Logic Meal Picker | Kiểm thử Meal Picker |
| 11/12 | Màn hình chụp ảnh | Hàm `scan-food` | Thử 30 ảnh, ghi kết quả → **cả nhóm quyết định tính năng nâng cao (tối 11/12)** |
| 12–13/12 | What-if (nếu làm) | Fridge Scanner (nếu làm) | Kiểm thử, viết pitch |
| 14/12 | Sửa giao diện | Sửa logic | Tổ chức người dùng thử, gom lỗi |
| 15/12 | Chốt bản hoàn thiện | Chốt bản hoàn thiện, xuất backup dữ liệu | Chốt danh sách lỗi |
| 16–18/12 | Sửa lỗi | Giữ Supabase hoạt động mỗi ngày | Pitch, video |
