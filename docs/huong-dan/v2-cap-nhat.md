# Cập nhật v2 (7/12)

Nhóm đã chốt **v2: Kho thông minh, không ngân sách**. File này ghi phần thay đổi so với các hướng dẫn cũ trong thư mục này; chỗ nào khác thì làm theo file này. Cùng nội dung có trong Google Doc của nhóm (phần tô vàng cuối các tab). Các mục v2-1 đến v2-5 nhắc tới bên dưới là mục trong tab "v2 – Kho thông minh" của Google Doc.

Giao diện tham khảo: [demo v2](https://claude.ai/artifact/AVD4qdn3DBSVaDEPHqPgMT).

## Chung: trạng thái và lịch

Nhóm đã chốt v2 (Kho thông minh, không ngân sách): không làm việc riêng v1.

### Code đã có trên main (7/12)

- Hồ sơ, Nhật ký, công thức mục tiêu (bản tạm, chờ C chốt số), Tổng quan, Chụp ảnh (AI giả lập). Tất cả chạy bằng dữ liệu tạm trên trình duyệt, chưa cần Supabase. 54/54 test qua.
- B bắt đầu từ Việc 1 (Supabase), sau đó viết bản Supabase cho lớp dữ liệu trong src/data/. Không phải sửa màn hình.

### Lịch từ 8/12

- 8/12. A: Nhật ký chia bữa, ô chat ở nút +. B: Supabase, Gemini key, các bảng. C: chốt công thức (PR mới), prompt ước tính nhiều phần. D: sửa Sheet theo phần mới ở tab D.
- 9/12. A: Gợi ý món và Bộ lọc. B: lớp dữ liệu Supabase, nạp món. C: script kiểm tra dữ liệu, Food Scanner trên 10 ảnh. D: 30 ảnh món.
- 10/12. A: Kho và Đi chợ. B: logic Kho (trừ Kho, đủ hay thiếu đồ), Meal Picker. C: Food Scanner 30 ảnh, prompt AI gợi ý và 20 câu thử. D: sửa dữ liệu theo ghi chú của C.
- 11/12. A: nối AI thật vào Chụp ảnh và ô chat. B: các hàm scan-food, uoc-tinh, goi-y-loc. C: đo tỉ lệ đúng trên link web. D: dùng thử, ghi lỗi. Tối 11/12: chọn phần AI nâng cao (hóa đơn, ảnh tủ lạnh, công thức AI, menu quán).
- 12–13/12: làm phần nâng cao đã chọn. 14–15/12: sửa lỗi, chốt.

## A: giao diện

Giao diện theo demo v2; màu sắc và trang trí còn có thể đổi.

- Nhật ký: chia 4 bữa (sáng, trưa, tối, phụ), mỗi bữa có nút + Thêm. Calo 7 ngày nằm cuối trang, nút "Xem chi tiết" mở cửa sổ riêng.
- Nút + là ô chat "Mình đã ăn gì?": gõ tự do như "2 trứng chiên + 1 chén cơm", ra kcal từng phần và tổng, rồi Ghi vào bữa hoặc Lưu vào danh sách món. Có chọn bữa, chụp ảnh, thêm nước, "Ăn lại".
- Gợi ý món: hiện đủ món; chip Tất cả / Ăn ngoài / Tự nấu; ô "Nấu từ Kho"; nút Bộ lọc mở cửa sổ riêng (loại món, phong cách, dinh dưỡng, sắp xếp); nút ✦ AI gợi ý. Thẻ món có Ăn món này / Nấu món này / Thêm vào Đi chợ, Ghi đã ăn, Cách nấu. Phần này thay cho v2-4: không còn tab Lên món riêng.
- Kho: 2 tab Đang có và Đi chợ. Không hiện đồ co_san (gạo, gia vị, hành tỏi).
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
- Hàm mới goi-y-loc cho nút ✦ AI gợi ý: nhận một câu như "muốn món nhiều đạm, ít béo", trả JSON bộ lọc gồm loai, phong_cach, dinh_duong, sap_xep, tu_kho, tim, hieu_la, tu_choi. Chặn câu hỏi y tế trước khi gọi AI. Prompt do C viết. Dùng chung _shared/llm.ts như các hàm khác; lỗi thì trang web tự lọc bằng từ khóa.
- Không bắt buộc: các hàm AI đang lặp lại phần kiểm tra đăng nhập, CORS, giới hạn lượt và kiểm JSON. B có thể gộp thành 1 hàm nhận tham số task (scan-food, uoc-tinh, goi-y-loc…) để chỉ viết phần này một lần.
- Thứ tự: bảng và kho.ts, scan-food và uoc-tinh, Meal Picker và Đi chợ, goi-y-loc, rồi phần nâng cao chốt tối 11/12.

## C: prompt, công thức, kiểm tra dữ liệu

- Công thức (Việc 2 tab chính): PR #8 đã vào main với bản tạm. C chốt 3 chỗ "CHỜ C" và điền nguồn trên nhánh mới tạo từ main (ví dụ feat/chot-cong-thuc), rồi mở PR mới.
- Prompt ước tính (Việc 9 tab chính): thêm câu nhiều phần và số lượng, ví dụ "2 trứng", "nửa tô bún bò + 1 ly trà sữa". Bộ thử: 20 câu nhiều phần và 20 tên món lạ. Đo: tách đúng bao nhiêu phần, kcal lệch bao nhiêu %.
- Prompt AI gợi ý (mới, cho hàm goi-y-loc): trả JSON gồm loai (com, nuoc, banh, nhe, uong), phong_cach (viet, tay, healthy, ngot, chay), dinh_duong (dam, itkcal, itbeo), sap_xep (hop, kcal, dam), tu_kho (true hoặc false), tim (từ khóa tên món), hieu_la (câu ngắn: AI hiểu thế nào), tu_choi (lý do, nếu từ chối).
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
