# Dữ liệu món (seed)

A đặt file `foods.csv` vào thư mục này qua Pull Request, sau khi chạy script kiểm tra dữ liệu.
Mẫu cột: xem `docs/huong-dan/D-du-lieu-khao-sat-pitch.md`, mục "Cột".
B nạp file này vào bảng `foods` trên Supabase.

## Công thức nấu

`recipes.csv` là tab Gói 7 của Sheet món tải về (cột `ten_mon, nguyen_lieu, loai_dam, so_phut, cac_buoc`, xem `docs/huong-dan/phu-giup.md`).
Chạy `npm run recipes-sql` để kiểm và tạo `recipes.sql`. B dán `foods.sql` trước, rồi `recipes.sql`.
