# Hướng dẫn cho A – Giao diện và deploy

Đọc [00-chung.md](00-chung.md) trước. Mọi việc dưới đây làm trên nhánh riêng và mở PR.

Đã chốt v2 (Kho thông minh, không ngân sách). File này gồm **toàn bộ việc của A**, đã gộp phần v2 (cập nhật 7/12): đọc từ trên xuống.

### Lịch của A (các việc đánh số theo đúng thứ tự này, đọc hết đến Việc 8)

- **8/12:** Việc 2 (nhận URL và key Supabase từ B), Việc 4: Nhật ký chia bữa, ô chat ở nút +.
- **9/12:** Việc 4: Gợi ý món, Bộ lọc, Lên món; bắt đầu Việc 5 (logic Kho).
- **10/12:** Việc 4: Kho, Đi chợ, cảnh báo hạn dùng; xong Việc 5.
- **11/12:** Việc 6 (nối AI thật). Tối 11/12 cả nhóm chọn phần nâng cao.
- **12–13/12:** Việc 7 (phần nâng cao đã chọn). **14–15/12:** sửa lỗi, chốt. Việc 8 (theo dõi deploy) làm sau mỗi PR.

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

## Việc 2 (trưa 8/12): Nhận thông tin Supabase từ B

**Để làm gì:** để web trên máy A đọc/ghi được database.

1. B gửi 2 giá trị: `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` (gửi qua tin nhắn riêng, không đăng lên nhóm công khai).
2. Trong thư mục repo, copy `.env.example` thành `.env.local`, điền 2 giá trị vào.
3. `.env.local` chỉ nằm trên máy A, Git đã được cấu hình để không đẩy lên.

**Quan trọng:** mọi biến bắt đầu bằng `VITE_` sẽ bị đưa vào trang web và ai cũng xem được. Hai giá trị trên được thiết kế để công khai nên không sao. **Không bao giờ đặt Gemini key thành biến `VITE_...`**: Gemini key chỉ nằm ở Supabase (B lo).

## Việc 3 (7/12): Đã xong

Đã merge: khung web, kiểu dữ liệu chung (`src/types.ts`), lớp dữ liệu `src/data/` (dữ liệu tạm, AI giả lập), Hồ sơ, Nhật ký, Tổng quan, Chụp ảnh. 54/54 test qua.

**Quy tắc giao diện** (giữ cho mọi màn hình):

- Chữ tiếng Việt, gom vào `src/i18n/vi.ts`.
- Mọi chỗ có số dinh dưỡng có dòng "Số liệu là ước tính, không thay thế tư vấn y tế."
- Thiết kế cho máy tính trước (1280–1440 px, menu bên trái), rồi kiểm tra trên điện thoại (375 px, thanh điều hướng dưới). Khung chung tự đổi ở mốc 1024 px.
- Ít chữ: không ghi chú kiểu "đây là demo"; hướng dẫn để sau nút 💡; danh sách dùng gạch đầu dòng.
- Xem trên điện thoại khi đang làm: `npm run dev -- --host`, điện thoại và máy tính cùng wifi, mở `http://<IP máy tính>:5173`.

## Việc 4 (8–10/12): Màn hình v2 theo demo

**Để làm gì:** dựng các màn hình theo demo v2. Màu sắc và trang trí còn có thể đổi. Cách làm với Claude Code: mô tả từng màn hình, làm từng phần nhỏ, chạy thử sau mỗi phần.

- **Nhật ký (8/12):** chia 4 bữa (sáng, trưa, tối, phụ), mỗi bữa có nút + Thêm. Calo 7 ngày nằm cuối trang, nút "Xem chi tiết" mở cửa sổ riêng.
- **Nút + là ô chat "Mình đã ăn gì?" (8/12):** gõ tự do như "2 trứng chiên + 1 chén cơm", ra kcal từng phần và tổng, rồi Ghi vào bữa hoặc Lưu vào danh sách món. Có chọn bữa, chụp ảnh, thêm nước. Không làm "Ăn lại". Khi AI quét món, khẩu phần có Nửa / 1 / 1,5 / 2 / 3 phần và ô nhập số (0,25 đến 20).
- **Gợi ý món (9/12):** hiện đủ món; chip Tất cả / Ăn ngoài / Tự nấu; ô "Nấu từ Kho"; nút Bộ lọc mở cửa sổ riêng (loại món, phong cách, dinh dưỡng, sắp xếp); nút ✦ AI gợi ý. Bấm thẻ món mở cửa sổ phóng to: kcal, % mục tiêu ngày, thanh protein/carb/fat, kcal còn lại sau khi ăn; nút Ăn món này / Nấu món này / Thêm vào Đi chợ nằm trong cửa sổ đó.
- **Lên món (9/12):** 2 tab Tự nấu (công thức xếp theo đồ nhà có; lọc loại thịt, Á/Âu, thời gian) và Ăn ngoài (ô tìm món, chọn hôm nay hoặc ngày mai và bữa, Thêm vào thực đơn). Món ăn ngoài trong thực đơn có nút Ăn thay cho Nấu. Thẻ Hôm nay nấu trên Tổng quan.
- **Kho (10/12):** 2 tab Đang có và Đi chợ. Lô xếp theo hạn dùng (quá hạn, dùng ngay, trong 3 ngày, còn dài); mỗi lô có − / +, Dùng hết, Bỏ đi, sửa hạn. Không hiện đồ co_san (gạo, gia vị, hành tỏi). Thêm đồ bằng tay: chọn số lượng trước khi thêm (ví dụ 4 hộp sữa), hạn dùng tự điền.
- **Đi chợ (10/12):** nguyên liệu còn thiếu của các món đã lên, nút Đã mua.
- **Cảnh báo hạn dùng trong app (10/12):** thẻ đầu Tổng quan đổi màu khi có đồ hết hạn hôm nay hoặc ngày mai; số đỏ trên mục Kho.

## Việc 5 (9–10/12): Logic Kho, Meal Picker, Đi chợ

**Để làm gì:** chuyển logic đã chạy trong demo sang code thật, để B chỉ cần nối dữ liệu.

- Viết `src/lib/kho.ts` (trừ Kho theo lô hết hạn sớm nhất trước; món đủ đồ hay thiếu gì), `src/lib/mealPicker.ts` (chấm điểm theo trọng số C chốt), `src/lib/diCho.ts` (nguyên liệu thiếu của các món đã lên, trừ đồ đang có và đồ co_san), kèm test như các file `src/lib/*.test.ts` hiện có.
- Các hàm chỉ nhận dữ liệu và trả kết quả, không gọi Supabase.
- Cập nhật `src/types.ts`: thêm kiểu cho kho_lo, recipes, plan_items và cột nhom, so_ngay_bao_quan; bỏ giaVnd, nganSachNgay; thêm nhãn mon_tay.
- Mở PR; B xem các hàm cần dữ liệu dạng nào, C viết thêm test trọng số.

## Việc 6 (11/12): Nối AI thật

- Chụp ảnh: dùng `aiSupabase.ts` của B (hàm scan-food) thay AI giả lập.
- Ô chat ở nút +: gọi hàm uoc-tinh cho phần không có trong foods và user_foods. Món AI ước tính luôn có nhãn ✦ AI ước tính, cho sửa số trước khi lưu.
- Nút ✦ AI gợi ý: gọi hàm goi-y-loc; lỗi thì tự lọc bằng từ khóa.

## Việc 7 (12–13/12, chọn tối 11/12): Phần nâng cao

- **Nhập Kho bằng ảnh:** chụp hóa đơn, chụp đồ mới mua, kiểm kê tủ lạnh (hàm scan-kho). Bảng xác nhận: bỏ dòng sai, sửa số lượng và hạn dùng; dòng AI không chắc hiện cảnh báo.
- **Menu quán:** nút trong Gợi ý món; danh sách món kèm nhãn Nên chọn / Được / Không hợp (hàm scan-menu).
- **Công thức AI:** ô ✦ "Muốn nấu với…" trong Lên món gọi hàm tao-cong-thuc; công thức có nhãn ✦.
- **What-if:** người dùng gõ hoặc chọn một thay đổi (ví dụ "thay trà sữa bằng nước lọc trong 30 ngày") và xem chênh lệch kcal bằng biểu đồ trước–sau (Recharts). Câu gõ tay gọi hàm uoc-tinh để tách món, rồi tính bằng hàm What-if của C. Ghi rõ đây là mô phỏng, không phải dự đoán y khoa. Kiểm tra số: giảm 140 kcal/ngày × 30 ngày = 4.200 kcal.
- **Trợ lý chat:** làm sau cùng, chỉ khi xong phần chính. Hỏi vài câu trước, ra thực đơn chia theo bữa kèm lời khuyên và nút tạo bộ lọc cho từng bữa (theo demo). Gọi Gemini qua `_shared/llm.ts` của B, không gọi thẳng từ trang web. Câu trả lời về dinh dưỡng ghi rõ là ước tính.
  - **Sửa 9/12:** đã làm sớm (nhánh `feat/tro-ly`): trang `/tro-ly` (máy tính: menu trái; điện thoại: nút ✦ Trợ lý trên đầu trang) và hàm `supabase/functions/tro-ly/`. AI chỉ chọn mã món trong danh sách app gửi lên; số kcal, protein lấy từ bảng. Chưa có Supabase thì chạy chế độ giả lập. Cần deploy hàm `tro-ly` lên dev để thử AI thật. Khi B xong `_shared/llm.ts`, đổi hàm sang dùng file đó.
- **Thông báo đẩy:** làm cuối cùng, bỏ nếu không kịp. Hồ sơ có bật hoặc tắt nhắc, giờ nhắc, nút xin quyền thông báo.

## Việc 8 (mỗi PR): Theo dõi deploy

- Mỗi PR: Vercel tự để lại bình luận có link xem thử. Gửi link này cho người duyệt.
- Sau khi merge: kiểm tra link chính có cập nhật chưa (vài phút).
- Deploy lỗi: mở Vercel → project → Deployments → bấm bản lỗi → đọc Build Logs, dán đoạn lỗi cho Claude Code hỏi cách sửa.
- Đổi biến môi trường trên Vercel thì phải deploy lại mới có hiệu lực.
