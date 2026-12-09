# Kế hoạch EATERNITY

> **Cập nhật 7/12:** nhóm đã chốt v2 (Kho thông minh, không ngân sách). Lịch từ 8/12 và phần thay đổi của từng người: [huong-dan/v2-cap-nhat.md](huong-dan/v2-cap-nhat.md).

Hoàn thiện 15/12, nộp 18/12. Giao diện **ưu tiên máy tính** (chiếu khi pitch, người dùng thử trên laptop), vẫn dùng được trên điện thoại; giao diện tiếng Việt.
Công nghệ và cách làm: xem `docs/tech-stack.md`. Hướng dẫn từng người: `docs/huong-dan/`.

## Vai trò

| Người | Vai trò | Làm trong repo? | Công cụ AI |
|---|---|---|---|
| A | Giao diện, deploy, What-if | Có | Claude Code (Claude Pro) |
| B | Database, Meal Picker, hàm gọi AI, Fridge Scanner | Có | Claude Code (Claude Pro) |
| C | Prompt và đánh giá AI (Food/Fridge Scanner), công thức dinh dưỡng, script kiểm tra dữ liệu món | Có | Google AI Studio, công cụ AI miễn phí |
| D | Dữ liệu món, khảo sát, người dùng thử, ảnh thử AI, trích dẫn, pitch | Không | — |

D làm hoàn toàn trên Google Sheets/Forms/Drive và trình duyệt điện thoại; C là người đưa dữ liệu của D vào repo. Việc của D nhiều nhưng đơn giản; lịch chi tiết ở `docs/huong-dan/D-du-lieu-khao-sat-pitch.md`.

## Mốc chung

| Ngày | Mốc | Cách kiểm tra |
|---|---|---|
| 6/12 | Chốt phạm vi, vai trò, công nghệ | PR tài liệu được duyệt |
| 8/12 | Tính được mục tiêu dinh dưỡng; có 30 món | Nhập hồ sơ trên link web ra đúng số kcal |
| 9/12 | Ghi được bữa ăn và nước; có 50 món | Ghi 3 bữa, số trên Tổng quan cập nhật |
| 10/12 | Gợi ý món đúng ngân sách | 3–5 món, không món nào vượt ngân sách |
| 11/12 | Food Scanner chạy trên link web | C có tỉ lệ nhận đúng trên 30 ảnh |
| **Tối 11/12** | **Quyết định tính năng nâng cao** | Theo bảng ở mục 9 trong `tech-stack.md` |
| 13/12 | Tính năng nâng cao chạy được (nếu làm) | Demo được trên link web |
| 14/12 | Người dùng thử | Có danh sách lỗi |
| 15/12 | **Chốt bản hoàn thiện, ngừng thêm tính năng** | Backup dữ liệu xong |
| 18/12 | Nộp | Link web, pitch, video |

**Sửa 9/12 (chốt lịch mới):** cả nhóm ôn thi đến 10h30 ngày 12/12; ai rảnh thì làm trước, theo đúng thứ tự dưới đây. Làm tính năng đến hết 16/12, 17/12 chỉ sửa lỗi, 18/12 nộp. Phần nâng cao chốt luôn hôm nay, không chờ tối 11/12: What-if, Trợ lý chat, Menu quán (scan-menu), Nhập Kho bằng ảnh (scan-kho). Bỏ: Công thức AI, thông báo đẩy.

- **Chiều 12/12–13/12 (phần lõi).** A: merge PR, deploy hàm tro-ly, nối AI thật vào Chụp ảnh và ô chat, màn What-if. B: (Việc 5 đã xong 9/12) scan-food và _shared/llm.ts (Việc 7), uoc-tinh và goi-y-loc (Việc 8). C: đo prompt scan-food (30 ảnh của D) và goi-y-loc (20 câu); viết prompt scan-menu, scan-kho. D: gửi đủ 30 ảnh món, 10 ảnh menu quán, 10 ảnh hóa đơn hoặc tủ lạnh.
- **14–16/12 (phần nâng cao).** A: màn Menu quán, màn Nhập Kho bằng ảnh. B: hàm scan-menu, rồi scan-kho. C: đo scan-menu, scan-kho. D: tổ chức người dùng thử ngày 15/12, ghi lỗi; khung pitch.
- **Quy tắc cắt:** phần lõi phải chạy trên link web trước khi làm nâng cao. 18h ngày 16/12, phần nâng cao nào chưa chạy thì bỏ (scan-kho bỏ trước). 17/12: chỉ sửa lỗi, quay demo. 18/12: nộp.

## Lịch từng người

| Ngày | A | B | C | D |
|---|---|---|---|---|
| 7/12 | Khung web, PR đầu tiên | Supabase, Gemini key, bảng database | Cài công cụ; công thức; script kiểm tra dữ liệu | Tạo Sheet món, nhập món; soạn khảo sát |
| 8/12 | Hồ sơ; nối Vercel cùng chủ repo | Lưu hồ sơ; nạp 30 món | Công thức, script kiểm tra → PR; soát và đưa 30 món vào repo | **Đủ 30 món**; gửi khảo sát |
| 9/12 | Tổng quan, Nhật ký, nước | Lưu nhật ký, nước | Prompt Food Scanner bản 1 (10 ảnh đầu); soát và đưa 50 món vào repo | **Đủ 50 món**; chụp 10 ảnh món |
| 10/12 | Gợi ý món | Logic Meal Picker | Thử prompt trên 30 ảnh, chỉnh | Khảo sát giá quán ăn gần trường + chụp đủ 30 ảnh |
| 11/12 | Màn hình chụp ảnh | Hàm `scan-food` dùng prompt của C | Đo tỉ lệ đúng trên link web | Dùng thử app, ghi lỗi; tổng hợp khảo sát |
| 12–13/12 | What-if (nếu làm) | Fridge Scanner (nếu làm) | Prompt Fridge Scanner, thử 10 ảnh tủ lạnh | Sửa dữ liệu; mời người thử; kiểm tra trích dẫn; khung pitch |
| 14/12 | Sửa lỗi giao diện | Sửa lỗi logic; tăng giới hạn đăng nhập | Sửa lỗi công thức/prompt | **Tổ chức người dùng thử** |
| 15/12 | Chốt | Chốt, backup dữ liệu | Chốt | Chốt bảng món, danh sách lỗi |
| 16–18/12 | Sửa lỗi; quay demo app | Giữ Supabase hoạt động | Sửa lỗi; số liệu AI cho pitch | **Pitch, video, nộp** |

## Quy tắc khi trễ hạn

- Dữ liệu món là việc gấp nhất: thiếu 30 món vào tối 8/12 thì D dừng mọi việc khác để nhập, C hỗ trợ nhập cùng.
- Phần lõi chưa xong vào tối 11/12 thì không làm tính năng nâng cao.
- Sau 15/12 chỉ sửa lỗi, không thêm tính năng.
