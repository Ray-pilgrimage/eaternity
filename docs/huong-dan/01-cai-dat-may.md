# Cài đặt máy và chạy web lần đầu (A, B, C)

Dành cho máy **Windows**, làm **sau khi đã cài Git và Node.js LTS** (mục 2 trong [00-chung.md](00-chung.md)). Mất khoảng 20–30 phút. Làm lần lượt từng bước; bước nào lỗi thì xem [mục Gặp lỗi thì làm gì](#gặp-lỗi-thì-làm-gì) ở cuối trang.

| Bước | A | B | C |
|---|---|---|---|
| 1–6: kiểm tra, cấu hình Git, tải code, chạy web | Có | Có | Có |
| 7: file `.env.local` (kết nối Supabase) | Có (B gửi thông tin) | Có (tự tạo) | Không cần |
| 8: trợ lý AI | Claude Code | Claude Code | Copilot hoặc Gemini Code Assist |
| 9: Supabase CLI | Không | Có | Không |

**Gõ lệnh ở đâu:** mở **PowerShell** (bấm phím Windows, gõ `PowerShell`, Enter), hoặc Terminal trong VS Code (**Terminal** → **New Terminal**). Mỗi khung bên dưới là **một lệnh**: copy, dán, Enter, chờ chạy xong rồi mới gõ lệnh tiếp theo.

## Bước 1: Kiểm tra đã cài đủ

```powershell
git --version
```
```powershell
node -v
```
```powershell
npm -v
```

Mỗi lệnh phải in ra một số phiên bản (ví dụ `v24.x.x`). Nếu `npm -v` báo **"running scripts is disabled on this system"**, chạy lệnh dưới, gõ `Y` rồi Enter, sau đó **đóng PowerShell, mở lại** và kiểm tra lại:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Lệnh này chỉ áp dụng cho tài khoản Windows của bạn, cho phép chạy các script như `npm`.

## Bước 2: Khai báo tên cho Git (chỉ làm một lần)

Mỗi lần bạn lưu thay đổi (commit), Git ghi tên người làm. Dùng **đúng email đăng ký GitHub**:

```powershell
git config --global user.name "Ten Cua Ban"
```
```powershell
git config --global user.email "email-dang-ky-github@example.com"
```

## Bước 3: Chấp nhận lời mời vào repo

Chủ repo đã mời bạn làm collaborator. Mở email của GitHub (hoặc vào github.com/npunnie/eaternity/invitations) → **Accept invitation**. Chưa chấp nhận thì sau này không đẩy code lên được.

## Bước 4: Tải code về máy

Vào thư mục Documents (để dễ tìm), rồi tải repo:

```powershell
cd ~\Documents
```
```powershell
git clone https://github.com/npunnie/eaternity.git
```
```powershell
cd eaternity
```

Từ giờ, đầu dòng lệnh phải hiện `...\Documents\eaternity>`. **Mọi lệnh `npm` và `git` ở các bước sau đều chạy trong thư mục này.** Lần sau mở PowerShell, nhớ gõ lại `cd ~\Documents\eaternity` trước.

> Trong lúc PR khung web chưa được merge vào `main`, chạy thêm `git checkout feat/khung-web` để có code. Sau khi merge thì không cần.

## Bước 5: Mở bằng VS Code

```powershell
code .
```

Nếu báo không nhận lệnh `code`: mở VS Code → **File** → **Open Folder** → chọn `Documents\eaternity`. Nếu VS Code hỏi **"Do you trust the authors?"** → **Yes, I trust the authors**.

## Bước 6: Cài thư viện và chạy web

```powershell
npm install
```

Chờ khoảng 1–2 phút. Thấy dòng `added ... packages` là xong. Các dòng `npm warn` (màu vàng) có thể bỏ qua; chỉ dòng `npm error` (màu đỏ) mới là lỗi.

```powershell
npm run dev
```

Mở trình duyệt, vào **http://localhost:5173**. Thấy chữ EATERNITY và thanh điều hướng dưới là thành công. Cửa sổ PowerShell này phải **để mở** khi xem web; muốn tắt web thì bấm `Ctrl + C`.

**Xem trên điện thoại** (điện thoại và máy tính cùng một wifi):

```powershell
npm run dev -- --host
```

Mở địa chỉ ở dòng `Network:` (dạng `http://192.168.x.x:5173`) trên điện thoại. Nếu Windows hỏi cho phép Node.js qua tường lửa → tick **Private networks** → **Allow**.

## Bước 7: Kết nối Supabase (A và B)

Không có bước này web vẫn chạy, chỉ chưa lưu được dữ liệu. C bỏ qua bước này.

1. Tạo file `.env.local` từ file mẫu:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Mở `.env.local` trong VS Code, điền 2 giá trị của project **eaternity-dev**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
   ```
   - **B:** lấy trong Supabase → **Project Settings** → **API Keys** (Việc 1.3 trong [hướng dẫn của B](B-database-ai.md)), rồi gửi riêng cho A.
   - **A:** dán thông tin B gửi.
3. Lưu file, tắt web (`Ctrl + C`) rồi chạy lại `npm run dev`. Web chỉ đọc file `.env.local` lúc khởi động.

`.env.local` **không bao giờ** được commit (đã chặn sẵn trong `.gitignore`). **Không** để Gemini key hay `sb_secret_...` vào file này.

## Bước 8: Cài trợ lý AI

**A và B: Claude Code** (cần tài khoản Claude Pro)

```powershell
irm https://claude.ai/install.ps1 | iex
```

Đóng PowerShell, mở lại, kiểm tra bằng `claude --version`. Sau đó:

```powershell
cd ~\Documents\eaternity
```
```powershell
claude
```

Lần đầu sẽ mở trình duyệt để đăng nhập tài khoản Claude. Claude Code tự đọc `CLAUDE.md` trong repo nên biết quy ước của nhóm. Câu hỏi đầu tiên nên thử: *"Giải thích cấu trúc thư mục của repo này."*

**C: Copilot hoặc Gemini Code Assist** (miễn phí)

VS Code → biểu tượng **Extensions** ở thanh bên trái (hoặc `Ctrl + Shift + X`) → tìm **GitHub Copilot** (đăng nhập bằng GitHub) hoặc **Gemini Code Assist** (đăng nhập bằng Google) → **Install** → làm theo hướng dẫn đăng nhập.

## Bước 9: Supabase CLI (chỉ B)

Cách đơn giản nhất trên Windows là dùng qua `npx`, không phải cài thêm gì:

```powershell
npx supabase --version
```

Lần đầu npm hỏi `Ok to proceed? (y)` → gõ `y`. Từ đây, các lệnh trong hướng dẫn của B như `supabase login`, `supabase link`, `supabase db push` thì gõ thêm `npx` phía trước: `npx supabase login`.

## Bước 10: Thử đẩy code lần đầu

Để chắc chắn quyền đẩy code đã thông, làm một thay đổi nhỏ theo quy trình ở mục 4 của [00-chung.md](00-chung.md). Lần `git push` đầu tiên, Windows mở trình duyệt để **đăng nhập GitHub** → **Authorize**. Đăng nhập đúng tài khoản đã được mời vào repo.

A và B có thể nhờ Claude Code làm việc này: *"Tạo nhánh docs/thu-push, thêm tên tôi vào cuối README, commit, push và mở PR."*

## Làm hằng ngày

```powershell
cd ~\Documents\eaternity
```
```powershell
git checkout main
```
```powershell
git pull
```
```powershell
npm install
```
```powershell
npm run dev
```

`npm install` chỉ cần khi người khác vừa thêm thư viện mới (file `package.json` thay đổi). Chạy thừa cũng không sao.

## Gặp lỗi thì làm gì

| Thông báo lỗi (hoặc hiện tượng) | Nguyên nhân | Cách xử lý |
|---|---|---|
| `running scripts is disabled on this system` | Windows chặn chạy script | Bước 1: chạy `Set-ExecutionPolicy ...`, mở lại PowerShell. Hoặc gõ `npm.cmd` thay cho `npm` |
| `'git' / 'node' / 'npm' is not recognized` | Cài xong nhưng PowerShell cũ chưa nhận | Đóng hết PowerShell và VS Code, mở lại. Vẫn lỗi thì khởi động lại máy; vẫn lỗi thì cài lại, giữ lựa chọn mặc định về PATH |
| `ENOENT ... package.json` | Đang đứng sai thư mục, hoặc đang ở nhánh `main` khi khung web chưa merge | `cd ~\Documents\eaternity`; kiểm tra có file `package.json` bằng `dir`. Không có thì xem lại ghi chú ở Bước 4 |
| `destination path 'eaternity' already exists` | Đã tải repo rồi | Không cần clone lại: `cd eaternity` rồi `git pull` |
| `Repository not found` hoặc `403` khi `git push` | Chưa chấp nhận lời mời, hoặc máy đang nhớ tài khoản GitHub khác | Làm Bước 3. Nếu đã chấp nhận: mở **Credential Manager** của Windows → **Windows Credentials** → xóa mục `git:https://github.com` → push lại và đăng nhập đúng tài khoản |
| `npm error` có chữ `ETIMEDOUT`, `ECONNRESET`, `network` | Mạng chập chờn hoặc wifi chặn | Chạy lại `npm install`; đổi sang mạng khác (ví dụ 4G phát từ điện thoại) |
| `npm error` có chữ `EPERM` hoặc `EBUSY` | File đang bị chương trình khác giữ | Tắt web (`Ctrl + C`), đóng VS Code, chạy lại `npm install` |
| `Port 5173 is in use` | Có một cửa sổ khác đang chạy web | Vite tự chuyển sang cổng 5174, mở đúng địa chỉ in ra. Hoặc tắt cửa sổ cũ |
| Trang trắng, hoặc chữ đỏ trên trang | Lỗi trong code | Xem lỗi ở cửa sổ PowerShell đang chạy web, và trên trình duyệt bấm `F12` → tab **Console**. Copy toàn bộ lỗi, hỏi trợ lý AI |
| Điện thoại không mở được link `Network` | Khác wifi, tường lửa chặn, hoặc wifi trường không cho các máy thấy nhau | Kiểm tra cùng wifi và đã bấm **Allow** ở tường lửa. Vẫn không được thì dùng 4G phát từ điện thoại cho máy tính, hoặc chờ link xem thử của Vercel trong PR |
| Đã điền `.env.local` nhưng web vẫn không lưu dữ liệu | Web chỉ đọc file lúc khởi động; hoặc tên biến sai | Tắt web và chạy lại `npm run dev`. Kiểm tra tên file đúng `.env.local` (không phải `.env.local.txt`) và tên biến giống hệt `.env.example` |
| `Your local changes would be overwritten` khi `git pull` hoặc `git checkout` | Bạn đang có thay đổi chưa lưu | Nhờ trợ lý AI: *"Tôi muốn giữ/bỏ các thay đổi đang có, rồi chuyển nhánh"*. Không chắc thì hỏi nhóm, đừng xóa |
| `CONFLICT` / `merge conflict` | Hai người sửa cùng một chỗ | Không tự xóa đoạn của người khác. Nhờ trợ lý AI giải thích, hoặc hỏi người viết đoạn kia |
| `LF will be replaced by CRLF` | Khác kiểu xuống dòng giữa Windows và Mac/Linux | Chỉ là cảnh báo, bỏ qua |
| `'claude' is not recognized` | PowerShell chưa nhận lệnh mới | Đóng, mở lại PowerShell. Vẫn lỗi thì chạy lại lệnh cài ở Bước 8 |

**Lỗi không có trong bảng:** gửi cho trợ lý AI (hoặc nhóm chat) đủ 3 thứ:
1. Đang làm bước nào, gõ lệnh gì.
2. **Toàn bộ** thông báo lỗi (copy chữ, không chỉ chụp một phần màn hình).
3. Kết quả của `git --version`, `node -v`, và đang ở thư mục nào.

Ví dụ câu hỏi: *"Tôi đang ở bước 6, chạy `npm install` trong thư mục Documents\eaternity thì bị lỗi sau: (dán lỗi). Lỗi này là gì và tôi cần làm gì?"*
