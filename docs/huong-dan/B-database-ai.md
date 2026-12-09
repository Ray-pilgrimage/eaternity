# Hướng dẫn cho B – Database, logic, AI

Đọc [00-chung.md](00-chung.md) trước. B giữ các "chìa khóa" của dự án, nên đọc kỹ phần 3 về API key.

Đã chốt v2 (Kho thông minh, không ngân sách). File này gồm **toàn bộ việc của B**, đã gộp phần v2 (cập nhật 7/12): đọc từ trên xuống.

## Bắt đầu từ đâu (cập nhật 7/12)

A đã làm sẵn giao diện chạy bằng dữ liệu tạm (lưu trên trình duyệt) và AI giả lập. Màn hình chỉ lấy dữ liệu qua 2 "ổ cắm" trong thư mục `src/data/`; việc của B là làm bản thật cho 2 ổ cắm đó, **không phải sửa màn hình**.

- **Dữ liệu** (`src/data/kho.ts`): hồ sơ, món, nhật ký, nước, Kho, thực đơn. Bản tạm: `khoTam.ts`. B làm `khoSupabase.ts` sau Việc 4.
- **AI** (`src/data/ai.ts`): các hàm gọi AI. Bản tạm: `aiGia.ts`. B làm `aiSupabase.ts` sau Việc 7.

**Không còn là việc của B:** Meal Picker và logic Kho, Đi chợ. A viết các hàm này trong `src/lib/kho.ts`, `mealPicker.ts`, `diCho.ts`; B chỉ đưa dữ liệu từ bảng vào (Việc 6). C viết prompt và ví dụ JSON trả về cho các hàm AI; B lo phần chạy trên Supabase.

### Lịch của B (các việc đánh số theo đúng thứ tự này, đọc hết đến Việc 10)

- **Trưa 8/12:** xong Việc 1–3. Gửi A `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` qua tin nhắn riêng; `GEMINI_API_KEY` đã nằm trong Secrets.
- **8–9/12:** Việc 4 (tạo bảng) và `khoSupabase.ts`, Việc 5 (nạp món).
- **10/12:** Việc 6 (nối dữ liệu Kho, thực đơn), Việc 7 (`scan-food`).
- **11/12:** Việc 8 (`uoc-tinh`, `goi-y-loc`). Tối 11/12 cả nhóm chọn phần nâng cao.
- **12–13/12:** Việc 9 (phần nâng cao đã chọn). **14–18/12:** Việc 10 (sửa lỗi, chốt, giữ dữ liệu).
- **Mốc kiểm tra tối 9/12:** chưa xong bảng và `khoSupabase.ts` thì cả nhóm bàn lại; bỏ phần nâng cao trước, không bỏ phần chính.

Các PR #6, #7, #8, #9, #10 đã merge, B không cần duyệt lại.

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

## Việc 4 (8–9/12): Tạo bảng database

**Để làm gì:** tạo chỗ lưu hồ sơ, món ăn, nhật ký, nước, ảnh quét, Kho và thực đơn.

- Cài Supabase CLI, đăng nhập: `supabase login`.
- Trong thư mục repo, trên nhánh `feat/database`, nhờ Claude Code: "Đọc `src/types.ts`, `docs/tech-stack.md` mục 6 và mục Việc 4 trong file này. Tạo migration Supabase cho các bảng trong danh sách, tên cột đúng như chú thích snake_case trong `src/types.ts`. Bật RLS cho mọi bảng."
- Liên kết với project dev: `supabase link --project-ref <mã project dev>` (mã nằm trong Project URL), nhập database password khi được hỏi.
- Đưa bảng lên dev: `supabase db push`.
- Kiểm tra trong Table Editor: các bảng đã có, RLS đang bật.
- Mở PR. Sau khi được duyệt và merge, liên kết sang project prod và chạy `supabase db push` lần nữa.

### Danh sách bảng

- **profiles, meal_logs, water_logs, scans:** chỉ chủ tài khoản đọc, ghi. `meal_logs` có cột `bua` (sang, trua, toi, phu). Không có cột ngân sách. `profiles` có thêm cột `kcal_tu_chon` (số nguyên, để trống được): mục tiêu kcal người dùng tự sửa, ứng với `HoSo.kcalTuChon`.
- **foods:** ai cũng đọc, không ai ghi từ trang web. Chứa cả món ăn và nguyên liệu (`loai = nguyen_lieu`). Có thêm cột `nhom` và `so_ngay_bao_quan`; không có `gia_vnd`, `quan`. Không tạo bảng nguyên liệu riêng.
- **user_foods:** chỉ chủ tài khoản. Món người dùng lưu từ ô chat ở nút + và món AI ước tính đã được xác nhận. Cột giống foods, thêm `la_uoc_tinh`.
- **kho_lo:** chỉ chủ tài khoản. Mã nguyên liệu, số lượng, hạn dùng, nguồn nhập. Mỗi lần nhập là một lô; cùng món mua 2 lần là 2 lô. Hạn dùng = ngày nhập + `so_ngay_bao_quan`, người dùng sửa được. Không phân biệt ngăn mát, ngăn đông, kệ.
- **Đồ luôn có:** dòng foods có `nhom = co_san` (gạo, gia vị, hành tỏi) coi như luôn có, không vào Kho và không vào Đi chợ. Không cần bảng riêng.
- **recipes, recipe_ingredients:** công thức tự nấu (loại đạm, số phút, các bước, `nguon` là nhom hoặc ai) và nguyên liệu của từng công thức (mã + lượng). Ai cũng đọc.
- **plan_items:** chỉ chủ tài khoản. Món, ngày, bữa. Món có thể là công thức tự nấu hoặc món ăn ngoài (id trong foods). Danh sách Đi chợ tính từ bảng này.

**Tên cột (A đã thêm vào `src/types.ts`, 8/12):** tạo bảng đúng các tên này để `khoSupabase.ts` chỉ cần đổi snake_case sang camelCase.

| Bảng | Cột | Kiểu trong `src/types.ts` |
|---|---|---|
| foods, user_foods (thêm) | `dang_mon` (com, nuoc, banh, nhe, uong), `nhom` (co_san hoặc trống), `so_ngay_bao_quan` | `MonAn` |
| kho_lo | `id`, `user_id`, `mon_id` (id dòng nguyên liệu trong foods), `so_luong`, `ngay_nhap`, `han_dung`, `nguon_nhap` (tay, hoa_don, anh_do_moi, kiem_ke) | `LoKho` |
| recipes | `id`, `food_id` (dòng món trong foods mà công thức nấu ra; để ghi nhật ký khi bấm Nấu, có thể null), `ten`, `kcal`, `protein_g`, `carb_g`, `fat_g`, `loai_dam`, `so_phut`, `cac_buoc` (mảng chữ), `nguon` (nhom, ai) | `CongThuc` |
| recipe_ingredients | `recipe_id`, `mon_id`, `luong` (0 = chỉ cần có, ví dụ gia vị) | `NguyenLieuCongThuc` |
| plan_items | `id`, `user_id`, `ngay`, `bua`, `recipe_id` hoặc `food_id` (một trong hai) | `MucThucDon` |

- `so_luong` của kho_lo và `luong` của recipe_ingredients cùng một đơn vị cho mỗi nguyên liệu (quả, miếng, gói, g).
- `gia_vnd` và `ngan_sach_ngay` đã bỏ khỏi code. Bảng mới không tạo hai cột này.

**Vì sao RLS quan trọng:** publishable key nằm công khai trong trang web. Nếu một bảng quên bật RLS, bất kỳ ai cũng có thể đọc hoặc xóa dữ liệu của người khác.

**Sau Việc 4, làm `khoSupabase.ts`.** Nhờ Claude Code: "Đọc `src/data/kho.ts`, `src/data/khoTam.ts` và `src/lib/supabase.ts`. Viết `src/data/khoSupabase.ts` làm đúng interface Kho, đọc ghi các bảng Supabase, đổi tên cột snake_case sang camelCase. Rồi sửa dòng kho trong `src/data/index.ts`: dùng Supabase khi đã cấu hình, ngược lại dùng taoKhoTam. Không sửa file nào trong `src/pages`." Kiểm tra: chạy `npm run dev`, ghi 2 món ở Nhật ký, mở Table Editor thấy 2 dòng trong `meal_logs`.

## Việc 5 (9/12): Nạp dữ liệu món

**Để làm gì:** đưa bảng món D nhập trên Google Sheets vào database.

- D nhập món và nguyên liệu trên Google Sheet. C xuất ra CSV, chạy script kiểm tra dữ liệu, rồi mở PR thêm file `supabase/seed/foods.csv` (xem hướng dẫn của C).
- B duyệt PR: xem dòng tóm tắt của script kiểm tra trong mô tả PR.
- Nạp vào project dev bằng Table Editor → bảng foods → Import data from CSV, hoặc nhờ Claude Code viết script nạp.
- Khi dữ liệu ổn, nạp vào prod.

**Sửa 9/12 (lần 2):** bảng món đã hợp lệ (PR #32 đã merge). Không nạp CSV bằng Table Editor: cột `nguyen_lieu`, `nhan` trong bảng là mảng `text[]`, Table Editor không tách được dấu `;`. Thay vào đó:
1. `git pull` trên main. Thư mục `supabase/.temp` sẽ bị xóa khỏi máy (không còn commit nữa), nên chạy lại `npx supabase link --project-ref <mã project dev>`.
2. Supabase dev → **SQL Editor** → **New query** → dán toàn bộ nội dung `supabase/seed/foods.sql` → **Run**. Thấy "Success" là xong; Table Editor → foods có 168 dòng.
3. Xóa các dòng nguyên liệu tạm (nếu đã thêm) trước bước 2.
4. Ổn thì làm lại bước 2 trên prod.
File SQL chạy lại nhiều lần được (món trùng tên thì cập nhật số). Khi bảng món đổi: `npm run check-foods`, rồi `npm run foods-sql` để tạo lại file.

**Sửa 9/12:** bảng món của D chưa đạt kiểm tra (PR #32 đang nháp), nên làm Việc 6 rồi Việc 7 trước, quay lại Việc 5 khi PR #32 hết nháp. Việc 6 chỉ cần Việc 4 xong. Để thử Việc 6 trên dev, thêm tay vài dòng nguyên liệu vào bảng foods trong Table Editor (ví dụ Trứng gà, Sữa tươi, `loai` = nguyen_lieu, có `so_ngay_bao_quan`); xóa các dòng này trước khi nạp file thật. Không thêm dòng tạm vào prod.

## Việc 6 (10/12): Nối dữ liệu Kho và thực đơn

**Để làm gì:** A viết logic trong `src/lib/kho.ts`, `mealPicker.ts`, `diCho.ts`; các hàm chỉ nhận dữ liệu và trả kết quả, không gọi Supabase. B thêm vào `khoSupabase.ts` phần đọc ghi `kho_lo`, `plan_items`, `user_foods`, `recipes`, để các màn Kho, Gợi ý món, Lên món, Đi chợ chạy bằng dữ liệu thật.

- Logic đã có trong `src/lib/kho.ts` (trừ Kho `truKho`, món đủ đồ `trangThaiCongThuc`, cảnh báo `soLoCanhBao`), `src/lib/mealPicker.ts` (`chonMon`), `src/lib/diCho.ts` (`lapDanhSachDiCho`). Các hàm nhận mảng `LoKho`, `CongThuc`, `MucThucDon`; B chỉ cần đọc bảng ra đúng các kiểu này.
- Interface Kho đã có sẵn các hàm B cần làm cho Supabase (bản tạm trong `khoTam.ts` chạy được, dùng làm mẫu): `danhSachCongThuc` (recipes kèm recipe_ingredients), `danhSachLo`, `themLo`, `suaLo` (số lượng 0 thì xóa dòng), `xoaLo`, `thucDon`, `themThucDon` (đúng một trong `congThucId`, `monId`), `xoaThucDon`.
- Trừ Kho khi nấu: màn Gợi ý món đã tự gọi `truKho` rồi `suaLo` cho từng lô đổi số lượng; B chỉ cần `suaLo` ghi đúng.
- Kiểm tra: thêm 4 hộp sữa ở Kho, tải lại trang vẫn còn, Table Editor có dòng mới ở `kho_lo`. Lên một món cho ngày mai, có dòng mới ở `plan_items`.

## Việc 7 (10/12): Hàm scan-food

**Để làm gì:** nhận ảnh từ trang web, gửi Gemini, trả về món đoán được để người dùng xác nhận.

- Nhánh `feat/scan-food`. Nhờ Claude Code:
  - Tạo Supabase Edge Function `scan-food`: nhận ảnh, đọc `GEMINI_API_KEY` từ secret, gửi Gemini (bản Flash có gói miễn phí) theo prompt trong `supabase/functions/scan-food/prompt.md` kèm danh sách tên món trong bảng foods, nhận JSON gồm tối đa 3 món đoán và độ tự tin. Chỉ người đã đăng nhập (kể cả ẩn danh) được gọi. Ghi kết quả vào bảng scans.
  - Chuỗi model dùng chung: viết `supabase/functions/_shared/llm.ts`. Hàm thử lần lượt các model trong secret `LLM_CHAIN`, mỗi model chờ tối đa `LLM_TIMEOUT` giây. Gặp lỗi 429, 503, 404 hoặc hết giờ thì chuyển sang model kế; gặp 400, 401, 403 thì dừng ngay (lỗi do yêu cầu hoặc key, đổi model không giúp được). Hết cả chuỗi: trả thông báo "AI đang bận, hãy chọn món từ danh sách". Các hàm AI khác đều dùng chung file này.
  - Kiểm tra JSON đầu ra: AI trả sai định dạng thì coi như lỗi, không ghi vào database.
  - Cache theo hash ảnh: cùng một ảnh gửi lại thì trả kết quả đã lưu, không gọi Gemini lần nữa.
  - Giới hạn lượt gọi theo tài khoản, ví dụ 20 lần/giờ (con số minh họa, B chọn con số thật), để một người không dùng hết hạn mức của cả nhóm.
  - CORS: chỉ cho trang web của nhóm (localhost khi dev và link Vercel) gọi hàm.
  - Món AI nhận ra nhưng không có trong bảng foods: hàm trả kèm kcal, protein, carb, fat ước tính và `la_uoc_tinh = true`. Khi người dùng xác nhận (có thể sửa số), lưu món đó vào user_foods để lần sau không phải gọi AI.
- Prompt và ví dụ JSON trả về do C viết. B không tự sửa prompt, cần đổi thì báo C.
  - **Sửa 9/12:** prompt bản v1 và ví dụ đã có ở `supabase/functions/scan-food/` (`prompt.md`, `vi-du.json`). Gửi Gemini ảnh kèm đoạn `DANH_SACH_MON:` (mỗi dòng một `ten_mon` của món `loai = mon_an`). Trong `aiSupabase.ts`, đổi kết quả sang `MonAIDoan[]` bằng `kiemTraKetQuaScan` (`src/lib/scanFood.ts`); hàm trả null thì báo "chưa nhận ra, hãy chọn món từ danh sách".
- Đưa hàm lên dev: `supabase functions deploy scan-food`.
- **Sau đó làm `aiSupabase.ts`.** Trang web đã thu nhỏ ảnh còn JPEG cạnh dài 1024 px trước khi gửi. Nhờ Claude Code: "Đọc `src/data/ai.ts`, `src/data/aiGia.ts` và kiểu MonAIDoan, KetQuaAI trong `src/types.ts`. Viết `src/data/aiSupabase.ts` gọi Edge Function `scan-food`, trả về `KetQuaAI<MonAIDoan[]>`; mọi lỗi (hết lượt, mất mạng, JSON sai) trả `{ ok: false, thongBao }` bằng tiếng Việt, không ném lỗi; laGia là false. Rồi sửa dòng ai trong `src/data/index.ts`." Kiểm tra: màn Chụp ảnh không còn banner vàng "giả lập", chụp 1 món thật ra đúng tên.
- C thử lại 30 ảnh qua app thật và báo tỉ lệ đúng trước tối 11/12.
- **Không bắt buộc:** các hàm AI lặp lại phần kiểm tra đăng nhập, CORS, giới hạn lượt và kiểm JSON. B có thể gộp thành 1 hàm `ai` nhận tham số task (scan-food, uoc-tinh, goi-y-loc…) để chỉ viết phần này một lần; C viết phần xử lý riêng của từng task.

Lỗi 429 nghĩa là model đang dùng đã hết lượt của gói miễn phí; chuỗi model sẽ tự chuyển sang model kế. Nếu cả chuỗi đều hết lượt thì chờ vài phút. Khi thử 30 ảnh, chụp cách nhau vài giây. Dev và prod dùng chung một key nên chung hạn mức: tránh test hàng loạt trên dev vào 14–15/12.

## Việc 8 (11/12): Hàm uoc-tinh và goi-y-loc

Làm giống `scan-food`: dùng `_shared/llm.ts`, kiểm tra JSON, giới hạn lượt gọi, CORS; chỉ người đã đăng nhập (kể cả ẩn danh) được gọi; Gemini key chỉ nằm trong Secrets. Prompt và ví dụ JSON do C viết.

- **uoc-tinh:** nhận câu tự do nhiều phần, ví dụ "2 trứng chiên + 1 chén cơm"; trả danh sách phần, mỗi phần có tên, số lượng, kcal, protein, carb, fat, `la_uoc_tinh`. Trang web tra foods và user_foods trước, chỉ gửi AI phần không tìm thấy. Hàm này cũng nhận câu What-if. Với ô "Mình đã ăn gì?", app đã tự tách câu và số lượng (`src/lib/ghiBangChu.ts`), nên hàm chỉ nhận danh sách phần không tìm thấy, dạng `[{ ten, don_vi }]`, và trả đúng thứ tự `[{ ten_mon, khau_phan, kcal, protein_g, carb_g, fat_g }]` cho 1 đơn vị. Giao diện app là `ai.uocTinh` trong `src/data/ai.ts`; bản giả để so ở `src/data/aiGia.ts`.
  - **Sửa 9/12:** prompt và ví dụ JSON đã có ở `supabase/functions/uoc-tinh/` (`prompt.md`, `vi-du.json`). Hàm nhận `{ che_do: "phan", cac_phan }` hoặc `{ che_do: "what_if", cau }`. Kết quả `phan` nằm trong `ket_qua`; một phần AI không hiểu trả `{ loi: "khong_hieu", ly_do }` thay cho số, app hiện "chưa hiểu, hãy chọn món bằng tay" cho riêng phần đó.
  - **Sửa 9/12:** prompt và ví dụ JSON của `goi-y-loc` đã có ở `supabase/functions/goi-y-loc/`. Hàm nhận `{ cau, bua }`, trả bộ lọc theo `vi-du.json`; trang web kiểm lại bằng `kiemTraBoLocAI` (`src/lib/goiYLoc.ts`), hàm chỉ cần kiểm JSON parse được.
- **goi-y-loc** (nút ✦ AI gợi ý): nhận một câu như "muốn món nhiều đạm, ít béo", trả JSON bộ lọc gồm dang_mon, phong_cach, dinh_duong, sap_xep, tu_kho, tim, hieu_la, tu_choi. Chặn câu hỏi y tế trước khi gọi AI. Lỗi thì trang web tự lọc bằng từ khóa.
- Đưa lên dev: `supabase functions deploy uoc-tinh` và `supabase functions deploy goi-y-loc`.

## Việc 9 (12–13/12, chọn tối 11/12): Phần nâng cao

Chỉ làm khi phần chính đã chạy trên link web. Nguyên tắc: AI chỉ nhận diện hoặc chọn mã có sẵn; số dinh dưỡng và hạn dùng lấy từ bảng, không lấy từ AI. Mỗi hàm làm giống Việc 7, prompt của C.

- **scan-kho** (nhập Kho bằng ảnh): một hàm, 3 chế độ: hóa đơn, ảnh đồ mới mua, kiểm kê tủ lạnh. Gemini chỉ được trả mã nguyên liệu có trong foods, số lượng, đơn vị, độ tự tin; dòng không phải thực phẩm trả null. AI không đọc hạn in trên bao bì. Chỉ ghi vào `kho_lo` sau khi người dùng xác nhận.
- **scan-menu** (menu quán): nhận ảnh menu, trả danh sách món kèm giá in trên menu (chỉ để hiện). Món khớp foods dùng số của D, món lạ kèm số ước tính (`la_uoc_tinh = true`). Trang web xếp Nên chọn / Được / Không hợp bằng Meal Picker.
- **tao-cong-thuc** (công thức AI): nhận nguyên liệu người dùng muốn nấu; AI trả tên món, mã nguyên liệu + lượng, các bước; app tự tính kcal từ foods. Lưu vào recipes (`nguon = ai`) để lần sau không gọi AI.
- **Trợ lý chat:** làm sau cùng, chỉ khi xong phần chính; hướng dẫn riêng khi đến lúc.
- **Nhắc hạn dùng bằng thông báo đẩy (Web Push):** làm cuối cùng, bỏ nếu không kịp. Edge Function `nhac-han-dung` chạy theo giờ bằng pg_cron, gửi thông báo nếu có đồ sắp hết hạn. Cần bảng `push_subscriptions` và cột nhắc hạn trong profiles. Khóa VAPID để trong Secrets như Gemini key, không đặt vào biến `VITE_`. Cảnh báo hạn dùng trong app vẫn có (A làm).

## Việc 10 (14–18/12): Giữ dữ liệu an toàn đến ngày nộp

- 15/12: xuất dữ liệu prod ra file: Table Editor → từng bảng → Export → CSV. Lưu vào Google Drive của nhóm, không commit (có thể chứa dữ liệu người dùng thử).
- 15–18/12: Supabase Free tạm dừng project nếu ít hoạt động khoảng 1 tuần. Mỗi ngày mở link demo và thao tác một lần. Trước buổi pitch, vào dashboard kiểm tra project đang chạy; nếu bị tạm dừng thì bấm khôi phục (mất vài phút).
- Trước 14/12 và buổi pitch: tăng giới hạn đăng nhập ẩn danh (mục 1.2).
