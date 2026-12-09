# Hướng dẫn cho C – Prompt AI và công thức dinh dưỡng

Đọc [00-chung.md](00-chung.md) trước. C có ba việc chính:
1. **Prompt và đánh giá AI:** viết câu lệnh cho Gemini để nhận diện món ăn (Food Scanner), đo độ chính xác.
2. **Công thức dinh dưỡng:** file `src/lib/nutrition.ts` và test tự động.
3. **Kiểm tra dữ liệu món tự động:** script soát lỗi bảng món của D trước khi nạp vào database.

C cũng là người đưa dữ liệu món của D vào repo (Việc 5).

Đã chốt v2 (Kho thông minh, không ngân sách). File này gồm **toàn bộ việc của C**, đã gộp phần v2 (cập nhật 7/12): đọc từ trên xuống.

**C phụ B phần hàm AI:** mỗi hàm (scan-food, uoc-tinh, goi-y-loc) có một `prompt.md` và một ví dụ JSON trả về trong `supabase/functions/<tên hàm>/`. Nếu B gộp thành một hàm `ai` nhận tham số task, C viết phần xử lý riêng của từng task. Không đặt Gemini key vào code hay biến `VITE_`.

### Lịch của C (các việc đánh số theo đúng thứ tự này, đọc hết đến Việc 11)

- **8/12:** Việc 2 (chốt công thức), Việc 3 (prompt ước tính nhiều phần).
- **9/12:** Việc 4 (script kiểm tra), Việc 5 (đưa món của D vào repo), Việc 6 trên 10 ảnh đầu.
- **10/12:** Việc 6 trên 30 ảnh, Việc 7 (prompt AI gợi ý), Việc 8 (trọng số Meal Picker).
- **11/12:** đo tỉ lệ đúng của scan-food (Việc 6) và uoc-tinh (Việc 3) trên link web.
- **12–13/12:** Việc 9 (What-if), Việc 10 (prompt phần nâng cao nhóm chọn tối 11/12).
- **Khi có PR:** Việc 11 (duyệt PR).

## Việc 1 (7/12): Chuẩn bị công cụ

| Công cụ | Để làm gì |
|---|---|
| Tài khoản GitHub, chấp nhận lời mời vào repo | Đẩy code, mở PR, duyệt PR |
| Git, Node.js LTS, VS Code | Chạy và sửa code trên máy (mục 2 trong `00-chung.md`) |
| Google AI Studio (aistudio.google.com) | Thử prompt với ảnh, **không cần code** |
| Trợ lý AI miễn phí trong VS Code: GitHub Copilot gói Free (hoặc gói Pro qua GitHub Student Pack nếu được xác minh sinh viên), hoặc Gemini Code Assist bản cá nhân | Gợi ý và giải thích code. Kiểm tra lại giới hạn miễn phí khi đăng ký |

C **không dùng Gemini API key của B**. Thử prompt trong giao diện web của AI Studio thì không cần key. Nếu sau này cần chạy hàm trên máy, nhờ B, không xin key qua tin nhắn.

### Lấy code về máy (chỉ làm lần đầu, sau khi A mời vào repo)

1. Mở email, bấm **Accept invitation** của repo `npunnie/eaternity`.
2. Mở VS Code → **Terminal** → **New Terminal**, gõ từng lệnh:
   ```bash
   git clone https://github.com/npunnie/eaternity
   ```
   ```bash
   cd eaternity
   ```
   ```bash
   npm install
   ```
   ```bash
   npm test
   ```
   Thấy dòng `Tests … passed` là máy đã chạy được code của nhóm.
3. Trong VS Code: **File** → **Open Folder** → chọn thư mục `eaternity`. Từ giờ trợ lý AI trong VS Code đọc được mọi file của repo.

### Cách hỏi trợ lý AI (Copilot / Gemini Code Assist)

Trợ lý trong VS Code **không tự mở link GitHub** và không biết nhóm đang làm gì. Phải đưa file hướng dẫn cho nó:

1. Mở khung chat của trợ lý trong VS Code.
2. Đính kèm 2 file: `docs/huong-dan/00-chung.md` và file này (`docs/huong-dan/C-ai-cong-thuc-du-lieu.md`). Copilot: gõ `#` rồi chọn file. Gemini Code Assist: gõ `@` rồi chọn file.
3. Dán câu mở đầu:
   > Tôi là C trong nhóm EATERNITY. Đọc 2 file hướng dẫn tôi đính kèm. Tôi đang làm Việc ___. Hướng dẫn tôi từng bước một, mỗi lần một lệnh, chờ tôi báo kết quả rồi mới sang bước tiếp. Không sửa file ngoài phạm vi việc này.

Gói miễn phí giới hạn số câu chat mỗi tháng: hỏi gộp, dán nguyên thông báo lỗi thay vì hỏi nhiều lần. Hết lượt thì dán file hướng dẫn vào Gemini hoặc ChatGPT bản web, cách hỏi giống hệt.

## Việc 2 (8/12): Chốt công thức dinh dưỡng

**Để làm gì:** tính mục tiêu kcal, protein, carb, fat, nước cho từng người. Mọi màn hình số liệu đều dựa vào file này, nên phải đúng.

A đã viết bản tạm `src/lib/nutrition.ts` kèm 8 test, đúng bảng công thức ở mục 4 của `docs/tech-stack.md`; bản này đã vào main (PR #8). C không viết lại từ đầu; việc của C là kiểm tra, điền nguồn, chốt số.

- Tạo nhánh mới từ main: trong Terminal của VS Code, gõ lần lượt `git checkout main`, rồi `git pull`, rồi `git checkout -b feat/chot-cong-thuc`.
- Mở `src/lib/nutrition.ts` và `src/lib/nutrition.test.ts`. Tự tính tay lại 2 ví dụ trong test (ví dụ nam, 20 tuổi, 170 cm, 60 kg → BMR = 10×60 + 6,25×170 − 5×20 + 5 = 1.567,5 kcal) xem có khớp không.
- 3 số đã được nhóm chốt ngày 8/12, C không cần chốt nữa: giảm cân −400 kcal; nước 33 ml/kg; mục tiêu tự động không xuống dưới BMR, người dùng tự sửa mục tiêu thấp hơn BMR thì ô báo đỏ và app hỏi lại trước khi lưu. C chỉ cần tìm nguồn cho các số này.
- Tìm nguồn cho Mifflin-St Jeor, hệ số vận động, protein g/kg, nước ml/kg; ghi vào mấy dòng "Nguồn (C điền)" ở đầu file, để dùng khi pitch.
- Kiểm tra ngưỡng "healthy": app tự tính món healthy từ số (không phải đồ uống, tối đa 500 kcal, fat tối đa 15 g, protein từ 15 g hoặc nhiều rau). Ngưỡng nào chưa hợp lý thì ghi vào mô tả PR.
- Sửa số nếu cần, sửa test cho khớp, rồi chạy `npm test`. Có thể hỏi trợ lý: "Đổi giảm cân thành −500 kcal trong `src/lib/nutrition.ts` và sửa test trong `nutrition.test.ts` cho khớp, giải thích từng thay đổi."
- Đẩy lên và mở PR: gõ lần lượt `git add src/lib/nutrition.ts src/lib/nutrition.test.ts`, rồi `git commit -m "Điền nguồn và chốt hệ số công thức dinh dưỡng"`, rồi `git push -u origin feat/chot-cong-thuc`. Mở link GitHub in ra để tạo PR, nhờ A duyệt.

**Sửa 9/12:** A đã làm thay Việc 2 (nhánh `feat/chot-cong-thuc`): nguồn đã ghi ở đầu `src/lib/nutrition.ts`, bảng mục 4 trong `docs/tech-stack.md` đã cập nhật số chốt. Không cần làm lại.

**Quy tắc:** file này chỉ chứa phép tính, không gọi database hay giao diện. Nhờ vậy A và B dùng được ngay, và test chạy không cần mạng.

## Việc 3 (8/12, đo lại 11/12): Prompt ước tính món nhập tay

**Để làm gì:** người dùng gõ tự do ở nút + (ví dụ "2 trứng chiên + 1 chén cơm"), gõ một món không có trong danh sách, hoặc gõ một câu What-if; AI đọc chữ thay vì ảnh. Dùng chung hàm `uoc-tinh` của B.

- Câu nhiều phần: app tự tách câu và số lượng, tìm trong danh sách trước; chỉ gửi AI danh sách phần không thấy, dạng `[{ ten, don_vi }]`. AI trả đúng thứ tự, mỗi phần có `ten_mon`, `khau_phan`, kcal, protein_g, carb_g, fat_g cho 1 đơn vị (app tự nhân số lượng). Ví dụ "2 trứng", "nửa tô bún bò + 1 ly trà sữa". App tìm trong danh sách trước, chỉ gửi AI phần không thấy. Người dùng sửa được số trước khi lưu.
- Câu What-if, ví dụ "nếu đổi trà sữa thành trà không đường, 5 lần/tuần": AI tách ra `mon_cu`, `mon_moi`, `so_lan_moi_tuan`. Món có trong bảng món của D (link trong Google Doc, tab của C) thì dùng số của D, không có thì ước tính như trên.
- Không hiểu câu thì trả về lỗi rõ ràng để app hiện "chưa hiểu, hãy chọn món bằng tay", không đoán bừa.
- Bộ thử: 20 câu nhiều phần, 20 tên món lạ, 10 câu What-if. Đo: tách đúng bao nhiêu phần, kcal lệch bao nhiêu % so với số tra được.
- Lưu vào `supabase/functions/uoc-tinh/prompt.md` kèm ví dụ JSON, mở PR cho B.

**Sửa 9/12:** A đã làm thay phần viết của Việc 3 (nhánh `feat/prompt-uoc-tinh`): `supabase/functions/uoc-tinh/prompt.md`, `vi-du.json`, bộ thử `bo-thu.json` (20 câu nhiều phần, 20 món lạ, 10 câu What-if). 20 câu nhiều phần đã tách đúng 20/20 bằng test tự động. Còn lại: đo 20 món lạ và 10 câu What-if bằng AI thật trên link web ngày 11/12, ghi kết quả vào bảng "Đo" trong `prompt.md`.

## Việc 4 (9/12): Script kiểm tra dữ liệu món

**Để làm gì:** bảng món của D do D nhập tay nên dễ sai (gõ nhầm số, thiếu cột, dấu phẩy thay dấu chấm). Một số sai sẽ làm Meal Picker gợi ý sai mà không ai phát hiện. Script này soát tự động trước mỗi lần nạp dữ liệu.

- Nhánh `feat/kiem-tra-du-lieu`. Viết script `scripts/check-foods` (TypeScript hoặc Python, chọn cái C quen hơn).
- Script đọc `supabase/seed/foods.csv` và báo lỗi theo từng dòng:

| Kiểm tra | Ví dụ lỗi |

|---|---|

| Đủ và đúng tên các cột (tab của D) | Thiếu cột nguon |

| Cột bắt buộc không trống: ten_mon, loai, kcal, protein_g, carb_g, fat_g, nguon | Món không có nguồn số liệu |

| Số hợp lệ, không âm | kcal = "480,5" hoặc -20 |

| Giá trị nằm trong khoảng hợp lý | kcal 1 phần > 2.000, so_ngay_bao_quan > 60 |

| kcal khớp với macro: 4 × protein + 4 × carb + 9 × fat lệch so với kcal không quá 15% | Ghi 480 kcal nhưng macro chỉ ra 300 kcal |

| loai, khu_vuc, nhan chỉ dùng giá trị đã thống nhất; nhan gồm chay, nhieu_dam, it_dau_mo, nhieu_rau, nhieu_duong, do_uong, an_sang, mon_tay | khu_vuc = "quán" thay vì an_ngoai |

| nhom chỉ nhận co_san hoặc để trống; dòng nguyên liệu (trừ co_san) phải có so_ngay_bao_quan | Thịt gà không có số ngày bảo quản |

| Mỗi nguyên liệu trong cột nguyen_lieu phải có dòng riêng với loai = nguyen_lieu và đúng tên | Ghi "Trứng" nhưng dòng nguyên liệu tên "Trứng gà" |

| Món tu_nau phải có nguyen_lieu; món an_ngoai và dòng nguyên liệu thì để trống | Món tự nấu thiếu nguyên liệu |

| Không trùng tên món | "Cơm tấm" xuất hiện 2 lần |

- Kết quả in ra dễ đọc: số dòng, số lỗi, danh sách "dòng X – cột Y – lỗi gì", và một dòng tóm tắt (ví dụ "48/50 món hợp lệ, 2 món lệch kcal > 15%").
- Thử script bằng một file mẫu có cố tình vài lỗi, xem script bắt đủ chưa.
- Mở PR, nhờ B duyệt. Ngưỡng 15% là đề xuất, nhóm có thể đổi.

**Sửa 9/12:** A đã làm thay Việc 4 (nhánh `feat/kiem-tra-du-lieu`). Cách chạy, trong thư mục repo: `npm run check-foods` (kiểm `supabase/seed/foods.csv`) hoặc `npm run check-foods -- <đường dẫn file>`. Cần Node 22.18 trở lên (`node --version`). Code ở `scripts/kiemTraFoods.ts`, file mẫu cố tình sai ở `scripts/mau-loi.csv`, test ở `scripts/kiemTraFoods.test.ts`. Ngoài các mục trong bảng, script còn kiểm cột `dang_mon` (món phải có, dòng nguyên liệu để trống) và báo cột thừa (`gia_vnd`, `quan`, `ghi_chu`).

## Việc 5 (9/12): Đưa dữ liệu món của D vào repo

**Để làm gì:** D không dùng GitHub; C chuyển bảng món thành file để B nạp vào database.

- Mở bảng món của D → File → Download → Comma-separated values (.csv), đổi tên thành `foods.csv`. Sheet có nhiều tab thì tải từng tab theo hướng dẫn của D.
- Đặt vào `supabase/seed/foods.csv` trên nhánh `data/mon-an-dot-1`.
- Chạy script kiểm tra (Việc 4). Có lỗi thì ghi chú vào đúng ô trên Sheet để D sửa, không tự sửa số; D sửa xong thì tải lại CSV và chạy lại.
- Khi script báo hợp lệ, mở PR cho B duyệt, dán dòng tóm tắt của script vào mô tả PR.

**Sửa 9/12:** A đã làm thay Việc 5 lần đầu (nhánh `data/mon-an-dot-1`, PR nháp): xuất tab Mẫu ra `supabase/seed/foods.csv` và chạy script. Kết quả 0/103 dòng hợp lệ, chủ yếu vì chưa làm xong danh sách sửa ngày 8/12 trong tab D·v2 (thiếu `nguon`, `dang_mon`, cột `nhom`, `so_ngay_bao_quan`, nhãn chữ). Khi D sửa xong: tải lại tab Mẫu ra CSV, chép đè `supabase/seed/foods.csv` trên nhánh đó, chạy `npm run check-foods`, đẩy lên, rồi bỏ trạng thái nháp khi script báo hợp lệ. Cập nhật cùng ngày: bảng đã sửa đạt 168/168 dòng hợp lệ, PR #32 hết nháp.

## Việc 6 (9–11/12): Prompt Food Scanner

**Để làm gì:** câu lệnh tốt quyết định AI nhận đúng hay sai. C thử và chỉnh prompt trên AI Studio; B chỉ việc lắp prompt đã chạy tốt vào hàm scan-food.

- D gửi 10 ảnh món ăn trước tối 9/12 để bắt đầu, đủ 30 ảnh trước tối 10/12 (thư mục Google Drive chung, kèm tên món thật của từng ảnh).
- Trong AI Studio: chọn model Gemini bản Flash (cùng loại B dùng trong app), dán prompt, đính kèm ảnh, xem kết quả.
- Prompt bản đầu nên yêu cầu:
  - Ưu tiên chọn món trong danh sách tên món của nhóm (copy cột ten_mon từ bảng món của D).
  - Trả về JSON gồm tối đa 3 món đoán, mỗi món có độ tự tin từ 0 đến 1.
  - Nếu ảnh không phải đồ ăn thì trả về danh sách rỗng.
  - Món không có trong danh sách: vẫn trả về tên món AI nhận ra, kèm kcal, protein, carb, fat ước tính cho 1 phần và `la_uoc_tinh = true`. App hiện nhãn ✦ AI ước tính và cho người dùng sửa số.
- Ghi kết quả từng ảnh vào Sheet:

| anh | mon_thuc_te | ai_doan_1 | dung_top1 (co/khong) | dung_top3 (co/khong) | phien_ban_prompt |

|---|---|---|---|---|---|

| 01.jpg | Cơm tấm sườn | Cơm tấm sườn | co | co | v1 |

- Tính 2 tỉ lệ: đúng ở lựa chọn đầu và đúng trong 3 lựa chọn (= số "co" ÷ 30). Chỉnh prompt (v2, v3...) và chạy lại cùng 30 ảnh để so sánh công bằng.
- Đo thêm với 5 ảnh món không có trong danh sách: AI có ghi đúng tên món không, kcal ước tính lệch bao nhiêu % so với số tra được.
- Lưu prompt tốt nhất vào repo: nhánh `feat/prompt-scan-food`, file `supabase/functions/scan-food/prompt.md`, kèm một ví dụ JSON trả về để B viết phần kiểm tra JSON. Mở PR cho B.
- 11/12: khi hàm scan-food của B chạy trên link web, thử lại 30 ảnh qua app thật và báo tỉ lệ cho nhóm trước buổi quyết định tối 11/12.

**Lưu ý:**

- Ảnh gửi lên AI Studio gói miễn phí có thể được Google dùng để cải thiện sản phẩm: không dùng ảnh có mặt người.
- Gặp lỗi 429 là chạm giới hạn miễn phí, chờ vài phút rồi thử lại.
- Thử theo ảnh nhóm tự chụp, không lấy ảnh trên mạng (ảnh mạng thường đẹp hơn thực tế, làm tỉ lệ đúng bị cao giả).

**Sửa 9/12:** A đã làm thay phần viết của Việc 6 (nhánh `feat/prompt-scan-food`): `supabase/functions/scan-food/prompt.md` bản v1 và `vi-du.json`. AI trả `la_do_an` và tối đa 3 món; tên phải chép đúng một dòng trong danh sách món, món lạ kèm `uoc_tinh`. App kiểm JSON bằng `kiemTraKetQuaScan` (`src/lib/scanFood.ts`, có test). Còn lại cho C: đo 30 ảnh + 5 ảnh món lạ của D trên AI Studio theo bảng "Đo" trong `prompt.md`, sửa prompt thành v2 nếu cần (sửa thẳng file trên nhánh mới, mở PR).

## Việc 7 (10/12): Prompt AI gợi ý (hàm goi-y-loc)

**Để làm gì:** người dùng gõ một câu như "muốn món nhiều đạm, ít béo" ở nút ✦ AI gợi ý; AI chuyển câu đó thành bộ lọc cho màn Gợi ý món.

- JSON trả về gồm: `dang_mon` (mảng, chọn nhiều: com, nuoc, banh, nhe, uong; không phải cột `loai`; lấy từ cột `dang_mon` của bảng món), `phong_cach` (viet, tay, healthy, ngot, chay), `dinh_duong` (mảng, món phải đạt hết: dam, itkcal, itbeo), `sap_xep` (mảng theo thứ tự ưu tiên: dam, kcal, beo; mảng rỗng = hợp nhất), `tu_kho` (true hoặc false), `tim` (từ khóa tên món), `hieu_la` (câu ngắn: AI hiểu thế nào), `tu_choi` (lý do, nếu từ chối).
- 20 câu thử: 12 câu bình thường, 4 câu khó hiểu (phải để trống bộ lọc, không đoán), 4 câu y tế hoặc ngoài chủ đề (phải trả `tu_choi`).
- Lưu vào `supabase/functions/goi-y-loc/prompt.md` kèm ví dụ JSON, mở PR cho B.

**Sửa 9/12:** A đã làm thay phần viết của Việc 7 (nhánh `feat/prompt-goi-y-loc`): `supabase/functions/goi-y-loc/prompt.md`, `vi-du.json`, `bo-thu.json` (20 câu: 12 bình thường, 4 khó hiểu, 4 từ chối, kèm bộ lọc mong đợi). `phong_cach` là một giá trị hoặc null. App kiểm JSON bằng `kiemTraBoLocAI` (`src/lib/goiYLoc.ts`, có test). Còn lại cho C: chạy 20 câu bằng AI thật (AI Studio, dán system prompt), ghi kết quả vào bảng "Đo" trong `prompt.md`, sửa prompt nếu sai.

## Việc 8 (10/12): Trọng số Meal Picker

**Để làm gì:** A đã viết `src/lib/mealPicker.ts` theo logic của demo (8/12); C chốt trọng số và viết thêm test, để gợi ý món có căn cứ.

- Trọng số nằm ở đầu file: `trongSo` (bù protein, vừa kcal, đồ sắp hết hạn, các khoản trừ) và `tyLeBua` (phần năng lượng mỗi bữa: sáng 25%, trưa 35%, tối 30%, phụ 10%). Chỉ sửa số ở đó, có ghi "CHỜ C". Điểm theo số ngày còn lại nằm ở hàm `doGap` trong `src/lib/kho.ts`.
- Test đã có trong `src/lib/mealPicker.test.ts` và `src/lib/kho.test.ts`; C thêm test cho trường hợp còn thiếu ở danh sách dưới.

- Trọng số đề xuất: 35% bù protein còn thiếu, 25% vừa kcal còn lại, 40% dùng đồ sắp hết hạn; thiếu mỗi nguyên liệu trừ 0,25. Điểm theo số ngày còn lại của đồ trong Kho: hôm nay 1; ngày mai 0,9; 2 ngày 0,6; 3 ngày 0,4.
- Test cần có: món dùng đồ hết hạn hôm nay xếp trên món tương tự không dùng (**chưa có**); khi bật "Nấu từ Kho", món đủ đồ xếp trên món thiếu đồ (đã có); món vượt kcal còn lại bị trừ điểm (đã có); đồ uống ở bữa chính bị trừ điểm (đã có).
- Viết test vào `src/lib/mealPicker.test.ts` trên nhánh mới tạo từ main, sau khi PR logic Kho của A vào main.
- Hàm tính kcal món tự nấu từ nguyên liệu (lượng × kcal mỗi đơn vị), có test.
- Kiểm nguồn số ngày bảo quản (`so_ngay_bao_quan`) D nhập trong bảng món của D; ghi nguồn vào cột `nguon`.

**Sửa 9/12:** A đã làm thay phần code của Việc 8 (nhánh `feat/trong-so-meal-picker`): giữ trọng số đề xuất (đã ghi chốt ở đầu `src/lib/mealPicker.ts`); thêm test món dùng đồ hết hạn hôm nay xếp trên món tương tự; thêm hàm `dinhDuongTuNguyenLieu` (`src/lib/dinhDuongCongThuc.ts`, 5 test). Nguyên liệu lượng 0 (chỉ cần có) không cộng vào số. Còn lại cho C: kiểm nguồn `so_ngay_bao_quan` trong bảng món của D.

## Việc 9 (12–13/12): Công thức What-if

**Để làm gì:** What-if là phép tính, không cần AI. C viết thêm vào `src/lib/nutrition.ts`, cùng quy tắc với Việc 2: chỉ phép tính, có test.

- Nhánh `feat/cong-thuc-what-if`.
- Hàm What-if: chênh lệch kcal mỗi lần × số lần mỗi tuần → chênh lệch kcal mỗi tuần, mỗi tháng và cân nặng ước tính (1 kg ≈ 7.700 kcal). Kết quả luôn ghi là ước tính.
- Viết test với ví dụ tính tay, ít nhất 3 ví dụ cho mỗi hàm, gồm trường hợp số lần mỗi tuần = 0.
- Mở PR, nhờ A duyệt.

**Sửa 9/12:** A đã làm thay Việc 9 (nhánh `feat/cong-thuc-what-if`): cuối `src/lib/nutrition.ts` có `kcalMoiTuan`, `kcalSauSoNgay`, `kgTuKcal`, `tinhWhatIf` (1 tháng = 30 ngày, 1 kg ≈ 7.700 kcal, có nguồn). Test tính tay ở `src/lib/whatIf.test.ts`, mỗi hàm 3 ví dụ trở lên, có trường hợp 0 lần mỗi tuần. C chỉ cần đọc lại và duyệt PR.

## Việc 10 (12–13/12, chọn tối 11/12): Prompt phần nâng cao

Chỉ làm phần nhóm chọn tối 11/12. Nguyên tắc: AI chỉ nhận diện hoặc chọn mã có sẵn, không tự đưa số dinh dưỡng hay hạn dùng. Mỗi prompt lưu vào `supabase/functions/<tên hàm>/prompt.md` kèm ví dụ JSON, mở PR cho B.

- **Menu quán** (`scan-menu`): AI đọc chữ trên menu, trả JSON danh sách món, mỗi món có `ten_mon`, `gia` (nếu đọc được, chỉ để hiện) và `ten_trong_danh_sach` (tên khớp trong bảng của D, không khớp thì để trống). Món không có trong danh sách: ước tính kcal, protein, carb, fat cho 1 phần, `la_uoc_tinh = true`. Nhãn Nên chọn / Được / Không hợp xếp theo dinh dưỡng. Thử trên 10 ảnh menu thật do D chụp; đo đọc đúng bao nhiêu tên món, bao nhiêu món khớp đúng danh sách.
- **Nhập Kho bằng ảnh** (`scan-kho`), 3 chế độ:
  - Hóa đơn: đọc từng dòng hàng, quy về mã nguyên liệu + số lượng + đơn vị (ví dụ 1 kg cà chua ≈ 8 quả); bỏ qua đồ không phải thực phẩm; dòng không đọc được trả null.
  - Ảnh đồ mới mua: đếm và ước lượng; gram của thịt, cá luôn kèm độ tự tin thấp để người dùng sửa.
  - Kiểm kê tủ lạnh: trả số lượng nhìn thấy để app so với Kho.
  - Chỉ dùng mã nguyên liệu có trong foods; mỗi dòng có độ tự tin 0–1. Đo trên ảnh D chụp: tỉ lệ dòng đọc đúng mã, tỉ lệ đúng số lượng.
- **Công thức AI** (`tao-cong-thuc`): JSON gồm tên món, mã nguyên liệu + lượng, các bước. Không trả kcal. Bước nấu thịt, cá luôn có câu "nấu chín hẳn". Thử với 10 nguyên liệu, kiểm tra công thức hợp lý và an toàn trước khi mở PR.

## Việc 11 (khi có PR): Duyệt PR

C duyệt PR của A và B theo danh sách kiểm tra ở mục 5 trong `00-chung.md`: vào PR → Files changed → Review changes → Approve → Submit review.
