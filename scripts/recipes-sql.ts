// Chạy: npm run recipes-sql → tạo supabase/seed/recipes.sql từ supabase/seed/recipes.csv (tab Gói 7 tải về dạng CSV).
// Tên món, nguyên liệu tra trong supabase/seed/foods.csv. File có lỗi thì không tạo SQL.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { kiemTraFoods } from './kiemTraFoods.ts'
import { taoSqlRecipes } from './recipesSql.ts'

const FILE = 'supabase/seed/recipes.csv'
if (!existsSync(FILE)) {
  console.log(`Chưa có ${FILE}. Tải tab Gói 7 của Sheet món về dạng CSV, lưu đúng tên này.`)
  process.exit(1)
}
const foods = readFileSync('supabase/seed/foods.csv', 'utf8')
if (kiemTraFoods(foods).loi.length) {
  console.log('foods.csv còn lỗi, chạy npm run check-foods trước. Chưa tạo SQL.')
  process.exit(1)
}
const kq = taoSqlRecipes(readFileSync(FILE, 'utf8'), foods)
for (const c of kq.canhBao) console.log(`Cảnh báo: ${c}`)
if (kq.loi.length) {
  for (const l of kq.loi) console.log(`Dòng ${l.dong}${l.ten ? ` (${l.ten})` : ''}, cột ${l.cot}: ${l.loi}`)
  console.log(`${kq.loi.length} lỗi. Sửa trên Sheet, tải lại CSV rồi chạy lại. Chưa tạo SQL.`)
  process.exit(1)
}
writeFileSync('supabase/seed/recipes.sql', kq.sql)
console.log(`Đã tạo supabase/seed/recipes.sql (${kq.soCongThuc} công thức).`)
