// Tạo câu lệnh SQL nạp công thức nấu (Gói 7 của người phụ giúp) vào recipes và recipe_ingredients (Việc 4 của A).
// Sheet chỉ ghi tên món, nguyên liệu (Tên:lượng), loại đạm, số phút, các bước. food_id, mon_id tìm theo tên;
// kcal, protein, carb, fat lấy từ dòng món trong bảng foods, để khớp số ghi vào Nhật ký khi bấm Nấu.
// Chạy lại được nhiều lần: công thức trùng tên thì cập nhật, giữ nguyên id. Không xóa rồi nạp lại vì
// plan_items.recipe_id xóa dây chuyền: xóa công thức là mất thực đơn người dùng đã lên.
import { chu } from './foodsSql.ts'
import { chuan, docCsv, type Loi } from './kiemTraFoods.ts'

export const COT_CONG_THUC = ['ten_mon', 'nguyen_lieu', 'loai_dam', 'so_phut', 'cac_buoc'] as const
const LOAI_DAM = ['trung', 'ga', 'heo', 'bo', 'ca', 'tom', 'chay']
const CAN_NAU_CHIN = ['ga', 'heo', 'bo', 'ca', 'tom']
/**
 * kcal cộng từ nguyên liệu ngoài khoảng này (so với dòng món) thì nhắc kiểm lượng, đơn vị. Thiếu được nới nhiều
 * vì dầu, gia vị ghi lượng 0; vượt xa thường là ghi gram cho nguyên liệu tính theo quả, theo 100 g.
 */
export const KHOANG_KCAL_CONG_THUC = { duoi: 0.5, tren: 1.3 } as const

type Mon = { ten: string; loai: string; khuVuc: string; kcal: number }
export type KetQuaCongThuc = { soCongThuc: number; loi: Loi[]; canhBao: string[]; sql: string }

function docBangMon(csvFoods: string): Map<string, Mon> {
  const [tieuDe = [], ...hang] = docCsv(csvFoods)
  const [iTen, iLoai, iKhuVuc, iKcal] = ['ten_mon', 'loai', 'khu_vuc', 'kcal'].map((c) => tieuDe.findIndex((x) => x.trim() === c))
  const o = (h: string[], i: number) => (h[i] ?? '').trim()
  return new Map(
    hang.map((h) => [chuan(o(h, iTen)), { ten: o(h, iTen), loai: o(h, iLoai), khuVuc: o(h, iKhuVuc), kcal: Number(o(h, iKcal)) }]),
  )
}

/** Kiểm từng dòng của tab Gói 7 (dòng tiêu đề là dòng 1) và tạo SQL. Còn lỗi thì sql rỗng. */
export function taoSqlRecipes(csvCongThuc: string, csvFoods: string): KetQuaCongThuc {
  const mon = docBangMon(csvFoods)
  const [tieuDe = [], ...hang] = docCsv(csvCongThuc)
  const cot = tieuDe.map((x) => x.trim())
  const loi: Loi[] = []
  const canhBao: string[] = []
  for (const c of COT_CONG_THUC) if (!cot.includes(c)) loi.push({ dong: 1, ten: '', cot: c, loi: 'Thiếu cột' })
  if (loi.length) return { soCongThuc: 0, loi, canhBao, sql: '' }

  const lenh: string[] = []
  const daCo = new Set<string>()
  let soCongThuc = 0
  hang.forEach((h, k) => {
    if (h.every((x) => !x.trim())) return
    const dong = k + 2
    const lay = (c: string) => (h[cot.indexOf(c)] ?? '').trim()
    const tenGo = lay('ten_mon')
    const loiTruoc = loi.length
    const bao = (c: string, l: string) => loi.push({ dong, ten: tenGo, cot: c, loi: l })

    const m = mon.get(chuan(tenGo))
    if (!m) bao('ten_mon', 'Không có trong bảng món (copy đúng tên ở tab Mẫu)')
    else if (m.loai !== 'mon_an') bao('ten_mon', 'Đây là nguyên liệu, không phải món ăn')
    else if (m.khuVuc !== 'tu_nau') bao('ten_mon', 'Món ăn ngoài, không cần công thức')
    if (daCo.has(chuan(tenGo))) bao('ten_mon', 'Trùng món với một dòng phía trên')
    daCo.add(chuan(tenGo))

    const nl: { ten: string; luong: number; kcal: number }[] = []
    const cacO = lay('nguyen_lieu').split(';').map((x) => x.trim()).filter(Boolean)
    if (!cacO.length) bao('nguyen_lieu', 'Chưa có nguyên liệu')
    for (const o of cacO) {
      const j = o.lastIndexOf(':')
      const ten = j < 0 ? o : o.slice(0, j).trim()
      const chuSo = j < 0 ? '' : o.slice(j + 1).trim().replace(',', '.')
      const luong = chuSo === '' ? NaN : Number(chuSo)
      const x = mon.get(chuan(ten))
      if (!x || x.loai !== 'nguyen_lieu') bao('nguyen_lieu', `"${ten}" không có trong bảng món (dòng loai = nguyen_lieu)`)
      else if (!(luong >= 0)) bao('nguyen_lieu', `"${o}" cần dạng Tên:lượng, lượng là số (đồ luôn có ghi 0)`)
      else if (nl.some((y) => y.ten === x.ten)) bao('nguyen_lieu', `"${x.ten}" ghi hai lần`)
      else nl.push({ ten: x.ten, luong, kcal: x.kcal })
    }

    const loaiDam = lay('loai_dam')
    if (!LOAI_DAM.includes(loaiDam)) bao('loai_dam', `Chỉ dùng: ${LOAI_DAM.join(', ')}`)
    const phut = Number(lay('so_phut'))
    if (!Number.isInteger(phut) || phut <= 0) bao('so_phut', 'Số phút là số nguyên lớn hơn 0')
    const buoc = lay('cac_buoc').split('|').map((x) => x.trim()).filter(Boolean)
    if (!buoc.length) bao('cac_buoc', 'Chưa có bước nấu (cách nhau bằng " | ")')
    else if (CAN_NAU_CHIN.includes(loaiDam) && !buoc.some((b) => chuan(b).includes('chín hẳn')))
      bao('cac_buoc', 'Món có thịt, cá phải có câu "nấu chín hẳn"')

    if (!m || loi.length > loiTruoc) return
    const kcalNl = nl.reduce((a, x) => a + x.luong * x.kcal, 0)
    const tiLe = kcalNl / m.kcal
    if (m.kcal > 0 && (tiLe < KHOANG_KCAL_CONG_THUC.duoi || tiLe > KHOANG_KCAL_CONG_THUC.tren))
      canhBao.push(
        `Dòng ${dong} (${m.ten}): nguyên liệu cộng lại ${Math.round(kcalNl)} kcal, bảng món ghi ${m.kcal} kcal. Kiểm lượng và đơn vị (cột khau_phan của nguyên liệu).`,
      )

    soCongThuc++
    const t = chu(m.ten)
    const cuaNhom = `public.recipes where ten = ${t} and nguon = 'nhom'`
    const giaTri = `${chu(loaiDam)}, ${phut}, array[${buoc.map(chu).join(', ')}]::text[]`
    lenh.push(
      `-- ${m.ten}`,
      `update public.recipes r set (food_id, kcal, protein_g, carb_g, fat_g, loai_dam, so_phut, cac_buoc) =`,
      `  (f.id, f.kcal, f.protein_g, f.carb_g, f.fat_g, ${giaTri})`,
      `  from public.foods f where f.ten_mon = ${t} and r.ten = ${t} and r.nguon = 'nhom';`,
      `insert into public.recipes (food_id, ten, kcal, protein_g, carb_g, fat_g, loai_dam, so_phut, cac_buoc, nguon)`,
      `  select f.id, f.ten_mon, f.kcal, f.protein_g, f.carb_g, f.fat_g, ${giaTri}, 'nhom' from public.foods f`,
      `  where f.ten_mon = ${t} and not exists (select 1 from ${cuaNhom});`,
      `delete from public.recipe_ingredients where recipe_id in (select id from ${cuaNhom});`,
      `insert into public.recipe_ingredients (recipe_id, mon_id, luong)`,
      `  select r.id, f.id, v.luong from (values ${nl.map((x) => `(${chu(x.ten)}, ${x.luong})`).join(', ')}) as v(ten, luong)`,
      `  join public.foods f on f.ten_mon = v.ten cross join (select id from ${cuaNhom}) r;`,
    )
  })

  const sql = loi.length
    ? ''
    : [
        '-- Tạo bằng: npm run recipes-sql. Không sửa tay; sửa tab Gói 7 rồi chạy lại.',
        '-- Dán foods.sql trước: công thức lấy id và số dinh dưỡng từ bảng foods.',
        'begin;',
        ...lenh,
        'commit;',
        '',
      ].join('\n')
  return { soCongThuc, loi, canhBao, sql }
}
