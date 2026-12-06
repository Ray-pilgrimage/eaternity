# Hướng dẫn cho B – Database, logic, AI

Đọc [00-chung.md](00-chung.md) trước. B giữ các "chìa khóa" của dự án, nên đọc kỹ phần 3 về API key.

## Việc 1 (7/12): Tạo Supabase

**Supabase là gì:** dịch vụ cho sẵn database (Postgres), đăng nhập, nơi lưu ảnh và chỗ chạy hàm nhỏ trên server. Nhóm không phải tự viết và thuê server.

### 1.1. Tạo tài khoản và 2 project

1. Vào supabase.com → **Start your project** → đăng nhập bằng GitHub.
2. Tạo organization tên `eaternity`, chọn gói **Free**.
3. Tạo 2 project:

| Project | Để làm gì |
|---|---|
| `eaternity-dev` | Nơi thử nghiệm khi đang code; dữ liệu rác thoải mái |
| `eaternity-prod` | Bản thật cho link demo và người dùng thử; chỉ cập nhật sau khi PR được duyệt |

Khi tạo mỗi project:
- **Region:** chọn **Singapore** (gần Việt Nam nhất, web chạy nhanh hơn).
- **Database password:** bấm tạo mật khẩu ngẫu nhiên, **lưu vào trình quản lý mật khẩu** (ví dụ Bitwarden, miễn phí). Cần mật khẩu này khi dùng Supabase CLI. Không gửi lên nhóm chat, không ghi vào repo.

Gói Free cho tối đa 2 project đang chạy, vừa đủ.

### 1.2. Bật đăng nhập ẩn danh (làm cho cả 2 project)

**Để làm gì:** người dùng mở web là dùng được ngay, không phải đăng ký email; mỗi trình duyệt vẫn có dữ liệu riêng.

1. Trong project → **Authentication** → mục cài đặt đăng nhập (**Sign In / Providers**).
2. Bật **Allow anonymous sign-ins** → **Save**.

Hạn chế cần nói với nhóm: xóa dữ liệu trình duyệt hoặc đổi máy là mất nhật ký.

**Giới hạn:** mặc định chỉ tạo được **30 tài khoản ẩn danh mới mỗi giờ trên cùng một địa chỉ IP**. Trước ngày người dùng thử (14/12) và buổi pitch, khi nhiều người dùng chung wifi trường, vào **Authentication** → **Rate Limits** tăng giới hạn này lên.

### 1.3. Lấy thông tin gửi cho A

**Project Settings** → **API Keys**. Có 2 loại khóa:

| Khóa | Dạng | Gửi cho A? | Ghi chú |
|---|---|---|---|
| **Publishable key** | `sb_publishable_...` | **Có** | Được thiết kế để nằm trong trang web; an toàn khi các bảng đã bật RLS |
| **Secret key** | `sb_secret_...` | **Không bao giờ** | Vượt qua mọi quyền; chỉ dùng ở server. App này hiện không cần đến |

Gửi cho A qua tin nhắn riêng: `VITE_SUPABASE_URL` (Project URL) và `VITE_SUPABASE_PUBLISHABLE_KEY` của project **dev**. Bộ của project **prod** thì nhập vào Vercel (mục 3.4 trong `00-chung.md`).

Một số trang hướng dẫn cũ gọi 2 khóa này là `anon` và `service_role`; đó là tên cũ của cùng hai loại.

## Việc 2 (7/12): Tạo Gemini API key

**Để làm gì:** Gemini là AI của Google, dùng để đọc ảnh món ăn và ảnh tủ lạnh. API key là "mật khẩu" để app được gọi Gemini; ai có key là dùng được hạn mức của nhóm.

1. Vào aistudio.google.com, đăng nhập Google.
2. Bấm **Get API key** → **Create API key** → copy key.
3. Làm ngay **Việc 3** để cất key, sau đó đóng trang.

Ghi nhớ:
- Gói miễn phí có giới hạn số lần gọi theo phút và theo ngày; xem trong AI Studio, mục giới hạn (rate limit).
- **Không chia sẻ key cho C.** C thử prompt trên giao diện web của AI Studio bằng tài khoản Google của C, không cần key.
- Dữ liệu gửi qua gói miễn phí có thể được Google dùng để cải thiện sản phẩm. Nhắc người dùng thử không chụp ảnh có mặt người hoặc giấy tờ.

## Việc 3: Lưu API key an toàn

**Nguyên tắc:** Gemini key chỉ được nằm ở **phần Secrets của Supabase**. Trang web không bao giờ cầm key; trang web gọi hàm `scan-food` trên Supabase, hàm đó mới dùng key để gọi Gemini.

| Lưu ở đâu | Có/Không | Lý do |
|---|---|---|
| Supabase → **Edge Functions** → **Secrets**, tên `GEMINI_API_KEY` (cả dev và prod) | **Có** | Hàm `scan-food` đọc key từ đây |
| Trình quản lý mật khẩu của B | Tùy chọn | Mất key thì tạo key mới cũng được, không bắt buộc lưu |
| File `.env` trên máy B | Chỉ khi cần chạy hàm trên máy | File này không bao giờ được commit |
| Repo, nhóm chat, Google Docs, ảnh chụp màn hình | **Không bao giờ** | Repo public; tin nhắn dễ bị chuyển tiếp |
| Biến `VITE_...` trên Vercel | **Không bao giờ** | Biến `VITE_` bị nhúng vào trang web, ai cũng xem được |

Cách lưu vào Supabase: project → **Edge Functions** → **Secrets** → **Add new secret** → Name `GEMINI_API_KEY`, Value là key → **Save**. Làm cho cả `eaternity-dev` và `eaternity-prod`. Nên làm qua dashboard thay vì gõ lệnh, để key không lưu lại trong lịch sử Terminal.

**Nếu key bị lộ** (commit nhầm, gửi nhầm, chụp màn hình):
1. Vào AI Studio → danh sách API key → **xóa key đó** ngay.
2. Tạo key mới.
3. Cập nhật lại `GEMINI_API_KEY` trong Secrets của cả 2 project.

Chỉ xóa file khỏi repo là không đủ, vì lịch sử Git vẫn còn key.

## Việc 4 (7–8/12): Tạo bảng database

**Để làm gì:** tạo chỗ lưu hồ sơ, món ăn, nhật ký, nước, ảnh quét theo mục 6 trong `docs/tech-stack.md`.

1. Cài Supabase CLI, đăng nhập: `supabase login`.
2. Trong thư mục repo, trên nhánh `feat/database`, nhờ Claude Code:
   > Tạo migration cho các bảng trong `docs/tech-stack.md` mục 6. Bật RLS cho mọi bảng: `profiles`, `meal_logs`, `water_logs`, `scans` chỉ chủ tài khoản đọc/ghi; `foods` ai cũng đọc, không ai ghi từ trang web.
3. Liên kết với project dev: `supabase link --project-ref <mã project dev>` (mã nằm trong Project URL), nhập database password khi được hỏi.
4. Đưa bảng lên dev: `supabase db push`.
5. Kiểm tra trong **Table Editor**: các bảng đã có, cột **RLS** hiện đang bật.
6. Mở PR. Sau khi được duyệt và merge, liên kết sang project prod và chạy `supabase db push` lần nữa.

**Vì sao RLS quan trọng:** publishable key nằm công khai trong trang web. Nếu một bảng quên bật RLS, bất kỳ ai cũng có thể đọc hoặc xóa dữ liệu của người khác.

## Việc 5 (10/12): Logic Meal Picker

**Để làm gì:** chọn món gợi ý, đặt trong `src/lib/mealPicker.ts` để A gọi từ giao diện. (Công thức dinh dưỡng `nutrition.ts` do C làm; B duyệt PR của C.)

`mealPicker.ts`: lọc món theo ngân sách, chế độ ăn, cách ăn (ăn ngoài / tự nấu); chấm điểm theo phần dinh dưỡng còn thiếu trong ngày (lấy từ `nutrition.ts` của C và nhật ký); trả về 3–5 món kèm lý do. Nhờ Claude Code viết kèm **test tự động**, ví dụ: ngân sách 40.000 đ thì không món nào trong kết quả có giá trên 40.000 đ.

## Việc 6 (8–9/12): Nạp dữ liệu món

**Để làm gì:** đưa bảng món C nhập trên Google Sheets vào database.

1. D nhập món trên Google Sheet. C xuất ra CSV, chạy script kiểm tra dữ liệu, rồi mở PR thêm file `supabase/seed/foods.csv` (xem hướng dẫn của C).
2. B duyệt PR: xem dòng tóm tắt của script kiểm tra trong mô tả PR.
3. Nạp vào project dev bằng **Table Editor** → bảng `foods` → **Import data from CSV**, hoặc nhờ Claude Code viết script nạp.
4. Khi dữ liệu ổn, nạp vào prod.

## Việc 7 (11/12): Hàm `scan-food`

**Để làm gì:** nhận ảnh từ trang web, gửi Gemini, trả về món đoán được để người dùng xác nhận.

1. Nhánh `feat/scan-food`. Nhờ Claude Code:
   > Tạo Supabase Edge Function `scan-food`: nhận ảnh, đọc `GEMINI_API_KEY` từ secret, gửi Gemini (bản Flash có gói miễn phí) theo prompt trong `supabase/functions/scan-food/prompt.md` kèm danh sách tên món trong bảng `foods`, nhận JSON gồm tối đa 3 món đoán và độ tự tin. Chỉ người đã đăng nhập (kể cả ẩn danh) được gọi. Ghi kết quả vào bảng `scans`.
2. Prompt do C viết và đã thử trên AI Studio; B không tự sửa prompt, cần đổi thì báo C.
3. Đưa hàm lên dev: `supabase functions deploy scan-food`.
4. C thử lại 30 ảnh qua app thật và báo tỉ lệ đúng. Tối 11/12 cả nhóm quyết định theo mục 9 trong `docs/tech-stack.md`.

Nếu Gemini báo lỗi 429: đã chạm giới hạn gói miễn phí, chờ vài phút rồi thử lại; khi thử 30 ảnh, chụp cách nhau vài giây.

## Việc 8 (12–13/12, nếu nhóm chốt làm): Fridge Scanner

Dùng lại cách làm của `scan-food` với prompt của C (`supabase/functions/scan-fridge/prompt.md`): Gemini trả danh sách nguyên liệu → người dùng sửa nếu sai → tìm món tự nấu trong bảng `foods` có đủ nguyên liệu (so với cột `nguyen_lieu`), ưu tiên món bù phần còn thiếu trong ngày; liệt kê thêm món chỉ thiếu 1 nguyên liệu.

## Việc 9 (15–18/12): Giữ dữ liệu an toàn đến ngày nộp

- **15/12:** xuất dữ liệu prod ra file: **Table Editor** → từng bảng → **Export** → CSV. Lưu vào Google Drive của nhóm, **không** commit (có thể chứa dữ liệu người dùng thử).
- **15–18/12:** Supabase Free tạm dừng project nếu ít hoạt động khoảng 1 tuần. Mỗi ngày mở link demo và thao tác một lần. Trước buổi pitch, vào dashboard kiểm tra project đang chạy; nếu bị tạm dừng thì bấm khôi phục (mất vài phút).
- Trước 14/12 và buổi pitch: tăng giới hạn đăng nhập ẩn danh (mục 1.2).
