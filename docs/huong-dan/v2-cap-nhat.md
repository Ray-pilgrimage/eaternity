# Cập nhật v2 (7/12)

> **A, B, C không cần đọc file này nữa:** phần v2 đã gộp vào file riêng của từng người ([A](A-giao-dien-deploy.md), [B](B-database-ai.md), [C](C-ai-cong-thuc-du-lieu.md)). File này còn dùng cho D.

Nhóm đã chốt **v2: Kho thông minh, không ngân sách**. File này ghi phần thay đổi so với các hướng dẫn cũ trong thư mục này; chỗ nào khác thì làm theo file này. Cùng nội dung có trong Google Doc của nhóm (phần tô vàng cuối các tab). Các mục v2-1 đến v2-5 nhắc tới bên dưới là mục trong tab "v2 – Kho thông minh" của Google Doc.

Giao diện tham khảo: [demo v2](https://claude.ai/artifact/AVD4qdn3DBSVaDEPHqPgMT).

## Chung: trạng thái và lịch

Nhóm đã chốt v2 (Kho thông minh, không ngân sách): không làm việc riêng v1.

### Code đã có trên main (7/12)

- Hồ sơ, Nhật ký, công thức mục tiêu (bản tạm, chờ C chốt số), Tổng quan, Chụp ảnh (AI giả lập). Tất cả chạy bằng dữ liệu tạm trên trình duyệt, chưa cần Supabase. 54/54 test qua.
- B bắt đầu từ Việc 1 (Supabase), sau đó viết bản Supabase cho lớp dữ liệu trong src/data/. Không phải sửa màn hình.

### Lịch từ 8/12

- 8/12. A: Nhật ký chia bữa, ô chat ở nút +. B: Supabase (xong trưa 8/12), Gemini key, các bảng. C: chốt công thức (PR mới), prompt ước tính nhiều phần. D: sửa Sheet theo phần mới ở tab D.
- 9/12. A: Gợi ý món và Bộ lọc. B: lớp dữ liệu Supabase, nạp món. C: script kiểm tra dữ liệu, Food Scanner trên 10 ảnh. D: 30 ảnh món.
- 10/12. A: Kho và Đi chợ, logic kho.ts, mealPicker.ts, diCho.ts (chuyển từ B, xem mục cuối). B: nối các bảng vào logic đó. C: Food Scanner 30 ảnh, prompt AI gợi ý và 20 câu thử. D: sửa dữ liệu theo ghi chú của C.
- 11/12. A: nối AI thật vào Chụp ảnh và ô chat. B: các hàm scan-food, uoc-tinh, goi-y-loc. C: đo tỉ lệ đúng trên link web. D: dùng thử, ghi lỗi. Tối 11/12: chọn phần AI nâng cao (hóa đơn, ảnh tủ lạnh, công thức AI, menu quán).
- 12–13/12: làm phần nâng cao đã chọn. 14–15/12: sửa lỗi, chốt.

## A: giao diện

Giao diện theo demo v2; màu sắc và trang trí còn có thể đổi.

- Nhật ký: chia 4 bữa (sáng, trưa, tối, phụ), mỗi bữa có nút + Thêm. Calo 7 ngày nằm cuối trang, nút "Xem chi tiết" mở cửa sổ riêng.
- Nút + là ô chat "Mình đã ăn gì?": gõ tự do như "2 trứng chiên + 1 chén cơm", ra kcal từng phần và tổng, rồi Ghi vào bữa hoặc Lưu vào danh sách món. Có chọn bữa, chụp ảnh, thêm nước. Không làm "Ăn lại". Khi AI quét món, khẩu phần có Nửa / 1 / 1,5 / 2 / 3 phần và ô nhập số (0,25 đến 20).
- Gợi ý món: hiện đủ món; chip Tất cả / Ăn ngoài / Tự nấu; ô "Nấu từ Kho"; nút Bộ lọc mở cửa sổ riêng (loại món, phong cách, dinh dưỡng, sắp xếp); nút ✦ AI gợi ý. Bấm vào thẻ món (ở Gợi ý món, menu quán, Lên món) mở cửa sổ phóng to có kcal, % mục tiêu ngày, thanh protein/carb/fat, kcal còn lại sau khi ăn; nút Ăn món này / Nấu món này / Thêm vào Đi chợ nằm trong cửa sổ đó.
- Lên món: 2 tab Tự nấu (công thức, như v2-4) và Ăn ngoài (ô tìm món, chọn ngày hôm nay/ngày mai và bữa, Thêm vào thực đơn). Món ăn ngoài trong thực đơn có nút Ăn thay cho Nấu.
- Kho: 2 tab Đang có và Đi chợ. Không hiện đồ co_san (gạo, gia vị, hành tỏi). Thêm đồ bằng tay: chọn số lượng trước khi thêm (ví dụ 4 hộp sữa), hạn dùng tự điền.
- Nhập kho và cảnh báo hạn dùng: giữ như v2-2, v2-3. Thông báo đẩy làm sau cùng, chỉ khi còn thời gian.
- Thứ tự: Nhật ký và ô chat, Gợi ý món, Kho và Đi chợ, nối AI thật, rồi phần nâng cao.

## B: database, logic, AI

### Bảng

- Không tạo bảng nguyen_lieu riêng: nguyên liệu nằm chung bảng foods, với loai = nguyen_lieu. Bảng foods thêm cột nhom và so_ngay_bao_quan; bỏ gia_vnd, quan.
- Không tạo bảng kho_luon_co: dòng có nhom = co_san coi như luôn có, không vào Kho và không vào Đi chợ.
- kho_lo: hạn dùng = ngày nhập + so_ngay_bao_quan của nguyên liệu, người dùng sửa được. Không phân biệt ngăn mát, ngăn đông, kệ.
- Thêm bảng user_foods (chỉ chủ tài khoản đọc, ghi): món người dùng lưu từ ô chat ở nút +.
- plan_items là bảng bắt buộc (không còn "nếu làm Lên món"): món, ngày, bữa. Danh sách Đi chợ = nguyên liệu còn thiếu của các món trong plan_items.
- meal_logs có cột bua: sang, trua, toi, phu (đã có trong src/types.ts).

### Logic

- Meal Picker: giữ cách chấm ở v2-2. Thêm: khi bật "Nấu từ Kho", món đủ đồ xếp trước, món thiếu ít xếp sau; trừ điểm món vượt kcal còn lại; không gợi ý đồ uống cho bữa chính.
- Thông báo đẩy (v2-4): làm sau cùng, chỉ khi còn thời gian. Trước hết hiện cảnh báo trong app.

### Hàm AI

- uoc-tinh nhận câu tự do nhiều phần, ví dụ "2 trứng chiên + 1 chén cơm", trả danh sách phần, mỗi phần có tên, số lượng, kcal, protein, carb, fat, la_uoc_tinh. Trang web tra foods và user_foods trước, chỉ gửi AI phần không tìm thấy.
- Hàm mới goi-y-loc cho nút ✦ AI gợi ý: nhận một câu như "muốn món nhiều đạm, ít béo", trả JSON bộ lọc gồm dang_mon, phong_cach, dinh_duong, sap_xep, tu_kho, tim, hieu_la, tu_choi. Chặn câu hỏi y tế trước khi gọi AI. Prompt do C viết. Dùng chung _shared/llm.ts như các hàm khác; lỗi thì trang web tự lọc bằng từ khóa.
- Không bắt buộc: các hàm AI đang lặp lại phần kiểm tra đăng nhập, CORS, giới hạn lượt và kiểm JSON. B có thể gộp thành 1 hàm nhận tham số task (scan-food, uoc-tinh, goi-y-loc…) để chỉ viết phần này một lần.
- Thứ tự: bảng và lớp dữ liệu, scan-food và uoc-tinh, goi-y-loc, rồi phần nâng cao chốt tối 11/12. Logic Kho, Meal Picker, Đi chợ do A viết (xem mục cuối).

## C: prompt, công thức, kiểm tra dữ liệu

- Công thức (Việc 2 tab chính): PR #8 đã vào main với bản tạm. C chốt 3 chỗ "CHỜ C" và điền nguồn trên nhánh mới tạo từ main (ví dụ feat/chot-cong-thuc), rồi mở PR mới.
- Prompt ước tính (Việc 9 tab chính): thêm câu nhiều phần và số lượng, ví dụ "2 trứng", "nửa tô bún bò + 1 ly trà sữa". Bộ thử: 20 câu nhiều phần và 20 tên món lạ. Đo: tách đúng bao nhiêu phần, kcal lệch bao nhiêu %.
- Prompt AI gợi ý (mới, cho hàm goi-y-loc): trả JSON gồm dang_mon (com, nuoc, banh, nhe, uong; không phải cột loai của bảng món), phong_cach (viet, tay, healthy, ngot, chay), dinh_duong (dam, itkcal, itbeo), sap_xep (hop, kcal, dam), tu_kho (true hoặc false), tim (từ khóa tên món), hieu_la (câu ngắn: AI hiểu thế nào), tu_choi (lý do, nếu từ chối).
- 20 câu thử cho AI gợi ý: 12 câu bình thường, 4 câu khó hiểu (phải để trống bộ lọc, không đoán), 4 câu y tế hoặc ngoài chủ đề (phải trả tu_choi). Lưu vào supabase/functions/goi-y-loc/prompt.md, mở PR cho B.
- Healthy không còn là nhãn: app tự tính từ số (không phải đồ uống, tối đa 500 kcal, fat tối đa 15 g, protein từ 15 g hoặc nhiều rau). C kiểm tra ngưỡng này có hợp lý không.
- Script kiểm tra dữ liệu: thêm nhãn mon_tay; nhom chỉ nhận co_san hoặc để trống; dòng nguyên liệu (trừ co_san) phải có so_ngay_bao_quan; bỏ kiểm tra gia_vnd.
- Meal Picker (v2-2): giữ trọng số; thêm test "khi bật Nấu từ Kho, món đủ đồ xếp trên món thiếu đồ".

## D: sửa bảng món

Bảng món vẫn là một Sheet, nguyên liệu nhập chung với loai = nguyen_lieu (không cần Sheet nguyen_lieu riêng).

- Cột giữ: ten_mon, loai, khau_phan, khau_phan_g, kcal, protein_g, carb_g, fat_g, khu_vuc, nguyen_lieu, nhan, nguon.
- Cột thêm: nhom (ghi co_san cho cơm trắng, nước mắm, dầu ăn, hành lá, hành tím tỏi, sả ớt, dầu ô liu; còn lại để trống) và so_ngay_bao_quan (số ngày để tủ lạnh, chỉ cho dòng nguyên liệu, trừ co_san).
- Cột bỏ: gia_vnd, quan, ghi_chu. Nội dung ghi_chu chuyển sang nguon.
- Nhãn chỉ dùng: chay, nhieu_dam, it_dau_mo, nhieu_rau, nhieu_duong, do_uong, an_sang, mon_tay. Bỏ healthy, it_kcal, it_carb.
- Tên trong cột nguyen_lieu phải giống hệt tên một dòng nguyên liệu.
- Danh sách lỗi cụ thể theo từng tab của Sheet nằm ở Google Doc, tab "D · v2 – Kho thông minh", phần tô vàng cuối tab.

## Cập nhật tối 7/12: giảm việc cho B

B đang cài công cụ và tạo Supabase, dự kiến xong **trưa 8/12**. Để B tập trung vào Supabase, bảng và hàm AI, nhóm chia lại như sau.

### 1. A viết logic Kho, Meal Picker, Đi chợ

- A chuyển logic đã chạy trong demo sang `src/lib/kho.ts`, `src/lib/mealPicker.ts`, `src/lib/diCho.ts`, kèm test như các file `src/lib/*.test.ts` hiện có.
- Các hàm chỉ nhận dữ liệu và trả kết quả, không gọi Supabase. B chỉ cần nối dữ liệu từ bảng vào.
- Nội dung: trừ Kho theo lô hết hạn trước; món đủ đồ hay thiếu gì; chấm điểm Meal Picker (giữ trọng số v2-2, món đủ đồ xếp trước khi bật Nấu từ Kho); danh sách Đi chợ từ plan_items trừ đồ đang có và đồ co_san.
- Việc 5 (Meal Picker) và phần logic Kho trong lịch của B chuyển sang A. C vẫn duyệt trọng số và viết test như cũ.

### 2. C phụ B làm hàm AI

- C viết phần prompt và kiểm JSON vào/ra cho hàm AI (scan-food, uoc-tinh, goi-y-loc): mỗi task một file `prompt.md` và một ví dụ JSON trả về.
- B lo phần chạy trên Supabase: đăng nhập, giới hạn lượt, gọi Gemini bằng key trong Secrets. Nếu B gộp các hàm thành một hàm `ai` nhận tham số task thì C viết phần xử lý riêng của từng task trong đó.
- Gemini key chỉ nằm trong Supabase Secrets. Không đặt thành biến `VITE_`, không commit.

### 3. Cắt phạm vi

- Thông báo đẩy (Web Push): làm cuối cùng, bỏ nếu không kịp. Cảnh báo hạn dùng trong app vẫn làm.
- Trợ lý chat (trong demo): chỉ làm sau khi xong phần chính (Nhật ký, Gợi ý món, Kho, Đi chợ, AI thật).

### Lịch B mới

- Trưa 8/12: Supabase chạy, gửi A 2 giá trị `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`; Gemini key đã lưu vào Secrets.
- 8–9/12: tạo bảng (theo mục "B: database" ở trên), nạp dữ liệu món, lớp dữ liệu Supabase trong `src/data/`.
- 10–11/12: scan-food, uoc-tinh, goi-y-loc (prompt của C).
- **Mốc kiểm tra tối 9/12:** nếu B chưa xong bảng và lớp dữ liệu, cả nhóm bàn lại; bỏ bớt phần nâng cao trước, không bỏ phần chính.
