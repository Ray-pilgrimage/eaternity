# EATERNITY

Web dinh dưỡng cho sinh viên, ưu tiên màn hình máy tính, vẫn dùng được trên điện thoại. Đọc `CLAUDE.md` và `docs/` trước khi làm.

**Link web:** https://eaternity-tau.vercel.app (tự cập nhật mỗi khi merge vào `main`; mỗi PR có link xem thử riêng do bot Vercel bình luận).

## Chạy trên máy

Cần Node.js bản LTS (kiểm tra bằng `node -v`).

```bash
npm install          # cài thư viện, chỉ cần chạy lần đầu hoặc khi package.json đổi
npm run dev          # mở http://localhost:5173
```

Xem trên điện thoại (cùng wifi với máy tính): `npm run dev -- --host`, rồi mở địa chỉ `Network` hiện trong Terminal.

## Kết nối Supabase

1. Copy `.env.example` thành `.env.local`.
2. Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` của project **dev** (B gửi riêng).
3. `.env.local` không bao giờ được commit. Gemini key không bao giờ nằm ở đây.

Chưa có `.env.local` thì web vẫn chạy, chỉ chưa lưu được dữ liệu.

## Lệnh khác

| Lệnh | Để làm gì |
|---|---|
| `npm run build` | Kiểm tra lỗi TypeScript và build bản chạy thật (Vercel chạy lệnh này) |
| `npm run lint` | Soát lỗi code thường gặp |
| `npm test` | Chạy test tự động |

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `src/pages/` | Mỗi màn hình một file |
| `src/components/` | Thành phần dùng chung (thanh điều hướng, dòng "ước tính"…) |
| `src/lib/` | `supabase.ts`; sau này `nutrition.ts` (C), `mealPicker.ts` (B) |
| `src/i18n/vi.ts` | Toàn bộ chữ tiếng Việt |
| `supabase/seed/` | `foods.csv` do C đưa vào |
| `docs/` | Kế hoạch, công nghệ, hướng dẫn từng người |
