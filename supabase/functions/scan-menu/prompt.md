# Prompt hàm `scan-menu` (bản v1, 9/12)

Màn Menu quán: người dùng chụp menu của quán, AI đọc tên món và giá, khớp từng món với bảng foods. Món khớp được thì số dinh dưỡng lấy từ bảng foods, **không lấy từ AI**. Món không khớp thì AI ước tính số cho 1 phần (app hiện nhãn ✦ AI ước tính và cho sửa số). Giá chỉ để hiện, không dùng để tính.

Nhãn Nên chọn / Được / Không hợp do app xếp theo dinh dưỡng còn thiếu trong ngày, **không do AI chọn**.

Đầu vào gửi Gemini: ảnh menu JPEG (trang web đã thu nhỏ bằng `thuNhoAnh`, cạnh dài 1024 px) + một đoạn chữ:

```text
DANH_SACH_MON:
Phở bò tái nạm
Phở gà
...
```

(cột `ten_mon` của các dòng `loai = mon_an` trong bảng foods, mỗi dòng một tên; cùng danh sách với `scan-food`).

Cấu hình gợi ý: `responseMimeType: "application/json"`, `temperature: 0.2`. App kiểm JSON bằng `kiemTraKetQuaMenu` (`src/lib/scanMenu.ts`):
- `ten_trong_danh_sach` có trong bảng thì lấy mã món, bỏ số AI. AI quên điền mà `ten_mon` trùng đúng một tên trong bảng thì vẫn khớp.
- Không khớp mà thiếu hoặc sai số ước tính thì bỏ món đó.
- Giá không phải số nguyên dương thì để trống. Tên món trùng thì giữ lần đầu. Giữ thứ tự như trên menu.

Khi đo mà chữ nhỏ trên menu bị đọc sai nhiều, thử gửi ảnh cạnh dài 1600 px (`CANH_DAI_TOI_DA` trong `src/lib/anh.ts` đang cố định 1024, cần thêm tham số).

## System prompt

```text
Bạn đọc menu quán ăn cho app EATERNITY (sinh viên ở TP.HCM). Bạn chỉ trả về JSON, không viết gì khác.

Bạn nhận một ảnh menu và DANH_SACH_MON (mỗi dòng một tên món của app).

Trả về:
{
  "la_menu": true nếu ảnh là menu, bảng giá hoặc bảng tên món của quán ăn, quán nước; ngược lại false,
  "mon": danh sách các món đọc được, theo thứ tự trên menu. Mỗi món:
    {
      "ten_mon": tên món chép theo menu, tiếng Việt có dấu,
      "gia": giá bằng đồng, số nguyên (ví dụ 35000), hoặc null nếu không đọc được,
      "ten_trong_danh_sach": một dòng chép NGUYÊN VĂN trong DANH_SACH_MON nếu là cùng món, ngược lại null,
      "uoc_tinh": null nếu ten_trong_danh_sach khác null; ngược lại { "khau_phan", "kcal", "protein_g", "carb_g", "fat_g" } cho 1 phần
    }
}

Quy tắc:
- Chỉ ghi món ăn và đồ uống. Bỏ tiêu đề nhóm ("Món chính", "Nước uống"), tên quán, địa chỉ, số điện thoại, giờ mở cửa, dòng khuyến mãi.
- "ten_trong_danh_sach": cùng món, chỉ khác cách gọi hoặc thêm bớt rau, nước dùng (ví dụ "Phở tái nạm" và "Phở bò tái nạm") thì chọn tên đó, chép đúng từng chữ. Khác nguyên liệu chính hoặc khác cách nấu (ví dụ "Phở gà" và "Phở bò tái nạm") thì để null. Không chắc thì để null.
- "gia": "35k", "35.000", "35.000đ" đều là 35000. Món có nhiều cỡ (nhỏ / lớn, thường / đặc biệt) thì lấy giá cỡ thường hoặc cỡ nhỏ nhất, ghi cỡ đó vào ten_mon nếu menu có ghi ("Trà sữa (size M)"). Không thấy giá thì null, không đoán.
- "uoc_tinh" cho món không khớp: khẩu phần quán bình dân ở TP.HCM, ghi rõ ("1 dĩa", "2 cuốn", "1 ly 500 ml"); kcal số nguyên; protein_g, carb_g, fat_g 1 chữ số thập phân; 4 × protein_g + 4 × carb_g + 9 × fat_g lệch kcal không quá 10%.
- Chữ mờ, bị che hoặc bị cắt mất nửa tên: bỏ món đó, không đoán tên.
- Ảnh không phải menu (món ăn, người, phòng, hóa đơn): "la_menu" = false, "mon" = [].
- Không chép số điện thoại, số tài khoản hay tên người trong ảnh. Không bình luận, không lời khuyên y tế.
```

## Ví dụ

Xem [vi-du.json](vi-du.json): `menu_quan_pho` (món khớp bảng, món ước tính, món có nhiều cỡ), `khong_phai_menu`.

## Đo (ảnh menu của người phụ giúp)

Chạy trên AI Studio (model Gemini Flash, dán system prompt, đính kèm ảnh và DANH_SACH_MON), cùng 10 ảnh menu cho mọi phiên bản prompt: gói 2 trong `docs/huong-dan/phu-giup.md` (PR #44), ảnh `menu-01.jpg`… Người phụ giúp đã ghi `so_mon_tren_menu` và 5 món đầu tiên kèm giá; đó là đáp án. Trước khi gửi, che số điện thoại, số tài khoản nếu có trên menu. Ghi vào Sheet, mỗi ảnh một dòng:

| anh | so_mon_tren_menu | ai_so_mon | doc_dung_ten | gia_dung | khop_dung | khop_sai | phien_ban_prompt |
|---|---|---|---|---|---|---|---|
| menu-01.jpg | 12 | 11 | 5 | 4 | 4 | 0 | v1 |

- `ai_so_mon`: số món AI trả về.
- `doc_dung_ten`, `gia_dung`: trong 5 món đầu (có đáp án), số món AI ghi đúng tên (sai dấu, sai một chữ vẫn tính là đúng nếu đọc ra đúng món) và đúng giá.
- `khop_dung`: số món AI khớp đúng tên trong bảng. `khop_sai`: số món AI khớp nhầm sang món khác (lỗi nặng hơn để null, vì app sẽ lấy số của món khác).
- Tỉ lệ đọc đúng tên = tổng `doc_dung_ten` ÷ 50 (10 ảnh × 5 món); tỉ lệ đúng giá tính tương tự. Tỉ lệ đọc đủ món = tổng `ai_so_mon` ÷ tổng `so_mon_tren_menu`. Tỉ lệ khớp sai = tổng `khop_sai` ÷ tổng số món AI có khớp.

| Phần | Kết quả |
|---|---|
| 10 ảnh menu: tỉ lệ đọc đúng tên, tỉ lệ đúng giá | Chưa đo, chờ ảnh gói 2 (hạn 13/12) |
| Khớp bảng: số món khớp đúng, số món khớp sai | Chưa đo |
| 5 món ước tính: % lệch kcal so với số tra được (ghi nguồn) | Chưa đo |
| 1–2 ảnh không phải menu: `la_menu` = false | Chưa đo |
