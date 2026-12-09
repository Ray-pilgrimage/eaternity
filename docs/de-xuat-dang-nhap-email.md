# Đề xuất: gắn email để dùng một tài khoản trên điện thoại và máy tính

> Trạng thái: **ĐỀ XUẤT**, chờ nhóm duyệt. C viết ngày 9/12/2026.
> Đổi phần Đăng nhập đã chốt ở `docs/tech-stack.md`, nên theo quy ước phải qua PR. Nếu duyệt, sửa dòng "Đăng nhập" ở đó.

## 1. Vấn đề

Mỗi trình duyệt hiện là một tài khoản ẩn danh riêng. Chụp món bằng điện thoại thì Nhật ký, Kho, Hồ sơ chỉ nằm trên điện thoại; mở web trên máy tính không thấy gì.

Sinh viên chụp món bằng điện thoại, nhưng xem Tổng quan, Lên món, Đi chợ trên máy tính thì dễ hơn (app ưu tiên màn hình máy tính). Cách làm được ngay: chuyển ảnh sang máy tính rồi tải lên ở màn Chụp ảnh. Cách này phải làm tay mỗi lần, và Kho, Lên món vẫn không chung.

## 2. Đề xuất

Giữ đăng nhập ẩn danh làm mặc định: mở web là dùng được, không hỏi email, như đã chốt. Thêm một lựa chọn **không bắt buộc** ở màn Hồ sơ: "Dùng trên máy khác".

1. **Máy đang dùng:** nhập email, Supabase gửi thư xác nhận, bấm link trong thư. Tài khoản ẩn danh thành tài khoản có email. Mã người dùng giữ nguyên nên toàn bộ dữ liệu giữ nguyên. Hàm: `supabase.auth.updateUser({ email })`.
2. **Máy khác:** nhập cùng email, nhận thư có link đăng nhập, bấm link trên máy đó là vào đúng tài khoản. Hàm: `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })`.

Không dùng mật khẩu. RLS không phải sửa: các bảng đang kiểm `auth.uid() = user_id`, mà mã người dùng không đổi.

## 3. Việc cần làm

Số giờ là ước lượng thô của C, nhóm sửa khi duyệt.

| Ai | Việc | Ước lượng |
|---|---|---|
| B | Supabase: cấu hình gửi mail riêng (mục 4.1); đặt Site URL và Redirect URLs là link Vercel; chỉnh giới hạn gửi mail ở Authentication → Rate Limits | 1–2 giờ |
| A hoặc B | `src/data`: thêm vào giao diện `Kho` các hàm gắn email, đăng nhập bằng email, đăng xuất, đọc email đang gắn. Bản `khoSupabase.ts` gọi Supabase; bản `khoTam.ts` báo "cần bật Supabase" | 1 giờ |
| A | Màn Hồ sơ: ô email, nút gửi link, trạng thái "đã gắn email", nút đăng xuất; gọi `refreshSession()` sau khi quay lại từ link | 2–3 giờ |
| C | Thử cả luồng trên 1 điện thoại và 1 máy tính; viết 3–4 dòng hướng dẫn cho người dùng thử | 1 giờ |

## 4. Vướng mắc phải biết trước

### 4.1. Gửi mail (quan trọng nhất)

Từ 26/9/2024, mail mặc định của Supabase **chỉ gửi tới thành viên trong tổ chức Supabase** của nhóm, và chỉ khoảng 2 thư mỗi giờ cho cả project. Người dùng thử sẽ không nhận được thư nếu không cấu hình gửi mail riêng (custom SMTP).

- Resend cần tên miền riêng mới gửi được cho người khác. Nhóm chưa có tên miền.
- Gmail (mật khẩu ứng dụng) hoặc Brevo có thể dùng mà không cần tên miền. B kiểm tra giới hạn gửi mỗi ngày trước khi chọn.
- Mật khẩu SMTP chỉ nhập vào dashboard Supabase. Không ghi vào repo, không gửi lên nhóm chat.

### 4.2. Các trường hợp khác

- **Máy thứ hai đã có dữ liệu ẩn danh:** đăng nhập email trên máy đó thì dữ liệu ẩn danh cũ của máy đó không gộp vào tài khoản email. Ghi rõ cạnh nút. Gộp được (tài liệu Supabase có ví dụ), nhưng phải viết hàm chuyển dữ liệu từng bảng, nên không làm trong đợt này.
- **Email đã gắn với tài khoản khác:** Supabase báo lỗi. App hướng dẫn dùng bước 2 (đăng nhập) thay vì bước 1.
- **Phiên cũ sau khi gắn email:** phiên vẫn bị đánh dấu ẩn danh tới khi làm mới. Gọi `refreshSession()` để hiện đúng trạng thái.
- **Mở link trong trình duyệt của app khác** (Zalo, Gmail): phiên có thể nằm ở trình duyệt riêng của app đó, không phải Chrome hay Safari. C thử và ghi vào hướng dẫn.
- **Dữ liệu cá nhân:** email chỉ nằm trong bảng đăng nhập của Supabase. Không chép sang bảng khác, không in ra log, không đưa vào file khảo sát. Ghi trong lời mời người dùng thử.
- **Bản lưu tạm (chưa cấu hình Supabase):** không có tính năng này.

## 5. Lịch

Theo `docs/plan.md` (sửa 9/12): làm tính năng đến hết 16/12, phần lõi phải chạy trên link web trước khi làm phần nâng cao, và phần nâng cao đã chốt hôm nay. Đề xuất này thêm việc sau khi đã chốt phạm vi, nên:

- Chỉ làm khi phần lõi và phần nâng cao đã chốt đều chạy, hoặc có người rảnh.
- 18h ngày 16/12 chưa chạy thì bỏ. Không ảnh hưởng gì: đăng nhập ẩn danh vẫn là mặc định.
- Nếu không kịp, để sau ngày nộp 18/12.

## 6. Phương án khác đã cân nhắc

| Phương án | Được | Mất |
|---|---|---|
| **Gắn email (đề xuất)** | Ai có email cũng dùng được; Supabase có hướng dẫn sẵn cho tài khoản ẩn danh | Phải cấu hình gửi mail riêng (mục 4.1) |
| Đăng nhập Google (`linkIdentity`) | Một lần bấm, không phải gửi mail | Phải tạo OAuth client trên Google Cloud và bật "manual linking" trong Supabase; Google chặn đăng nhập trong trình duyệt của một số app |
| Mã ghép thiết bị (quét QR) | Không cần email | Supabase không có sẵn, phải tự viết hàm server: quá sức trong thời gian còn lại |
| Không làm | Không tốn công | Người dùng chuyển ảnh sang máy tính rồi tải lên tay |

## 7. Cần nhóm chốt

1. Có làm không? Nếu có: trước hay sau ngày nộp 18/12?
2. Email hay Google?
3. B có nhận cấu hình gửi mail không, và ai làm màn Hồ sơ?

## Nguồn (tra ngày 9/12/2026)

- Supabase, chuyển tài khoản ẩn danh: https://supabase.com/docs/guides/auth/auth-anonymous/convert
- Supabase, đăng nhập ẩn danh: https://supabase.com/docs/guides/auth/auth-anonymous
- Supabase, gửi mail bằng SMTP riêng: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase, thay đổi mail mặc định (26/9/2024): https://supabase.com/changelog/29370-supabase-auth-changes-to-default-email-provider
- Resend, lỗi 403 khi gửi bằng tên miền resend.dev: https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
