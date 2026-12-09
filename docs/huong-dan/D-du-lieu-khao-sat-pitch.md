# Bảng món – tra cứu

Viết lại ngày 9/12. Bảng món đã xong: 168 dòng (117 món, 51 nguyên liệu), đạt kiểm tra, đã nạp vào database. File này chỉ giữ cột, mã và luật để sửa hoặc thêm món sau này. Việc còn lại (ảnh, công thức nấu, người dùng thử, trích dẫn) chuyển sang [phu-giup.md](phu-giup.md).

- **Bảng gốc:** tab **Mẫu** của Sheet món (link trong tab bảng món của Google Doc nhóm; repo public nên không ghi link ở đây).
- **Bản trong repo:** `supabase/seed/foods.csv`.
- **Sửa hoặc thêm món:** sửa trong tab Mẫu, rồi báo A. A xuất CSV, chạy kiểm tra, mở PR; B nạp vào database. Không sửa thẳng trong Supabase.

## Cột

| Cột | Nghĩa | Ví dụ |
|---|---|---|
| `ten_mon` | Tên tiếng Việt có dấu, không trùng | Cơm gà xé |
| `dang_mon` | Chỉ với món: `com`, `nuoc`, `banh`, `nhe`, `uong`. Nguyên liệu để trống | com |
| `loai` | `mon_an` hoặc `nguyen_lieu` | mon_an |
| `khau_phan` | Mô tả 1 phần (với nguyên liệu: 1 đơn vị, ví dụ 1 quả, 100 g) | 1 dĩa |
| `khau_phan_g` | Gam của 1 phần | 350 |
| `kcal`, `protein_g`, `carb_g`, `fat_g` | Số cho 1 phần, dấu chấm thập phân | 480, 28, 60, 12.5 |
| `khu_vuc` | Chỉ với món: `an_ngoai` hoặc `tu_nau`. Nguyên liệu để trống | an_ngoai |
| `nguyen_lieu` | Chỉ món `tu_nau`: tên dòng nguyên liệu, cách nhau bằng `;` | Trứng gà;Cà chua;Cơm trắng |
| `nhan` | Mã, cách nhau bằng `;` | nhieu_dam;it_dau_mo |
| `nhom` | `co_san` cho đồ luôn có (cơm trắng, gia vị, hành tỏi), còn lại để trống | co_san |
| `so_ngay_bao_quan` | Số ngày để được trong tủ lạnh, bắt buộc với nguyên liệu (trừ `co_san`) | 3 |
| `nguon` | Nguồn số dinh dưỡng, bắt buộc | Bảng TPTP VN + tính theo nguyên liệu |

**Mã `nhan`:** `chay`, `nhieu_dam`, `it_dau_mo`, `nhieu_rau`, `nhieu_duong`, `do_uong`, `an_sang`, `mon_tay`.

## Luật

- Sheet đặt Locale **United States** để số dùng dấu chấm (12.5).
- Tên nguyên liệu trong cột `nguyen_lieu` phải giống hệt một dòng `nguyen_lieu` (copy, dán), và không chứa dấu phẩy.
- 4 × protein + 4 × carb + 9 × fat lệch kcal không quá 15%.
- Món `tu_nau` phải có `nguyen_lieu`; món `an_ngoai` và dòng nguyên liệu để trống cột này.
- Số dinh dưỡng lấy từ Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng) hoặc USDA FoodData Central; món ăn thì cộng theo gam từng nguyên liệu. Ghi cách tính vào `nguon`.
- Không cần món hiếm: món ngoài bảng thì app nhờ AI ước tính và gắn nhãn ✦.

## Hình ảnh và icon

- App **không dùng ảnh món** và không có cột ảnh trong bảng món. Không cần chuẩn bị ảnh món cho giao diện.
- Icon theo bữa (sáng, trưa, tối, phụ) và icon màn hình nằm trong code (`src/components/`), do A lo.
- Ảnh chụp món, menu, hóa đơn, tủ lạnh chỉ dùng để thử AI (gói 1–3 trong [phu-giup.md](phu-giup.md)), không đưa vào app.
- Muốn thêm ảnh món cho từng món thì phải thêm cột và sửa giao diện: không làm trước 18/12.
