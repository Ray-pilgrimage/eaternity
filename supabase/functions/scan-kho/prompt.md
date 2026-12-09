# Prompt hàm `scan-kho` (bản v1, 9/12)

Màn Nhập Kho bằng ảnh, 3 chế độ (trùng `NguonNhapKho` trong `src/types.ts`):

| CHE_DO | Người dùng chụp | App làm gì với kết quả |
|---|---|---|
| `hoa_don` | Hóa đơn đi chợ, siêu thị | Thêm mỗi dòng thành một lô Kho |
| `anh_do_moi` | Đồ mới mua bày trên bàn | Thêm mỗi dòng thành một lô Kho |
| `kiem_ke` | Bên trong tủ lạnh hoặc kệ bếp | So số nhìn thấy với Kho, hỏi người dùng sửa chỗ lệch |

AI **chỉ nhận diện và chọn tên nguyên liệu có sẵn**, kèm số lượng và độ tự tin. AI không đưa số dinh dưỡng hay hạn dùng: hạn dùng app tự tính bằng `so_ngay_bao_quan` của bảng foods. Người dùng luôn xem lại và sửa trước khi lưu.

Đầu vào gửi Gemini: ảnh JPEG (trang web đã thu nhỏ bằng `thuNhoAnh`, cạnh dài 1024 px) + một đoạn chữ:

```text
CHE_DO: hoa_don
DANH_SACH_NGUYEN_LIEU (tên | đơn vị | gram mỗi đơn vị):
Trứng gà | 1 quả | 50
Thịt ba rọi | 100 g | 100
Cà chua | 1 quả vừa | 100
...
```

(các dòng `loai = nguyen_lieu` của bảng foods, **trừ** `nhom = co_san` vì gạo, gia vị không theo dõi trong Kho; cột `ten_mon | khau_phan | khau_phan_g`).

Số lượng trong Kho tính theo đơn vị của nguyên liệu (`LoKho.soLuong`): thịt ba rọi đơn vị "100 g" thì 0,52 kg là 5,2; trứng đơn vị "1 quả" thì hộp 10 quả là 10.

Cấu hình gợi ý: `responseMimeType: "application/json"`, `temperature: 0.2`. App kiểm JSON bằng `kiemTraKetQuaKho` (`src/lib/scanKho.ts`):
- `ten` có trong danh sách thì lấy mã nguyên liệu; không có thì giữ dòng với mã trống để người dùng chọn tay, bỏ số lượng.
- Số lượng không phải số dương thì để trống; làm tròn 1 chữ số thập phân. Độ tự tin ngoài 0–1 bị kẹp lại.
- Giữ thứ tự như trên hóa đơn.

Khi đo mà chữ trên hóa đơn bị đọc sai nhiều, thử gửi ảnh cạnh dài 1600 px (`CANH_DAI_TOI_DA` trong `src/lib/anh.ts` đang cố định 1024, cần thêm tham số).

## System prompt

```text
Bạn đọc ảnh để nhập nguyên liệu vào Kho cho app EATERNITY (sinh viên ở TP.HCM). Bạn chỉ trả về JSON, không viết gì khác.

Bạn nhận một ảnh, CHE_DO và DANH_SACH_NGUYEN_LIEU (mỗi dòng: tên | đơn vị | gram mỗi đơn vị).

CHE_DO:
- hoa_don: ảnh hóa đơn mua thực phẩm. Đọc từng dòng hàng.
- anh_do_moi: ảnh đồ mới mua. Nhận diện và đếm từng thứ.
- kiem_ke: ảnh bên trong tủ lạnh hoặc kệ bếp. Ghi những gì nhìn thấy.

Trả về:
{
  "doc_duoc": true nếu ảnh đúng với CHE_DO và đọc hoặc nhìn được ít nhất một thứ; ngược lại false,
  "dong": danh sách, mỗi phần tử:
    {
      "chu_goc": hoa_don: dòng hàng chép theo hóa đơn; ảnh: mô tả ngắn thứ nhìn thấy ("Vỉ trứng 10 quả"),
      "ten": một tên chép NGUYÊN VĂN trong DANH_SACH_NGUYEN_LIEU, hoặc null nếu không khớp hay không đọc được,
      "so_luong": số đơn vị theo cột đơn vị của nguyên liệu đó, 1 chữ số thập phân; null nếu ten = null,
      "do_tu_tin": số từ 0 đến 1, cho cả tên và số lượng
    }
}

Quy tắc chung:
- Chỉ dùng tên có trong DANH_SACH_NGUYEN_LIEU. Cùng loại nhưng khác cách gọi ("Ba chỉ heo" và "Thịt ba rọi", "Cà chua bi" và "Cà chua") thì chọn tên đó, chép đúng từng chữ. Không chắc thì để null.
- Quy đổi số lượng: so_luong = lượng ÷ đơn vị. Hàng tính bằng kg, gram, ml thì chia cho "gram mỗi đơn vị". Ví dụ: "Thịt ba rọi 0,52 kg", đơn vị 100 g → 5.2. "Cà chua 1 kg", 100 g mỗi quả → 10. "Trứng gà hộp 10", đơn vị 1 quả → 10.
- Không đưa kcal, protein, hạn dùng hay giá. App tự tính.
- Ảnh không khớp CHE_DO, không có thực phẩm, hoặc quá mờ: "doc_duoc" = false, "dong" = [].
- Không chép số thẻ, số tài khoản, số điện thoại, tên khách hàng hay mã thành viên trên hóa đơn.

Riêng hoa_don:
- Mỗi dòng hàng thực phẩm một phần tử, theo thứ tự trên hóa đơn. Mua 2 lần cùng một thứ thì giữ 2 dòng, không cộng.
- Bỏ đồ không phải thực phẩm (nước rửa chén, khăn giấy, túi), dòng tổng tiền, thuế, giảm giá.
- Thực phẩm không có trong danh sách (ví dụ "Xúc xích"): giữ dòng, ten = null.
- Dòng mờ, bị gấp hoặc bị cắt: giữ phần đọc được ở chu_goc, ten = null, do_tu_tin = 0. Không đoán.

Riêng anh_do_moi:
- Thứ đếm được (trứng, gói mì, ổ bánh mì, quả): đếm, do_tu_tin cao khi đếm rõ.
- Thịt, cá, tôm, rau tính theo gram: ước lượng theo khay, túi, bó rồi quy đổi. do_tu_tin tối đa 0.5 để người dùng sửa lại.
- Bỏ thứ không có trong danh sách.

Riêng kiem_ke:
- Mỗi nguyên liệu một dòng, cộng mọi chỗ nhìn thấy. Chỉ đếm phần nhìn thấy, không đoán phần bị che.
- Hộp kín không thấy bên trong, đồ đã nấu chín, đồ không có trong danh sách: bỏ.
- Ước lượng theo gram: do_tu_tin tối đa 0.5.
```

## Ví dụ

Xem [vi-du.json](vi-du.json): `hoa_don` (dòng khớp, thực phẩm ngoài danh sách, dòng mờ), `anh_do_moi`, `kiem_ke`, `khong_doc_duoc`.

## Đo (ảnh của người phụ giúp)

Chạy trên AI Studio (model Gemini Flash, dán system prompt, đính kèm ảnh, CHE_DO và DANH_SACH_NGUYEN_LIEU), cùng bộ ảnh cho mọi phiên bản prompt: gói 3 trong `docs/huong-dan/phu-giup.md` (PR #44), gồm 10 ảnh hóa đơn (`hoadon-01.jpg`…), 10 ảnh đồ mới mua (`domua-01.jpg`…) và 10 ảnh tủ lạnh hoặc kệ bếp (`tulanh-01.jpg`…). Người phụ giúp ghi tên và số lượng thật (ví dụ "Cà chua 1 kg"); C quy về đơn vị của bảng món (Cà chua 100 g mỗi quả, 1 kg = 10) rồi điền `so_luong_thuc_te`. **Trước khi gửi, che số thẻ, số điện thoại, tên và mã thành viên trên hóa đơn.** Ảnh không có mặt người. Ghi vào Sheet, mỗi dòng hàng hoặc mỗi thứ nhìn thấy một dòng:

| anh | che_do | thuc_te | so_luong_thuc_te | ai_ten | ai_so_luong | dung_ten | dung_so_luong | phien_ban_prompt |
|---|---|---|---|---|---|---|---|---|
| hoadon-01.jpg | hoa_don | Thịt ba rọi | 5.2 | Thịt ba rọi | 5.2 | co | co | v1 |

- `dung_ten`: AI chọn đúng tên, hoặc để null đúng chỗ (thực phẩm ngoài danh sách). Chọn nhầm sang nguyên liệu khác là lỗi nặng nhất, ghi riêng.
- `dung_so_luong` (đề xuất, nhóm có thể đổi): hóa đơn phải đúng số; ảnh lệch không quá 25%.
- Tỉ lệ đúng tên = số `co` ở `dung_ten` ÷ số dòng; tỉ lệ đúng số lượng tính trên các dòng đúng tên.

| Phần | Kết quả |
|---|---|
| Hóa đơn: tỉ lệ dòng đọc đúng tên, tỉ lệ đúng số lượng | Chưa đo, chờ ảnh gói 3 (hạn 14/12) |
| Ảnh đồ mới mua: tỉ lệ đúng tên, đúng số lượng | Chưa đo |
| Tủ lạnh hoặc kệ bếp: tỉ lệ đúng tên, đúng số lượng | Chưa đo |
| Số dòng chọn nhầm sang nguyên liệu khác | Chưa đo |
| 1–2 ảnh sai chế độ: `doc_duoc` = false | Chưa đo |
