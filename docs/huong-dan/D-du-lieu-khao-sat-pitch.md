# Hướng dẫn cho D – Dữ liệu món, khảo sát, người dùng thử, pitch

> **Cập nhật 7/12:** nhóm đã chốt v2. Đọc [v2-cap-nhat.md](v2-cap-nhat.md) trước; chỗ nào khác file này thì làm theo file đó.

D **không cần GitHub, không cần cài phần mềm, không cần biết code.** Mọi việc làm trên Google Sheets, Google Forms, Google Drive và trình duyệt điện thoại.

## Lịch của D

D ôm nhiều việc nhỏ, nên lịch dưới đây đã gộp những việc làm cùng lúc được (ví dụ đi khảo sát giá thì chụp ảnh món luôn). **Dữ liệu món luôn ưu tiên số 1**: bị trễ thì dời việc khác, không dời việc này.

| Ngày | Việc | Giao cho ai |
|---|---|---|
| 7/12 | Tạo Sheet món, bắt đầu nhập; soạn khảo sát (khoảng 30 phút) | — |
| 8/12 | **Đủ 30 món** (tối); gửi khảo sát | Báo C để soát dữ liệu |
| 9/12 | **Đủ 50 món** (tối); chụp 10 ảnh món đầu tiên | 10 ảnh cho C |
| 10/12 | Đi các quán ăn gần trường: **ghi giá thật + chụp ảnh món** (đủ 30 ảnh) | 30 ảnh cho C (tối 10/12) |
| 11/12 | Dùng thử app, ghi lỗi; tổng hợp khảo sát | — |
| 12–13/12 | Sửa dữ liệu theo lỗi; mời người dùng thử; kiểm tra trích dẫn; khung pitch | Mời xong trước 13/12 |
| 14/12 | **Tổ chức người dùng thử** | Danh sách lỗi cho A, B, C (tối) |
| 15/12 | Chốt bảng món, chốt danh sách lỗi | — |
| 16–18/12 | **Pitch, video, nộp** (A, B, C hỗ trợ quay phần demo app) | — |

Quy tắc chung:
- **Không đưa lên chỗ công khai** (nhóm chat lớn, mạng xã hội) dữ liệu có tên, số điện thoại, email, MSSV của người trả lời khảo sát hay người dùng thử.
- Ảnh chụp cho nhóm **không có mặt người**, không có giấy tờ.
- Mọi số liệu dinh dưỡng trong app và trong pitch đều là **ước tính**, không thay thế tư vấn y tế.

---

## 1. Bảng dữ liệu món

**Để làm gì:** app chỉ gợi ý và nhận diện được những món có trong bảng này. Đây là "bộ não" của Meal Picker và Food Scanner.

**Hạn:** **30 món trước tối 8/12, 50 món trước tối 9/12.** Trễ hạn này thì cả nhóm bị chậm theo.

### 1.1. Tạo Google Sheet (7/12)

1. Tạo Google Sheet tên `eaternity-foods`, chia sẻ quyền **sửa** cho C, quyền **xem** cho A, B.
2. **File** → **Settings** → **Locale** chọn **United States**. Lý do: để số thập phân dùng dấu chấm (12.5). Nếu để Việt Nam, số sẽ có dấu phẩy và hỏng khi đưa vào app.
3. Dòng 1 là tên cột, **giữ đúng chính tả, không dấu**:

| Cột | Nghĩa | Ví dụ |
|---|---|---|
| `ten_mon` | Tên món tiếng Việt có dấu | Cơm gà xé |
| `loai` | `mon_an` hoặc `nguyen_lieu` | mon_an |
| `khau_phan` | Mô tả 1 phần | 1 dĩa |
| `khau_phan_g` | Khối lượng 1 phần (gam) | 350 |
| `kcal` | Năng lượng 1 phần | 480 |
| `protein_g` | Protein 1 phần (gam) | 28 |
| `carb_g` | Carb 1 phần (gam) | 60 |
| `fat_g` | Fat 1 phần (gam) | 12 |
| `gia_vnd` | Giá, số nguyên, không dấu chấm. Món tự nấu: chi phí nguyên liệu ước tính cho 1 phần | 38000 |
| `quan` | Tên quán đã khảo sát giá (để trống nếu tự nấu). Chỉ để ghi nguồn giá, không hiện trên app | Cơm gà Bà Ba |
| `khu_vuc` | `an_ngoai` (mua ở quán) hoặc `tu_nau` | an_ngoai |
| `nguyen_lieu` | **Chỉ với món tự nấu:** các nguyên liệu, ghi **đúng** `ten_mon` của dòng nguyên liệu, cách nhau bằng `;`. Để trống với món ăn ngoài và với chính dòng nguyên liệu | Trứng gà;Cà chua;Cơm trắng |
| `nhan` | Nhãn, cách nhau bằng dấu `;` | nhieu_dam;it_dau_mo |
| `nguon` | Nguồn số dinh dưỡng | Bảng TPTP VN + tính theo nguyên liệu |
| `ghi_chu` | Ghi chú thêm | Giá khảo sát 10/12 |

Nhãn chỉ dùng các giá trị: `chay`, `nhieu_dam`, `it_dau_mo`, `nhieu_rau`, `nhieu_duong`, `do_uong`, `an_sang`.

**Cần có món đạt nhiều tiêu chí cùng lúc:** app cho lọc kết hợp, ví dụ nhiều đạm + ít kcal. Bảng món nên có ít nhất 5 món có protein từ 20 g **và** từ 400 kcal trở xuống (ví dụ gỏi gà, cá hấp, ức gà luộc, salad trứng), và vài món ít béo (fat từ 10 g trở xuống). Không có món nào đạt thì bộ lọc ra danh sách trống.

### 1.2. Lấy số liệu ở đâu

- **Dinh dưỡng:** *Bảng thành phần thực phẩm Việt Nam* (Viện Dinh dưỡng) cho từng nguyên liệu. Với món ăn: ước lượng mỗi nguyên liệu trong 1 phần nặng bao nhiêu gam rồi cộng lại. Ghi cách tính vào cột `nguon`.
- **Tự kiểm tra nhanh:** 4 × protein + 4 × carb + 9 × fat phải **gần bằng** `kcal`. Ví dụ 4×28 + 4×60 + 9×12 = 460, gần 480 là ổn. Lệch nhiều thì xem lại số.
- **Giá (10/12):** đi khảo sát thật các quán ăn gần trường (khu Bình Thạnh), ghi giá đang bán. App dành cho sinh viên nói chung, nên trên app giá này hiện là "giá tham khảo tại TP.HCM"; tên quán chỉ để ghi nguồn. Giá thật vẫn là điểm khác biệt khi pitch.
- **Không** lấy số kcal và giá trong ảnh mẫu giao diện, vì đó là số minh họa.
- Ưu tiên món sinh viên hay ăn: cơm tấm, cơm gà, bún thịt nướng, phở, hủ tiếu, bánh mì, cơm phần, mì gói, trà sữa, trứng, đậu hũ. Thêm các **nguyên liệu** hay có trong tủ lạnh (trứng, cà chua, rau muống, đậu hũ, cơm trắng...) với `loai` = `nguyen_lieu`, dùng cho Fridge Scanner.
- **Món tự nấu cho Fridge Scanner (trước 12/12, nếu nhóm chốt làm):** khoảng 10–15 món đơn giản sinh viên tự nấu được (trứng chiên cà chua, canh rau muống, mì nấu trứng...). Mỗi món điền cột `nguyen_lieu`. App chỉ gợi ý được món khi biết món đó cần nguyên liệu gì, nên thiếu cột này thì Fridge Scanner không chạy được.

### 1.3. Sau khi nhập

Báo C mỗi khi đủ một đợt (30 món, 50 món). C chạy chương trình kiểm tra và **ghi chú vào ô bị lỗi** ngay trên Sheet. D sửa theo ghi chú rồi báo lại C. Không xóa ghi chú của C khi chưa sửa xong.

---

## 2. Khảo sát và người dùng thử

### 2.1. Khảo sát (soạn 7/12, gửi 8/12, tổng hợp 11/12)

**Để làm gì:** kiểm chứng các giả định trong tài liệu (ví dụ "ngân sách 30–70k/bữa" chưa được xác nhận) và có số liệu thật cho pitch.

1. Tạo bằng Google Forms. Câu hỏi gợi ý:
   - Ngân sách trung bình mỗi bữa
   - Số bữa ăn ngoài mỗi tuần
   - 3 món hay ăn nhất
   - Có hay bỏ bữa sáng không, vì sao
   - Đã từng dùng app theo dõi ăn uống chưa, app nào, vì sao bỏ
   - Muốn app giúp gì nhất
2. Đoạn mở đầu ghi rõ: khảo sát cho môn học, ẩn danh, chỉ dùng tổng hợp.
3. **Không hỏi** họ tên, số điện thoại, email, MSSV, tình trạng sức khỏe hay bệnh lý.
4. Kết quả để trong Google Drive của nhóm.
5. Khi tổng hợp, luôn ghi **số người trả lời** cạnh mỗi con số (ví dụ "62% trong 45 người trả lời"). Bản tổng hợp dùng cho pitch.

### 2.2. Buổi người dùng thử (mời người 12–13/12, tổ chức 14/12)

**Để làm gì:** tìm lỗi mà cả nhóm không thấy vì đã quá quen app.

1. Mời 5–10 sinh viên chưa từng thấy app.
2. **Báo B trước 14/12** để B tăng giới hạn đăng nhập (nhiều người dùng chung wifi sẽ bị chặn nếu không tăng).
3. Mỗi người dùng **một trình duyệt cố định** suốt buổi: app không cần đăng ký, nên đổi trình duyệt hoặc xóa dữ liệu trình duyệt là mất nhật ký.
4. Giao 4 nhiệm vụ, **không hướng dẫn trước**, chỉ quan sát:
   1. Nhập hồ sơ
   2. Ghi một bữa ăn
   3. Xin gợi ý món cho bữa tiếp theo
   4. Chụp ảnh một món ăn
5. Ghi vào Sheet lỗi: `nguoi_thu` (Người 1, Người 2...), `nhiem_vu`, `mo_ta_loi`, `muc_do` (nặng / vừa / nhẹ), `trich_loi_noi` (câu họ nói, nếu có).
6. Cuối ngày 14/12 gửi danh sách cho A, B, C.

---

## 3. Ảnh thử AI, trích dẫn, pitch

### 3.1. Chụp ảnh cho C thử AI (9–10/12)

**Để làm gì:** C cần ảnh thật để đo AI nhận đúng bao nhiêu phần trăm, con số này dùng để quyết định tính năng tối 11/12 và đưa vào pitch.

1. Chụp **30 ảnh món ăn** thật (10 ảnh trước tối 9/12 để C bắt đầu, đủ 30 trước tối 10/12; tiện nhất là chụp lúc đi khảo sát giá), đa dạng: nhiều món khác nhau, góc thẳng và góc nghiêng, sáng và tối, đủ dĩa và ăn dở. Chỉ chụp món **có trong bảng món**.
2. Đặt tên `01.jpg` ... `30.jpg`, tải lên thư mục Google Drive chung, kèm một Sheet ghi `anh` và `mon_thuc_te` (tên món đúng như trong bảng món).
3. Nếu tối 11/12 nhóm chốt làm Fridge Scanner: chụp thêm **10 ảnh tủ lạnh / kệ bếp**, ghi danh sách nguyên liệu thật có trong mỗi ảnh.
4. Không lấy ảnh trên mạng, không có mặt người trong ảnh.

### 3.2. Kiểm tra trích dẫn (12–13/12)

**Để làm gì:** số liệu sai nguồn sẽ làm mất điểm khi pitch.

Với từng tài liệu trong `docs/source/problem-needs-doi-thu.md` (nhờ A hoặc C gửi file, hoặc dùng bản Google Docs nhóm đã chuyển):
- Mở đúng bài gốc, kiểm tra tác giả, năm, tên tạp chí, **con số trích dẫn**.
- Bổ sung tên tác giả cho tài liệu [5] và [6] (đang thiếu).
- Bỏ đuôi `?utm_source=chatgpt.com` khỏi các link.
- Kiểm tra lại thông tin đối thủ (số sao, xếp hạng, giá) và ghi ngày xem, vì các số này thay đổi liên tục.
- Ghi kết quả vào một Google Doc: tài liệu nào **đã xác nhận**, tài liệu nào **sai hoặc không tìm thấy**.

### 3.3. Pitch và video (khung 13/12, hoàn thiện 16–18/12)

Số liệu nên có trong pitch, lấy từ người phụ trách:

| Số liệu | Lấy từ |
|---|---|
| Kết quả khảo sát (kèm số người trả lời) | D tự tổng hợp |
| Tỉ lệ Food Scanner nhận đúng | C |
| Số món trong dữ liệu, giá thật khảo sát tại quán | D tự tổng hợp |
| Lỗi tìm được và đã sửa sau buổi người dùng thử | D (danh sách lỗi) + A, B, C (đã sửa gì) |
| Nguồn của công thức dinh dưỡng | C |

Khi pitch luôn nói rõ: số dinh dưỡng là **ước tính**, app không thay thế tư vấn y tế, không dành cho người có bệnh lý, phụ nữ mang thai hay người có tiền sử rối loạn ăn uống.

---

## 4. Dùng thử app và ghi lỗi (từ 11/12)

1. A gửi **link web chính** vào nhóm chat. Mở bằng **máy tính** (giao diện chính), thỉnh thoảng thử thêm trên điện thoại; không cần tài khoản.
2. Mỗi ngày dùng thử như người dùng thật: nhập hồ sơ, ghi bữa ăn, xin gợi ý, chụp ảnh.
3. Gặp lỗi: chụp màn hình và ghi vào Sheet lỗi chung (cùng mẫu cột với buổi người dùng thử). Ghi rõ **đã làm gì → mong đợi gì → thực tế ra gì**.
4. Từ 15/12 đến 18/12: mỗi ngày mở link và thao tác một lần, giúp hệ thống không bị tạm dừng trước buổi demo.
