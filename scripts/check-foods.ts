// Chạy: npm run check-foods            (kiểm supabase/seed/foods.csv)
//       npm run check-foods -- <file>  (kiểm file khác)
// Có lỗi thì thoát với mã 1.
import { readFileSync } from 'node:fs'
import { inBaoCao, kiemTraFoods } from './kiemTraFoods.ts'

const duongDan = process.argv[2] ?? 'supabase/seed/foods.csv'
const kq = kiemTraFoods(readFileSync(duongDan, 'utf8'))
console.log(`Kiểm tra ${duongDan}\n`)
console.log(inBaoCao(kq))
process.exit(kq.loi.length ? 1 : 0)
