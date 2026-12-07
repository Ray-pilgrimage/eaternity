# Hướng dẫn cho C – Prompt AI và công thức dinh dưỡng

> **Cập nhật 7/12:** nhóm đã chốt v2. Đọc [v2-cap-nhat.md](v2-cap-nhat.md) trước; chỗ nào khác file này thì làm theo file đó.
>
> **Cập nhật tối 7/12:** C phụ B phần hàm AI: viết prompt.md và ví dụ JSON trả về cho scan-food, uoc-tinh, goi-y-loc. Xem mục cuối của [v2-cap-nhat.md](v2-cap-nhat.md).

Đọc [00-chung.md](00-chung.md) trước. C có ba việc chính:
1. **Prompt và đánh giá AI:** viết câu lệnh cho Gemini để nhận diện món ăn (Food Scanner) và nguyên liệu (Fridge Scanner), đo độ chính xác.
2. **Công thức dinh dưỡng:** file `src/lib/nutrition.ts` và test tự động.
3. **Kiểm tra dữ liệu món tự động:** script soát lỗi bảng món của D trước khi nạp vào database.

C cũng là người đưa dữ liệu món của D vào repo (Việc 6).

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

## Việc 2 (7–8/12): Công thức dinh dưỡng

**Để làm gì:** tính mục tiêu kcal, protein, carb, fat, nước cho từng người. Mọi màn hình số liệu đều dựa vào file này, nên phải đúng.

**Cập nhật 7/12:** A đã viết **bản tạm** `src/lib/nutrition.ts` kèm 8 test, đúng bảng công thức ở mục 4 trong `docs/tech-stack.md`, ở PR [#8](https://github.com/npunnie/eaternity/pull/8) (nhánh `feat/muc-tieu-ngay`). C **không viết lại từ đầu**; việc của C là kiểm tra, điền nguồn, chốt số và duyệt.

1. Lấy nhánh về máy (Terminal, trong thư mục repo):
   ```bash
   git fetch origin
   ```
   ```bash
   git checkout feat/muc-tieu-ngay
   ```
2. Mở `src/lib/nutrition.ts` và `src/lib/nutrition.test.ts`. Tự tính tay lại 2 ví dụ trong test (ví dụ nam, 20 tuổi, 170 cm, 60 kg → BMR = 10×60 + 6,25×170 − 5×20 + 5 = **1.567,5 kcal**) xem có khớp không.
3. **Chốt 3 chỗ ghi `CHỜ C`** trong file (mô tả PR #8 giải thích từng chỗ):
   - Giảm cân trừ bao nhiêu kcal (tài liệu ghi 300–500, đang tạm 400).
   - Nước bao nhiêu ml/kg (tài liệu ghi 30–35, đang tạm 33).
   - Khi mục tiêu thấp hơn BMR: chỉ cảnh báo, hay giữ ở mức BMR như bản tạm. Lưu ý: người ít vận động chọn giảm cân **gần như luôn** rơi vào trường hợp này.
4. **Tìm nguồn** cho Mifflin-St Jeor, hệ số vận động, protein g/kg, nước ml/kg; ghi vào mấy dòng `Nguồn (C điền)` ở đầu file, để D dùng khi pitch.
5. Sửa số nếu cần, sửa test cho khớp, rồi chạy:
   ```bash
   npm test
   ```
   Câu hỏi cho Copilot / Gemini Code Assist nếu cần: *"Đổi giảm cân thành −500 kcal trong `src/lib/nutrition.ts` và sửa test trong `nutrition.test.ts` cho khớp, giải thích từng thay đổi."*
6. Đẩy lên đúng nhánh đó (không tạo nhánh mới):
   ```bash
   git add src/lib/nutrition.ts src/lib/nutrition.test.ts
   ```
   ```bash
   git commit -m "Điền nguồn và chốt hệ số công thức dinh dưỡng"
   ```
   ```bash
   git push
   ```
7. Vào PR [#8](https://github.com/npunnie/eaternity/pull/8) → **Files changed** → **Review changes** → **Approve** → **Submit review**. Nếu không sửa gì mà chỉ góp ý thì chọn **Comment** và ghi ý kiến.

**Quy tắc:** file này chỉ chứa phép tính, không gọi database hay giao diện. Nhờ vậy A và B dùng được ngay, và test chạy không cần mạng.

## Việc 3 (9–11/12): Prompt Food Scanner

**Để làm gì:** câu lệnh tốt quyết định AI nhận đúng hay sai. C thử và chỉnh prompt trên AI Studio; B chỉ việc lắp prompt đã chạy tốt vào hàm `scan-food`.

1. D gửi 10 ảnh món ăn trước tối 9/12 để bắt đầu, đủ 30 ảnh trước tối 10/12 (thư mục Google Drive chung, kèm tên món thật của từng ảnh).
2. Trong AI Studio: chọn model **Gemini bản Flash** (cùng loại B dùng trong app), dán prompt, đính kèm ảnh, xem kết quả.
3. Prompt bản đầu nên yêu cầu:
   - Chỉ chọn món trong **danh sách tên món** của nhóm (dán danh sách từ Sheet của D).
   - Trả về **JSON** gồm tối đa 3 món đoán, mỗi món có độ tự tin từ 0 đến 1.
   - Nếu ảnh không phải đồ ăn thì trả về danh sách rỗng.
4. Ghi kết quả từng ảnh vào Sheet:

| `anh` | `mon_thuc_te` | `ai_doan_1` | `dung_top1` (co/khong) | `dung_top3` (co/khong) | `phien_ban_prompt` |
|---|---|---|---|---|---|
| 01.jpg | Cơm tấm sườn | Cơm tấm sườn | co | co | v1 |

5. Tính 2 tỉ lệ: **đúng ở lựa chọn đầu** và **đúng trong 3 lựa chọn** (= số "co" ÷ 30). Chỉnh prompt (v2, v3...) và chạy lại cùng 30 ảnh để so sánh công bằng.
6. Lưu prompt tốt nhất vào repo: nhánh `feat/prompt-scan-food`, file `supabase/functions/scan-food/prompt.md`, mở PR cho B.
7. **11/12:** khi hàm `scan-food` của B chạy trên link web, thử lại 30 ảnh qua app thật và báo tỉ lệ cho nhóm trước buổi quyết định tối 11/12.

Lưu ý:
- Ảnh gửi lên AI Studio gói miễn phí có thể được Google dùng để cải thiện sản phẩm: không dùng ảnh có mặt người.
- Gặp lỗi 429 là chạm giới hạn miễn phí, chờ vài phút rồi thử lại.
- Thử theo ảnh nhóm tự chụp, không lấy ảnh trên mạng (ảnh mạng thường đẹp hơn thực tế, làm tỉ lệ đúng bị cao giả).

## Việc 4 (12–13/12, nếu nhóm chốt làm Fridge Scanner): Prompt Fridge Scanner

Cách làm giống Việc 3, khác ở chỗ:
- AI trả về **danh sách nguyên liệu** (trứng, cà chua, đậu hũ...), chỉ chọn trong danh sách các dòng có `loai` = `nguyen_lieu` của bảng món, đúng tên.
- Thử trên 10 ảnh tủ lạnh/kệ bếp do D chụp. Đo: AI tìm đúng bao nhiêu nguyên liệu, nhận nhầm bao nhiêu.
- Lưu vào `supabase/functions/scan-fridge/prompt.md`, mở PR cho B.

## Việc 5 (7–8/12): Script kiểm tra dữ liệu món

**Để làm gì:** bảng món do D nhập tay nên dễ sai (gõ nhầm số, thiếu cột, dấu phẩy thay dấu chấm). Một số sai sẽ làm Meal Picker gợi ý sai mà không ai phát hiện. Script này soát tự động trước mỗi lần nạp dữ liệu.

1. Nhánh `feat/kiem-tra-du-lieu`. Viết script `scripts/check-foods` (TypeScript hoặc Python, chọn cái C quen hơn).
2. Script đọc `supabase/seed/foods.csv` và báo lỗi theo từng dòng:

| Kiểm tra | Ví dụ lỗi |
|---|---|
| Đủ và đúng tên các cột (mục 2.1 trong hướng dẫn của D) | Thiếu cột `nguon` |
| Cột bắt buộc không trống: `ten_mon`, `loai`, `kcal`, `protein_g`, `carb_g`, `fat_g`, `nguon` | Món không có nguồn số liệu |
| Số hợp lệ, không âm | `kcal` = "480,5" hoặc -20 |
| Giá trị nằm trong khoảng hợp lý | `kcal` 1 phần > 2.000, `gia_vnd` > 200.000 |
| **kcal khớp với macro:** 4 × protein + 4 × carb + 9 × fat lệch so với `kcal` không quá 15% | Ghi 480 kcal nhưng macro chỉ ra 300 kcal |
| `loai`, `khu_vuc`, `nhan` chỉ dùng giá trị đã thống nhất | `khu_vuc` = "quán" thay vì `an_ngoai` |
| Mỗi nguyên liệu trong cột `nguyen_lieu` phải có dòng riêng với `loai` = `nguyen_lieu` và đúng tên | Ghi "Trứng" nhưng dòng nguyên liệu tên "Trứng gà" |
| Món `tu_nau` phải có `nguyen_lieu`; món `an_ngoai` và dòng nguyên liệu thì để trống | Món tự nấu thiếu nguyên liệu |
| Không trùng tên món | "Cơm tấm" xuất hiện 2 lần |

3. Kết quả in ra dễ đọc: số dòng, số lỗi, danh sách "dòng X – cột Y – lỗi gì", và một dòng tóm tắt (ví dụ "48/50 món hợp lệ, 2 món lệch kcal > 15%").
4. Thử script bằng một file mẫu có cố tình vài lỗi, xem script bắt đủ chưa.
5. Mở PR, nhờ B duyệt. Ngưỡng 15% là đề xuất, nhóm có thể đổi.

## Việc 6 (8–9/12): Đưa dữ liệu món của D vào repo

**Để làm gì:** D không dùng GitHub; C chuyển bảng món thành file để B nạp vào database.

1. Mở Google Sheet `eaternity-foods` của D → **File** → **Download** → **Comma-separated values (.csv)**, đổi tên thành `foods.csv`.
2. Đặt vào `supabase/seed/foods.csv` trên nhánh `data/mon-an-dot-1`.
3. **Chạy script kiểm tra (Việc 5).** Có lỗi thì ghi chú vào đúng ô trên Sheet để D sửa, **không tự sửa số**; D sửa xong thì tải lại CSV và chạy lại.
4. Khi script báo hợp lệ, mở PR cho B duyệt, dán dòng tóm tắt của script vào mô tả PR.

## Việc 7: Duyệt PR

C duyệt PR của A và B theo danh sách kiểm tra ở mục 5 trong `00-chung.md`: vào PR → **Files changed** → **Review changes** → **Approve** → **Submit review**.
