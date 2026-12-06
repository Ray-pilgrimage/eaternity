# Quyết định công nghệ EATERNITY

> Trạng thái: **ĐÃ CHỐT** (PR #1 đã merge). Muốn đổi thì đề xuất qua Pull Request.
> Hướng dẫn làm từng việc cho từng người: xem thư mục [`docs/huong-dan/`](huong-dan/).

## 1. Tóm tắt

| Thành phần | Chọn | Dùng để làm gì |
|---|---|---|
| Giao diện | **React + Vite + TypeScript + Tailwind CSS** | Dựng các màn hình theo mẫu v2; ưu tiên màn hình máy tính (menu bên trái), vẫn dùng được trên điện thoại |
| Database + lưu ảnh + hàm server | **Supabase** | Lưu hồ sơ, nhật ký ăn, nước, bảng món; lưu ảnh chụp; chạy hàm gọi AI để giấu API key |
| Đăng nhập | **Đăng nhập ẩn danh của Supabase** | Mỗi trình duyệt tự có một tài khoản tạm, người dùng không phải nhập email |
| AI đọc ảnh | **Gemini (bản Flash), gói miễn phí** | Food Scanner và Fridge Scanner |
| Biểu đồ | Recharts | What-if Simulation, thống kê ngày/tuần |
| Host (đưa web lên mạng) | **Vercel** (dự phòng: Cloudflare) | Tự build và cập nhật link web mỗi khi merge vào `main` |
| Quản lý code | GitHub, repo **public** | Code chung, Pull Request, khóa nhánh `main` |
| Dữ liệu món | Google Sheets → xuất CSV → nạp vào Supabase | C nhập dữ liệu không cần biết lập trình |

**Chi phí dự kiến: 0 đ.** Không ai cần gắn thẻ thanh toán.

## 2. Vì sao chọn như vậy

- **Một ngôn ngữ (TypeScript) cho cả app**: người mới chỉ học một thứ; Claude Code viết và giải thích tốt.
- **Không tự viết server**: Supabase lo database, phân quyền và lưu ảnh. Phần code server duy nhất là một hàm nhỏ gọi Gemini.
- **Chỉ dùng AI ở chỗ thật sự cần** (đọc ảnh). Các phần còn lại tính bằng công thức cố định: chính xác, giải thích được, không tốn lượt gọi API, không phụ thuộc mạng AI khi demo.
- **Repo public**: Vercel gói miễn phí chặn deploy commit của người khác chủ tài khoản nếu repo private; GitHub Free chỉ cho khóa nhánh `main` ở repo public. Public giải quyết cả hai. Repo hiện không có key hay dữ liệu cá nhân.

## 3. Cách từng tính năng hoạt động

| Tính năng | Cách làm | Có dùng AI? |
|---|---|---|
| Hồ sơ + mục tiêu | Công thức ở mục 4 | Không |
| Nhật ký ăn, nước | Chọn món từ bảng `foods`, nhập số khẩu phần; bấm nhanh +250 ml nước | Không |
| Smart Meal Picker | Lọc món theo ngân sách, chế độ ăn, cách ăn ("Ăn ngoài" / "Tự nấu") → chấm điểm theo phần dinh dưỡng còn thiếu trong ngày → hiện 3–5 món kèm lý do | Không (có thể thêm AI viết lời giải thích nếu dư thời gian) |
| Food Scanner | Chụp ảnh (điện thoại) hoặc tải ảnh lên (máy tính) → hàm `scan-food` gửi Gemini → nhận tên món → khớp với bảng `foods` → **người dùng xác nhận hoặc sửa** → ghi vào nhật ký | Có |
| Fridge Scanner (nếu làm) | Dùng lại hàm gọi Gemini, trả về danh sách nguyên liệu → người dùng sửa → gợi ý món tự nấu trong bảng `foods` có đủ nguyên liệu (cột `nguyen_lieu`), kèm món chỉ thiếu 1 nguyên liệu | Có |
| What-if (nếu làm) | Tính chênh lệch kcal/đường trước và sau trên dữ liệu nhật ký → biểu đồ | Không |

Mọi màn hình có số dinh dưỡng phải hiện dòng: *"Số liệu là ước tính, không thay thế tư vấn y tế."*

## 4. Công thức dinh dưỡng (đề xuất, C tìm nguồn để xác nhận và viết thành code)

| Bước | Công thức |
|---|---|
| BMR (Mifflin-St Jeor) | Nam: 10 × cân nặng (kg) + 6,25 × chiều cao (cm) − 5 × tuổi + 5. Nữ: như trên nhưng −161 thay cho +5 |
| TDEE | BMR × hệ số vận động: 1,2 (ít) · 1,375 (nhẹ) · 1,55 (vừa) · 1,725 (nhiều) · 1,9 (rất nhiều) |
| Mục tiêu kcal | Giữ cân: TDEE · Giảm cân: TDEE − 300 đến 500 · Tăng cân/tăng cơ: TDEE + 300 |
| Protein | 1,2 g/kg (mặc định) · 1,6 g/kg (tăng cơ) |
| Fat | 25% tổng kcal ÷ 9 |
| Carb | Phần kcal còn lại ÷ 4 |
| Nước | Khoảng 30–35 ml/kg (cần nguồn xác nhận) |
| Ngưỡng an toàn | Cảnh báo nếu mục tiêu kcal thấp hơn BMR, hoặc người dùng đặt tốc độ giảm cân quá nhanh |

Con số 2.100 kcal trong ảnh mockup chỉ là minh họa; app luôn tính theo công thức.

## 5. Cấu trúc thư mục

```
eaternity/
├── src/
│   ├── pages/         TongQuan, NhatKy, GoiYMon, HoSo, WhatIf
│   ├── components/    thẻ dinh dưỡng, thẻ món, thanh tiến độ, dòng "ước tính"
│   ├── lib/           nutrition.ts (công thức), mealPicker.ts, supabase.ts
│   └── i18n/vi.ts     toàn bộ chữ tiếng Việt ở một chỗ
├── supabase/
│   ├── migrations/    tạo bảng và quyền truy cập (RLS)
│   ├── seed/foods.csv dữ liệu món do C nhập
│   └── functions/scan-food/   hàm gọi Gemini
├── docs/
└── .env.example       chỉ có TÊN biến, không có giá trị
```

## 6. Database

| Bảng | Cột chính | Ai được xem/sửa |
|---|---|---|
| `profiles` | tuổi, giới tính, chiều cao, cân nặng, mục tiêu, mức vận động, chế độ ăn, ngân sách/ngày, mục tiêu kcal/protein/carb/fat/nước | Chỉ chủ tài khoản |
| `foods` | tên món, loại (món ăn/nguyên liệu), khẩu phần, kcal, protein, carb, fat, giá, quán, cách ăn (ăn ngoài/tự nấu), nguyên liệu (với món tự nấu), nhãn, nguồn số liệu | Ai cũng xem; chỉ nhóm sửa (qua file seed) |
| `meal_logs` | người dùng, ngày, bữa, món, số khẩu phần, cách nhập (tay/ảnh) | Chỉ chủ tài khoản |
| `water_logs` | người dùng, thời điểm, ml | Chỉ chủ tài khoản |
| `scans` | đường dẫn ảnh, món AI đoán, món người dùng chọn cuối cùng | Chỉ chủ tài khoản |

Bảng `scans` dùng để đo **tỉ lệ AI nhận đúng**, một con số tốt cho phần pitch.

**Phạm vi dữ liệu:** app dành cho sinh viên nói chung, không gắn với một trường. Giá món ăn ngoài được khảo sát tại khu vực nhóm học (Bình Thạnh, TP.HCM) và hiển thị là "giá tham khảo tại TP.HCM". Mở rộng theo từng trường (quán quanh trường, người dùng đóng góp) thuộc Smart Canteen, giai đoạn sau.

## 7. Giới hạn gói miễn phí (tra ngày 6/12/2026)

| Dịch vụ | Giới hạn | Ảnh hưởng và cách xử lý |
|---|---|---|
| Supabase | 2 project đang chạy; 500 MB database mỗi project; 500.000 lượt gọi hàm/tháng; **project bị tạm dừng nếu ít hoạt động khoảng 1 tuần**; không có backup tự động | Đủ dùng. Từ 15/12 đến 18/12 phải mở app mỗi ngày hoặc vào dashboard bấm khôi phục trước buổi demo. B xuất dữ liệu ra file định kỳ |
| Supabase đăng nhập ẩn danh | Mặc định **30 tài khoản mới mỗi giờ cho mỗi địa chỉ IP** | Khi nhiều người thử cùng một wifi (ngày 14/12, buổi pitch), có thể chạm giới hạn → B tăng giới hạn trong dashboard trước buổi đó |
| Gemini | Giới hạn số lần gọi theo phút và theo ngày, tùy model; xem trong Google AI Studio. Dữ liệu gửi qua gói miễn phí có thể được Google dùng để cải thiện sản phẩm | Đủ cho demo. Ghi rõ điều này cho người dùng thử, không chụp ảnh có mặt người |
| Vercel Hobby | Chỉ dùng cho mục đích phi thương mại; không hỗ trợ cộng tác trên repo private | Repo public nên không bị ảnh hưởng (cần thử ngày 7/12) |

## 8. Quy trình làm việc

1. Không ai sửa trực tiếp `main`. Mỗi việc một nhánh: `feat/ho-so`, `feat/nhat-ky`, `data/mon-an-dot-1`, `docs/...`.
2. Làm xong mở Pull Request, **ít nhất 1 người khác duyệt** rồi mới merge.
3. Merge vào `main` thì Vercel tự cập nhật link web. Mỗi PR cũng có link xem thử riêng.
4. API key chỉ nằm ở: file `.env` trên máy (không commit) và phần cài đặt của Supabase/Vercel. Repo public nên commit nhầm key là lộ ngay.

## 9. Mốc quyết định tính năng nâng cao: tối 11/12

| Tình huống | Quyết định |
|---|---|
| Phần lõi chạy ổn + Food Scanner nhận đúng ≥ 60% trên 30 ảnh | Làm **Fridge Scanner** (dùng lại hàm Gemini) và **What-if** |
| Phần lõi ổn, Scanner kém | Food Scanner chuyển sang "AI đoán, người dùng chọn từ danh sách"; chỉ làm **What-if** |
| Phần lõi chưa xong | Không làm tính năng nâng cao; dồn sức hoàn thiện lõi |

Ngưỡng 60% là đề xuất, nhóm có thể đổi khi duyệt PR.

## 10. Nguồn tra cứu

- Vercel và repo private: https://vercel.com/docs/deployments/troubleshoot-project-collaboration
- Supabase giá và giới hạn: https://supabase.com/pricing
- Supabase tạm dừng project: https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase giới hạn đăng nhập: https://supabase.com/docs/guides/auth/rate-limits
- Supabase khóa API: https://supabase.com/docs/guides/api/api-keys
- Supabase secret cho hàm: https://supabase.com/docs/guides/functions/secrets
- Gemini giới hạn: https://ai.google.dev/gemini-api/docs/rate-limits
- GitHub khóa nhánh: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
