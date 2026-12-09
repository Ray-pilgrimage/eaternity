-- EATERNITY v2 (Kho thông minh, không ngân sách)
-- Schema khớp với src/types.ts, docs/tech-stack.md mục 6 và docs/huong-dan/B-database-ai.md (Việc 4).
-- Không tạo cột gia_vnd, quan, ngan_sach_ngay (đã bỏ ở v2).

-- Hàm cập nhật updated_at tự động cho bảng profiles
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 1. profiles (Hồ sơ người dùng — chỉ chủ tài khoản đọc/ghi)
-- =============================================================================
create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  gioi_tinh text not null check (gioi_tinh in ('nam', 'nu')),
  tuoi integer not null check (tuoi > 0),
  chieu_cao_cm numeric not null check (chieu_cao_cm > 0),
  can_nang_kg numeric not null check (can_nang_kg > 0),
  muc_van_dong text not null check (muc_van_dong in ('it', 'nhe', 'vua', 'nhieu', 'rat_nhieu')),
  muc_tieu text not null check (muc_tieu in ('giam_can', 'giu_can', 'tang_can', 'tang_co')),
  che_do_an text not null default 'binh_thuong' check (che_do_an in ('binh_thuong', 'chay')),
  kcal_tu_chon integer check (kcal_tu_chon is null or kcal_tu_chon > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_owner_all"
  on public.profiles
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 2. foods (Món ăn & nguyên liệu chung — đã đăng nhập kể cả ẩn danh đều đọc được, không ghi từ client)
-- Lưu ý khi nạp foods.csv: tách cột nguyen_lieu và nhan ngăn bằng ';' thành mảng text[].
-- =============================================================================
create table public.foods (
  id uuid primary key default gen_random_uuid(),
  ten_mon text not null unique,
  loai text not null check (loai in ('mon_an', 'nguyen_lieu')),
  khau_phan text not null,
  khau_phan_g numeric check (khau_phan_g is null or khau_phan_g >= 0),
  kcal numeric not null check (kcal >= 0),
  protein_g numeric not null check (protein_g >= 0),
  carb_g numeric not null check (carb_g >= 0),
  fat_g numeric not null check (fat_g >= 0),
  khu_vuc text check (khu_vuc is null or khu_vuc in ('an_ngoai', 'tu_nau')),
  nguyen_lieu text[] not null default '{}',
  nhan text[] not null default '{}' check (
    nhan <@ array[
      'chay',
      'nhieu_dam',
      'it_dau_mo',
      'nhieu_rau',
      'nhieu_duong',
      'do_uong',
      'an_sang',
      'mon_tay'
    ]::text[]
  ),
  nguon text not null default '',
  dang_mon text check (dang_mon is null or dang_mon in ('com', 'nuoc', 'banh', 'nhe', 'uong')),
  nhom text check (nhom is null or nhom in ('co_san')),
  so_ngay_bao_quan integer check (so_ngay_bao_quan is null or so_ngay_bao_quan > 0),
  created_at timestamptz not null default now()
);

create index foods_loai_idx on public.foods (loai);

alter table public.foods enable row level security;

create policy "foods_select_authenticated"
  on public.foods
  for select
  to authenticated
  using (true);

-- =============================================================================
-- 3. user_foods (Món người dùng tự lưu / AI ước tính đã xác nhận — chỉ chủ tài khoản)
-- =============================================================================
create table public.user_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ten_mon text not null,
  loai text not null default 'mon_an' check (loai in ('mon_an', 'nguyen_lieu')),
  khau_phan text not null default '1 phần',
  khau_phan_g numeric check (khau_phan_g is null or khau_phan_g >= 0),
  kcal numeric not null check (kcal >= 0),
  protein_g numeric not null check (protein_g >= 0),
  carb_g numeric not null check (carb_g >= 0),
  fat_g numeric not null check (fat_g >= 0),
  khu_vuc text check (khu_vuc is null or khu_vuc in ('an_ngoai', 'tu_nau')),
  nguyen_lieu text[] not null default '{}',
  nhan text[] not null default '{}' check (
    nhan <@ array[
      'chay',
      'nhieu_dam',
      'it_dau_mo',
      'nhieu_rau',
      'nhieu_duong',
      'do_uong',
      'an_sang',
      'mon_tay'
    ]::text[]
  ),
  nguon text not null default '',
  dang_mon text check (dang_mon is null or dang_mon in ('com', 'nuoc', 'banh', 'nhe', 'uong')),
  nhom text check (nhom is null or nhom in ('co_san')),
  so_ngay_bao_quan integer check (so_ngay_bao_quan is null or so_ngay_bao_quan > 0),
  la_uoc_tinh boolean not null default true,
  created_at timestamptz not null default now()
);

create index user_foods_user_id_idx on public.user_foods (user_id);

alter table public.user_foods enable row level security;

create policy "user_foods_owner_all"
  on public.user_foods
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 4. meal_logs (Nhật ký bữa ăn — chỉ chủ tài khoản)
-- Lưu ý: mon_id có thể trỏ tới foods(id) hoặc user_foods(id) nên không đặt FK cố định 1 bảng.
-- =============================================================================
create table public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ngay date not null,
  bua text not null check (bua in ('sang', 'trua', 'toi', 'phu')),
  mon_id uuid not null,
  so_khau_phan numeric not null check (so_khau_phan > 0),
  cach_nhap text not null check (cach_nhap in ('tay', 'anh', 'uoc_tinh')),
  tao_luc timestamptz not null default now()
);

create index meal_logs_user_ngay_idx on public.meal_logs (user_id, ngay);

alter table public.meal_logs enable row level security;

create policy "meal_logs_owner_all"
  on public.meal_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 5. water_logs (Nhật ký uống nước — chỉ chủ tài khoản)
-- =============================================================================
create table public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  thoi_diem timestamptz not null default now(),
  ml integer not null check (ml > 0)
);

create index water_logs_user_thoi_diem_idx on public.water_logs (user_id, thoi_diem);

alter table public.water_logs enable row level security;

create policy "water_logs_owner_all"
  on public.water_logs
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 6. scans (Lịch sử quét ảnh AI & đo tỉ lệ nhận đúng — chỉ chủ tài khoản)
-- =============================================================================
create table public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  duong_dan_anh text,
  image_hash text,
  ai_doan jsonb not null default '[]'::jsonb,
  mon_da_chon_id uuid,
  ten_mon_da_chon text,
  tao_luc timestamptz not null default now()
);

create index scans_user_tao_luc_idx on public.scans (user_id, tao_luc desc);
create index scans_user_image_hash_idx on public.scans (user_id, image_hash) where image_hash is not null;

alter table public.scans enable row level security;

create policy "scans_owner_all"
  on public.scans
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 7. kho_lo (Kho nguyên liệu theo lô — chỉ chủ tài khoản)
-- =============================================================================
create table public.kho_lo (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mon_id uuid not null references public.foods(id) on delete cascade,
  so_luong numeric not null check (so_luong > 0),
  ngay_nhap date not null default current_date,
  han_dung date not null,
  nguon_nhap text not null default 'tay' check (nguon_nhap in ('tay', 'hoa_don', 'anh_do_moi', 'kiem_ke')),
  created_at timestamptz not null default now()
);

create index kho_lo_user_han_dung_idx on public.kho_lo (user_id, han_dung);

alter table public.kho_lo enable row level security;

create policy "kho_lo_owner_all"
  on public.kho_lo
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =============================================================================
-- 8. recipes (Công thức tự nấu — đã đăng nhập kể cả ẩn danh đều đọc được, không ghi từ client)
-- =============================================================================
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  food_id uuid references public.foods(id) on delete set null,
  ten text not null,
  kcal numeric not null check (kcal >= 0),
  protein_g numeric not null check (protein_g >= 0),
  carb_g numeric not null check (carb_g >= 0),
  fat_g numeric not null check (fat_g >= 0),
  loai_dam text not null,
  so_phut integer not null check (so_phut > 0),
  cac_buoc text[] not null default '{}',
  nguon text not null default 'nhom' check (nguon in ('nhom', 'ai')),
  created_at timestamptz not null default now()
);

alter table public.recipes enable row level security;

create policy "recipes_select_authenticated"
  on public.recipes
  for select
  to authenticated
  using (true);

-- =============================================================================
-- 9. recipe_ingredients (Nguyên liệu của từng công thức — đã đăng nhập kể cả ẩn danh đều đọc được, không ghi từ client)
-- luong = 0 nghĩa là chỉ cần có (thường là đồ co_san như gia vị).
-- =============================================================================
create table public.recipe_ingredients (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  mon_id uuid not null references public.foods(id) on delete cascade,
  luong numeric not null default 0 check (luong >= 0),
  primary key (recipe_id, mon_id)
);

create index recipe_ingredients_mon_id_idx on public.recipe_ingredients (mon_id);

alter table public.recipe_ingredients enable row level security;

create policy "recipe_ingredients_select_authenticated"
  on public.recipe_ingredients
  for select
  to authenticated
  using (true);

-- =============================================================================
-- 10. plan_items (Thực đơn đã lên — chỉ chủ tài khoản)
-- Đúng một trong hai: recipe_id (công thức tự nấu) hoặc food_id (món ăn ngoài).
-- =============================================================================
create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ngay date not null,
  bua text not null check (bua in ('sang', 'trua', 'toi', 'phu')),
  recipe_id uuid references public.recipes(id) on delete cascade,
  food_id uuid references public.foods(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(recipe_id, food_id) = 1)
);

create index plan_items_user_ngay_idx on public.plan_items (user_id, ngay);

alter table public.plan_items enable row level security;

create policy "plan_items_owner_all"
  on public.plan_items
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
