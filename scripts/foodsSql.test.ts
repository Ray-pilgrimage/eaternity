import { describe, expect, it } from 'vitest'
import { taoSqlFoods } from './foodsSql.ts'

describe('taoSqlFoods', () => {
  it('chuỗi có nháy đơn, mảng từ ";", ô trống thành null', () => {
    const sql = taoSqlFoods(
      'ten_mon,loai,kcal,nguyen_lieu,nhan,nhom,nguon\n' +
        "Bánh mì O'Neil,mon_an,300,Trứng gà; Cà chua,nhieu_dam,,Bảng TPTP\n" +
        'Trứng gà,nguyen_lieu,83,,,co_san,\n',
    )
    expect(sql).toContain(
      "('Bánh mì O''Neil', 'mon_an', 300, array['Trứng gà', 'Cà chua']::text[], array['nhieu_dam']::text[], null, 'Bảng TPTP')",
    )
    expect(sql).toContain("('Trứng gà', 'nguyen_lieu', 83, '{}'::text[], '{}'::text[], 'co_san', '')")
    expect(sql).toContain('on conflict (ten_mon) do update set loai = excluded.loai')
  })
})
