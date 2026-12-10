// Tạo câu lệnh SQL nạp foods.csv vào bảng foods (Việc 5 của B).
// Cột nguyen_lieu và nhan trong CSV ngăn bằng ';', trong bảng là mảng text[], nên không nạp thẳng CSV bằng Table Editor được.
// Chạy lại được nhiều lần: món trùng ten_mon thì cập nhật số, không tạo dòng mới (giữ nguyên id).
import { COT, docCsv } from './kiemTraFoods.ts'

export const chu = (s: string) => (s === '' ? 'null' : `'${s.replaceAll("'", "''")}'`)
const so = (s: string) => (s === '' ? 'null' : String(Number(s)))
const mang = (s: string) => {
  const ds = s
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)
  return ds.length ? `array[${ds.map(chu).join(', ')}]::text[]` : `'{}'::text[]`
}

const KIEU: Record<(typeof COT)[number], (s: string) => string> = {
  ten_mon: chu,
  dang_mon: chu,
  loai: chu,
  khau_phan: chu,
  khau_phan_g: so,
  kcal: so,
  protein_g: so,
  carb_g: so,
  fat_g: so,
  khu_vuc: chu,
  nguyen_lieu: mang,
  nhan: mang,
  nguon: (s) => (chu(s) === 'null' ? "''" : chu(s)),
  nhom: chu,
  so_ngay_bao_quan: so,
}

export function taoSqlFoods(csv: string): string {
  const [tieuDe, ...hang] = docCsv(csv)
  const cot = tieuDe.map((x) => x.trim()) as (typeof COT)[number][]
  const giaTri = hang.map((h) => `  (${cot.map((c, i) => KIEU[c]((h[i] ?? '').trim())).join(', ')})`)
  const capNhat = cot.filter((c) => c !== 'ten_mon').map((c) => `${c} = excluded.${c}`)
  return [
    '-- Tạo bằng: npm run foods-sql. Không sửa tay; sửa bảng món rồi chạy lại.',
    `insert into public.foods (${cot.join(', ')}) values`,
    giaTri.join(',\n'),
    `on conflict (ten_mon) do update set ${capNhat.join(', ')};`,
    '',
  ].join('\n')
}
