// Chạy: npm run foods-sql → tạo supabase/seed/foods.sql từ supabase/seed/foods.csv.
// Chạy npm run check-foods trước; file có lỗi thì không tạo SQL.
import { readFileSync, writeFileSync } from 'node:fs'
import { taoSqlFoods } from './foodsSql.ts'
import { kiemTraFoods } from './kiemTraFoods.ts'

const csv = readFileSync('supabase/seed/foods.csv', 'utf8')
const kq = kiemTraFoods(csv)
if (kq.loi.length) {
  console.log(`foods.csv còn ${kq.loi.length} lỗi, chạy npm run check-foods để xem. Chưa tạo SQL.`)
  process.exit(1)
}
writeFileSync('supabase/seed/foods.sql', taoSqlFoods(csv))
console.log(`Đã tạo supabase/seed/foods.sql (${kq.soDong} dòng).`)
