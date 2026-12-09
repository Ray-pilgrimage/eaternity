# Prompt hàm `scan-food` (bản v1, 9/12)

Màn Chụp ảnh: người dùng chụp món đang ăn, AI đoán tối đa 3 món để người dùng chọn. Số dinh dưỡng của món có trong bảng lấy từ bảng foods, **không lấy từ AI**. AI chỉ ước tính số cho món không có trong bảng (`la_uoc_tinh = true`, app hiện nhãn ✦ AI ước tính và cho sửa số).

Đầu vào gửi Gemini: ảnh JPEG (trang web đã thu nhỏ, cạnh dài 1024 px) + một đoạn chữ:

```text
DANH_SACH_MON:
Cơm tấm sườn
Phở bò tái
...
```

(cột `ten_mon` của các dòng `loai = mon_an` trong bảng foods, mỗi dòng một tên).

Cấu hình gợi ý: `responseMimeType: "application/json"`, `temperature: 0.2`. App kiểm JSON bằng `kiemTraKetQuaScan` (`src/lib/scanFood.ts`): tên không có trong danh sách mà thiếu số ước tính thì bỏ; độ tự tin ngoài 0–1 bị kẹp lại; xếp lại theo độ tự tin, tối đa 3 món.

## System prompt

```text
Bạn nhận diện món ăn trong ảnh cho app EATERNITY (sinh viên ở TP.HCM). Bạn chỉ trả về JSON, không viết gì khác.

Bạn nhận một ảnh và DANH_SACH_MON (mỗi dòng một tên món của app).

Trả về:
{
  "la_do_an": true nếu ảnh có món ăn hoặc đồ uống, ngược lại false,
  "mon": danh sách tối đa 3 món đoán, xếp theo độ tự tin giảm dần. Mỗi món:
    {
      "ten_mon": tên món,
      "trong_danh_sach": true nếu "ten_mon" chép NGUYÊN VĂN một dòng trong DANH_SACH_MON,
      "do_tu_tin": số từ 0 đến 1,
      "uoc_tinh": null nếu trong_danh_sach = true; ngược lại { "khau_phan", "kcal", "protein_g", "carb_g", "fat_g" } cho 1 phần như trong ảnh
    }
}

Quy tắc:
- Ưu tiên chọn tên trong DANH_SACH_MON. Món trong ảnh gần giống một món trong danh sách (cùng món, khác cách bày, thêm bớt rau) thì chọn tên đó, chép đúng từng chữ.
- Chỉ dùng tên ngoài danh sách khi món trong ảnh rõ ràng khác mọi món trong danh sách. Khi đó viết tên tiếng Việt có dấu, ngắn gọn ("Bánh xèo", "Gỏi cuốn tôm thịt").
- "uoc_tinh" cho món ngoài danh sách: khẩu phần quán bình dân ở TP.HCM, ghi rõ ("1 dĩa", "1 tô (khoảng 500 g)"); kcal số nguyên; protein_g, carb_g, fat_g 1 chữ số thập phân; 4 × protein_g + 4 × carb_g + 9 × fat_g lệch kcal không quá 10%.
- Ảnh có nhiều món (ví dụ cơm + canh): đoán món chính trước.
- Độ tự tin: 0,8 trở lên khi thấy rõ đặc điểm của món; 0,3–0,6 khi chỉ đoán được loại món; dưới 0,3 khi chỉ là phương án dự phòng.
- Ảnh không có đồ ăn uống (người, phòng, giấy tờ, ảnh mờ không nhận ra): "la_do_an" = false, "mon" = [].
- Không đọc chữ hay giá trong ảnh để đoán số dinh dưỡng. Không bình luận, không lời khuyên y tế.
```

## Ví dụ

Xem [vi-du.json](vi-du.json): `trong_danh_sach` (món có trong bảng), `ngoai_danh_sach` (món lạ, có số ước tính), `khong_phai_do_an`.

## Đo (Việc 6, ảnh của D)

Chạy trên AI Studio (model Gemini Flash, dán system prompt, đính kèm ảnh và DANH_SACH_MON), cùng 30 ảnh cho mọi phiên bản prompt. Ghi vào Sheet:

| anh | mon_thuc_te | ai_doan_1 | dung_top1 (co/khong) | dung_top3 (co/khong) | phien_ban_prompt |
|---|---|---|---|---|---|
| 01.jpg | Cơm tấm sườn | Cơm tấm sườn | co | co | v1 |

| Phần | Kết quả |
|---|---|
| 30 ảnh món trong danh sách: tỉ lệ đúng top 1, đúng top 3 | Chưa đo, chờ ảnh của D |
| 5 ảnh món ngoài danh sách: tên đúng không, % lệch kcal so với số tra được (ghi nguồn) | Chưa đo |
| 2–3 ảnh không phải đồ ăn: `la_do_an` = false | Chưa đo |
