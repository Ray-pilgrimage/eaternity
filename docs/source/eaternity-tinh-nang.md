# EATERNITY: Đối tượng sử dụng và tính năng chính

*Don't just track what you eat. Let AI understand what your body needs.*

## 1. Đối tượng sử dụng

### Nhóm người dùng chính: sinh viên 18-24 tuổi

Đặc điểm chung:

- Ở trọ, ký túc xá hoặc ở xa gia đình, tự lo bữa ăn.

- Ngân sách ăn uống hạn chế (ước tính 30-70k/bữa, nên khảo sát để xác
  > nhận con số).

- Ăn theo thói quen hoặc theo giá: cơm bình dân, mì gói, đồ ăn nhanh,
  > trà sữa, nước ngọt.

- Ít kiến thức dinh dưỡng, ít thời gian và không có người hướng dẫn.

### Ba persona điển hình

| Persona                                  | Hoàn cảnh                                | Vấn đề chính                                        | Cần gì từ app                                   |
|------------------------------------------|------------------------------------------|-----------------------------------------------------|-------------------------------------------------|
| **Sinh viên năm nhất ở trọ**             | Ngân sách ~50k/bữa, tự nấu ít            | Ăn thiếu rau và protein, không biết chọn món        | Gợi ý món rẻ mà đủ chất, danh sách đi chợ       |
| **Sinh viên muốn giảm cân hoặc tập gym** | Có mục tiêu cân nặng rõ                  | Không biết ăn bao nhiêu là đủ, ghi nhật ký tốn công | Tính nhu cầu calories, chụp ảnh là ghi xong     |
| **Sinh viên năm cuối, bận đồ án và thi** | Thức khuya, uống nhiều cà phê và trà sữa | Ngủ ít, ít uống nước, ăn thất thường                | Nhắc nhở thông minh, thấy rõ tác động thói quen |

### Nhóm phụ

Người trẻ mới đi làm, có hoàn cảnh tương tự (ngân sách hạn chế, tự lo
bữa ăn).

### Nhóm nằm ngoài phạm vi (nên ghi rõ trong app)

Người có bệnh lý (tiểu đường, thận, tim mạch...), phụ nữ mang thai,
người có tiền sử rối loạn ăn uống. Với nhóm này, app chỉ nên hiển thị
cảnh báo và khuyên gặp chuyên gia, không đưa ra kế hoạch ăn uống.

## 2. Tính năng cốt lõi

### Nền tảng chung: Hồ sơ cá nhân (Personal Health Profile)

- **Nhập khi đăng ký:** tuổi, giới tính, chiều cao, cân nặng, mục tiêu
  > (giảm cân, tăng cân, giữ cân, tăng cơ, ăn lành mạnh), chế độ ăn (ăn
  > chay, dị ứng, kiêng), mức vận động, ngân sách ngày/tuần, khu vực
  > sinh sống.

- **Hệ thống tự làm:** tính BMR/TDEE, đặt mục tiêu calories, protein,
  > carb, fat, nước mỗi ngày; cập nhật khi người dùng đổi cân nặng hoặc
  > mục tiêu.

### Tính năng 1: AI Nutrition Calculator (Tính nhu cầu dinh dưỡng)

- **Chức năng:** tạo mục tiêu dinh dưỡng riêng cho từng người.

- **Cách hoạt động:** dựa trên hồ sơ, AI tính lượng calories và macro
  > mỗi ngày. Mỗi tuần, AI so sánh mục tiêu với dữ liệu thực tế (cân
  > nặng, lượng ăn, vận động) và đề xuất điều chỉnh.

- **Kết quả:** màn hình mục tiêu ngày, giải thích đơn giản ("Bạn cần
  > khoảng X kcal vì...") và cảnh báo nếu mục tiêu người dùng đặt quá
  > cực đoan (ví dụ giảm cân quá nhanh).

### Tính năng 2: AI Food Scanner (Chụp ảnh ghi nhật ký)

- **Chức năng:** ghi bữa ăn bằng một tấm ảnh thay vì nhập tay.

- **Cách hoạt động:**

  1.  Người dùng chụp ảnh bữa ăn.

  2.  Computer Vision nhận diện món và thành phần.

  3.  AI ước tính khẩu phần, calories, protein, carb, fat.

  4.  Người dùng xác nhận hoặc sửa (đổi món, tăng giảm khẩu phần).

  5.  Dữ liệu tự cập nhật vào nhật ký trong ngày.

- **Điểm quan trọng:** luôn có bước chỉnh sửa và hiển thị "ước tính", vì
  > ảnh chỉ cho kết quả gần đúng. Ưu tiên cơ sở dữ liệu món Việt (cơm
  > tấm, bún, phở, hủ tiếu, cơm phần...).

### Tính năng 3: AI Smart Meal Picker (Chọn món thông minh)

- **Chức năng:** trả lời câu hỏi "Hôm nay ăn gì?".

- **Đầu vào:** ngân sách bữa này, khẩu vị, vị trí, calories và dinh
  > dưỡng đã nạp trong ngày, và tùy chọn là ảnh menu.

- **Cách hoạt động:** AI tính phần dinh dưỡng còn thiếu của ngày (ví dụ
  > còn thiếu protein, dư carb), rồi lọc và xếp hạng món phù hợp. Nếu
  > người dùng chụp menu quán, AI đọc menu và đánh dấu món nên chọn.

- **Kết quả:** 3-5 món gợi ý kèm giá, ước tính calories và lý do chọn
  > ("Món này bổ sung protein bạn còn thiếu, dưới ngân sách 45k").

### Tính năng 4: AI Budget Nutrition (Thực đơn theo ngân sách)

- **Chức năng:** lên thực đơn ngày hoặc tuần trong giới hạn chi tiêu.

- **Cách hoạt động:** người dùng nhập ngân sách, số bữa tự nấu hoặc ăn
  > ngoài, thiết bị bếp có sẵn. AI tạo thực đơn cân bằng dinh dưỡng và
  > tối ưu chi phí nguyên liệu.

- **Kết quả:** thực đơn theo ngày, danh sách mua sắm gộp theo loại, tổng
  > chi phí dự kiến, gợi ý thực phẩm thay thế rẻ hơn (ví dụ trứng, đậu
  > hũ thay thịt bò khi hết ngân sách).

### Tính năng 5: AI Hydration & Health Tracker (Nước, giấc ngủ, vận động)

- **Chức năng:** theo dõi các thói quen nền tảng ảnh hưởng sức khỏe.

- **Theo dõi:** lượng nước (bấm nhanh hoặc đồng bộ), giờ ngủ và thức,
  > hoạt động thể chất (nhập tay hoặc kết nối điện thoại/đồng hồ).

- **Cách hoạt động:** đặt mục tiêu nước theo cân nặng và vận động. Lời
  > nhắc dựa trên thói quen thực tế, không nhắc cứng nhắc. Ví dụ, nếu
  > bạn thường quên uống nước buổi chiều, app nhắc đúng khung giờ đó.
  > Liên kết dữ liệu: ngủ ít thì AI gợi ý lại bữa sáng và lượng
  > caffeine.

- **Kết quả:** biểu đồ ngày/tuần và nhận xét ngắn.

### Tính năng 6: AI Health Forecast (Phân tích xu hướng và dự báo)

- **Chức năng:** giúp người dùng thấy trước hệ quả của thói quen hiện
  > tại.

- **Cách hoạt động:** phân tích ít nhất 1-2 tuần dữ liệu để phát hiện
  > mẫu: ví dụ thường thiếu protein vào cuối tuần, uống trà sữa 5
  > lần/tuần, ngủ dưới 6 tiếng trước ngày thi.

- **Kết quả:** báo cáo tuần ("3 xu hướng cần chú ý"), kèm gợi ý hành
  > động nhỏ, cụ thể.

## 3. Tính năng nâng cao (điểm khác biệt)

### Fridge Scanner (Quét tủ lạnh)

- Người dùng chụp tủ lạnh hoặc kệ bếp, AI nhận diện nguyên liệu.

- Đề xuất 3-5 món có thể nấu ngay, ưu tiên món đáp ứng phần dinh dưỡng
  > còn thiếu của ngày.

- Người dùng có thể thêm hoặc sửa nguyên liệu AI nhận sai.

### Smart Canteen (Căn-tin và quán quanh trường)

- Lưu menu căn-tin và quán gần trường (do người dùng chụp lên hoặc nhập,
  > có thể cộng đồng đóng góp).

- AI xếp hạng món theo thể trạng, mục tiêu và ngân sách, ví dụ "Top món
  > nên ăn hôm nay quanh trường".

### Food Waste Predictor (Dự đoán thực phẩm hết hạn)

- Ghi nguyên liệu đã mua (qua danh sách mua sắm, quét hóa đơn hoặc nhập
  > tay) cùng hạn dùng ước tính.

- Nhắc nguyên liệu sắp hết hạn và đề xuất món để dùng hết, giúp tiết
  > kiệm tiền.

### What-if Health Simulation (Mô phỏng "nếu...")

- Người dùng chọn một thay đổi, ví dụ "thay nước ngọt bằng nước lọc
  > trong 30 ngày".

- AI tính ra chênh lệch lượng đường, calories và ước tính tác động (ví
  > dụ lượng calories giảm mỗi tuần), hiển thị dưới dạng biểu đồ trước
  > và sau.

- Lưu ý: đây là mô phỏng dựa trên số liệu dinh dưỡng, không phải dự đoán
  > y khoa.

## 4. Cách các tính năng kết nối nhau

Ví dụ một buổi trưa của một sinh viên năm nhất ở trọ:

1.  **Hồ sơ** cho biết mục tiêu 2.100 kcal, 80g protein.

2.  **Food Scanner** ghi bữa sáng (mì gói, thiếu protein) và **Tracker**
    > ghi ngủ 5 tiếng.

3.  **Meal Picker** nhận biết còn thiếu protein, ngân sách 40k, chọn món
    > "cơm gà xé" thay vì mì.

4.  Buổi tối, **Budget Nutrition** gợi ý mua thêm trứng và đậu hũ,
    > **Health Forecast** ghi nhận xu hướng thiếu protein để nhắc vào
    > tuần sau.

## 5. Gợi ý ưu tiên phát triển (MVP)

| Ưu tiên               | Tính năng                                                                               | Lý do                                                           |
|-----------------------|-----------------------------------------------------------------------------------------|-----------------------------------------------------------------|
| **Giai đoạn 1 (MVP)** | Hồ sơ + Nutrition Calculator, Food Scanner, Smart Meal Picker, Hydration Tracker cơ bản | Tạo vòng lặp dùng hằng ngày, dễ demo                            |
| **Giai đoạn 2**       | Budget Nutrition, Health Forecast                                                       | Cần có dữ liệu tích lũy                                         |
| **Giai đoạn 3**       | Fridge Scanner, Smart Canteen, Food Waste Predictor, What-if Simulation                 | Tạo điểm khác biệt, phụ thuộc dữ liệu và độ chính xác nhận diện |

nên chọn 1-2 tính năng WOW (ví dụ Fridge Scanner và What-if Simulation)
để demo thật mượt thay vì làm all

\* **Lưu ý chung của sản phẩm:** calories và khẩu phần nhận diện qua ảnh
chỉ là ước tính, và mọi gợi ý của AI không thay thế tư vấn y tế. Nên
hiển thị lưu ý này ngay tại các màn hình có số liệu.

<img src="media/image3.jpg" style="width:6.5in;height:4.625in" />

<img src="media/image2.jpg" style="width:6.5in;height:4.625in" /><img src="media/image1.png" style="width:6.5in;height:3.65278in" />
