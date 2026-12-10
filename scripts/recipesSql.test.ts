import { describe, expect, it } from 'vitest'
import { taoSqlRecipes } from './recipesSql.ts'

const FOODS =
  'ten_mon,loai,khu_vuc,kcal\n' +
  'Trứng chiên cà chua,mon_an,tu_nau,370\n' +
  'Gà kho gừng,mon_an,tu_nau,420\n' +
  'Phở bò,mon_an,an_ngoai,450\n' +
  'Trứng gà,nguyen_lieu,tu_nau,80\n' +
  'Cà chua,nguyen_lieu,tu_nau,20\n' +
  'Cơm trắng,nguyen_lieu,tu_nau,200\n' +
  'Thịt gà,nguyen_lieu,tu_nau,165\n' +
  "Nước mắm O'Ba,nguyen_lieu,tu_nau,5\n"
const TIEU_DE = 'ten_mon,nguyen_lieu,loai_dam,so_phut,cac_buoc\n'

describe('taoSqlRecipes', () => {
  it('tạo SQL theo tên đúng trong bảng món, cập nhật được khi chạy lại', () => {
    const kq = taoSqlRecipes(
      // Ô có dấu phẩy (0,5) được Sheet bọc ngoặc kép khi tải CSV.
      TIEU_DE + ` trứng chiên CÀ CHUA ,"Trứng gà:2; cà chua:1;Cơm trắng:0,5;Nước mắm O'Ba:0",trung,15,Đánh trứng | Chiên chín\n`,
      FOODS,
    )
    expect(kq.loi).toEqual([])
    expect(kq.canhBao).toEqual([])
    expect(kq.soCongThuc).toBe(1)
    expect(kq.sql).toMatch(/^-- Tạo bằng[\s\S]*\nbegin;\n[\s\S]*\ncommit;\n$/)
    expect(kq.sql).toContain("where f.ten_mon = 'Trứng chiên cà chua' and not exists")
    expect(kq.sql).toContain("(values ('Trứng gà', 2), ('Cà chua', 1), ('Cơm trắng', 0.5), ('Nước mắm O''Ba', 0)) as v(ten, luong)")
    expect(kq.sql).toContain("'trung', 15, array['Đánh trứng', 'Chiên chín']::text[]")
    expect(kq.sql).not.toContain('delete from public.recipes')
  })

  it('báo lỗi từng ô và không tạo SQL', () => {
    const kq = taoSqlRecipes(
      TIEU_DE +
        'Bún riêu,Trứng gà:1,trung,10,Nấu\n' +
        'Phở bò,Thịt gà:1,bo,10,Nấu chín hẳn\n' +
        'Gà kho gừng,Thịt gà:2;Gừng:1;Cơm trắng:một,ga,0,Kho cho thấm\n' +
        'Trứng chiên cà chua,Trứng gà:2;Trứng gà:1,vit,15,\n' +
        'Trứng chiên cà chua,,trung,15,Chiên\n',
      FOODS,
    )
    expect(kq.sql).toBe('')
    expect(kq.loi.map((l) => `${l.dong} ${l.cot}: ${l.loi}`)).toEqual([
      '2 ten_mon: Không có trong bảng món (copy đúng tên ở tab Mẫu)',
      '3 ten_mon: Món ăn ngoài, không cần công thức',
      '4 nguyen_lieu: "Gừng" không có trong bảng món (dòng loai = nguyen_lieu)',
      '4 nguyen_lieu: "Cơm trắng:một" cần dạng Tên:lượng, lượng là số (đồ luôn có ghi 0)',
      '4 so_phut: Số phút là số nguyên lớn hơn 0',
      '4 cac_buoc: Món có thịt, cá phải có câu "nấu chín hẳn"',
      '5 nguyen_lieu: "Trứng gà" ghi hai lần',
      '5 loai_dam: Chỉ dùng: trung, ga, heo, bo, ca, tom, chay',
      '5 cac_buoc: Chưa có bước nấu (cách nhau bằng " | ")',
      '6 ten_mon: Trùng món với một dòng phía trên',
      '6 nguyen_lieu: Chưa có nguyên liệu',
    ])
  })

  it('nhắc khi kcal cộng từ nguyên liệu lệch xa dòng món (thường do sai đơn vị)', () => {
    const kq = taoSqlRecipes(TIEU_DE + 'Gà kho gừng,Thịt gà:20;Cơm trắng:1,ga,30,Kho đến khi nấu chín hẳn\n', FOODS)
    expect(kq.loi).toEqual([])
    expect(kq.canhBao).toEqual([
      'Dòng 2 (Gà kho gừng): nguyên liệu cộng lại 3500 kcal, bảng món ghi 420 kcal. Kiểm lượng và đơn vị (cột khau_phan của nguyên liệu).',
    ])
    expect(kq.sql).toContain('-- Gà kho gừng')
  })

  it('thiếu cột thì báo ngay', () => {
    expect(taoSqlRecipes('ten_mon,nguyen_lieu\n', FOODS).loi.map((l) => l.cot)).toEqual(['loai_dam', 'so_phut', 'cac_buoc'])
  })
})
