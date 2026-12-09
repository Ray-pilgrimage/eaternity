import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COT, docCsv, inBaoCao, kiemTraFoods } from './kiemTraFoods.ts'

const TIEU_DE = COT.join(',')
const dong = (o: Partial<Record<(typeof COT)[number], string>>) =>
  COT.map((c) => {
    const v = o[c] ?? ''
    return v.includes(',') ? `"${v}"` : v
  }).join(',')
const monNgoai = {
  ten_mon: 'Phở bò',
  dang_mon: 'nuoc',
  loai: 'mon_an',
  kcal: '410',
  protein_g: '26',
  carb_g: '56',
  fat_g: '9',
  khu_vuc: 'an_ngoai',
  nguon: 'Bảng TPTP VN',
}
const trung = {
  ten_mon: 'Trứng gà',
  loai: 'nguyen_lieu',
  kcal: '83',
  protein_g: '7.4',
  carb_g: '0.3',
  fat_g: '5.8',
  nguon: 'Bảng TPTP VN',
  so_ngay_bao_quan: '14',
}
const kiem = (...ds: Partial<Record<(typeof COT)[number], string>>[]) =>
  kiemTraFoods([TIEU_DE, ...ds.map(dong)].join('\n'))
const loiCua = (...ds: Partial<Record<(typeof COT)[number], string>>[]) =>
  kiem(...ds).loi.map((l) => `${l.dong}|${l.cot}|${l.loi}`)

describe('docCsv', () => {
  it('đọc ô có ngoặc kép, dấu phẩy, "" và CRLF; bỏ BOM', () => {
    expect(docCsv('﻿a,b\r\n"x, y","say ""hi"""\r\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
    ])
  })
})

describe('kiemTraFoods', () => {
  it('file đúng: không lỗi', () => {
    const kq = kiem(
      monNgoai,
      trung,
      { ...trung, ten_mon: 'Cơm trắng', nhom: 'co_san', so_ngay_bao_quan: '' },
      {
        ...monNgoai,
        ten_mon: 'Cơm trứng',
        dang_mon: 'com',
        kcal: '280',
        protein_g: '11',
        carb_g: '42',
        fat_g: '6',
        khu_vuc: 'tu_nau',
        nguyen_lieu: 'Trứng gà; Cơm trắng',
        nhan: 'nhieu_dam; an_sang',
      },
    )
    expect(kq.loi).toEqual([])
    expect(kq.soDongHopLe).toBe(4)
  })
  it('thiếu cột, cột thừa', () => {
    const kq = kiemTraFoods('ten_mon,loai,kcal,gia_vnd\nPhở,mon_an,400,40000')
    const loi = kq.loi.filter((l) => l.dong === 1).map((l) => `${l.cot}|${l.loi}`)
    expect(loi).toContain('nguon|Thiếu cột')
    expect(loi).toContain('gia_vnd|Cột thừa, cần bỏ')
  })
  it('ô bắt buộc trống', () => {
    expect(loiCua({ ...monNgoai, nguon: '' })).toEqual(['2|nguon|Trống'])
  })
  it('số dấu phẩy, số âm, chữ', () => {
    const l = loiCua(
      { ...monNgoai, kcal: '410,5' },
      { ...monNgoai, ten_mon: 'B', fat_g: '-2' },
      { ...monNgoai, ten_mon: 'C', carb_g: 'năm' },
    )
    expect(l).toContain('2|kcal|"410,5" dùng dấu phẩy, phải dùng dấu chấm')
    expect(l).toContain('3|fat_g|-2 âm')
    expect(l).toContain('4|carb_g|"năm" không phải số')
  })
  it('giá trị lớn bất thường', () => {
    expect(loiCua({ ...trung, so_ngay_bao_quan: '90' })).toEqual(['2|so_ngay_bao_quan|90 lớn bất thường (> 60)'])
  })
  it('số ngày ghi trong nguon phải khớp cột so_ngay_bao_quan, bỏ qua khoảng như 1-4 ngày', () => {
    expect(loiCua({ ...trung, nguon: 'Bảng TPTP VN; hạn ngăn mát 21 ngày (USDA FoodKeeper)' })).toEqual([
      '2|so_ngay_bao_quan|Cột ghi 14 ngày nhưng nguon ghi 21 ngày',
    ])
    expect(loiCua({ ...trung, nguon: 'Bảng TPTP VN; hạn ngăn mát 14 ngày (rau ăn lá 1-4 ngày)' })).toEqual([])
    expect(loiCua({ ...trung, nguon: 'Bảng TPTP VN; rau ăn lá 1-4 ngày' })).toEqual([])
  })
  it('kcal lệch macro > 15%', () => {
    const kq = kiem({ ...monNgoai, kcal: '480', protein_g: '20', carb_g: '30', fat_g: '10' }) // macro = 290
    expect(kq.soLechKcal).toBe(1)
    expect(kq.loi[0].loi).toContain('lệch 40%')
    expect(kiem({ ...monNgoai, kcal: '460' }).soLechKcal).toBe(0) // macro 409, lệch 11%
  })
  it('giá trị loai, khu_vuc, dang_mon, nhan, nhom phải đúng mã', () => {
    const l = loiCua({ ...monNgoai, khu_vuc: 'quán', dang_mon: 'bun_nuoc', nhan: 'Giàu đạm;nhieu_dam;;' })
    expect(l).toContain('2|khu_vuc|"quán" không hợp lệ (an_ngoai, tu_nau)')
    expect(l).toContain('2|dang_mon|"bun_nuoc" không hợp lệ (com, nuoc, banh, nhe, uong)')
    expect(l).toContain('2|nhan|Có ô trống giữa hai dấu ;')
    expect(l).toContain('2|nhan|Nhãn không hợp lệ: Giàu đạm')
    expect(loiCua({ ...trung, nhom: 'gia_vi' })).toContain('2|nhom|"gia_vi" không hợp lệ, chỉ co_san hoặc để trống')
  })
  it('nguyên liệu: thiếu số ngày bảo quản (trừ co_san), không có khu_vuc, dang_mon', () => {
    expect(loiCua({ ...trung, so_ngay_bao_quan: '' })).toEqual([
      '2|so_ngay_bao_quan|Dòng nguyên liệu thiếu số ngày bảo quản',
    ])
    expect(loiCua({ ...trung, so_ngay_bao_quan: '', nhom: 'co_san' })).toEqual([])
    expect(loiCua({ ...trung, khu_vuc: 'tu_nau', dang_mon: 'com' })).toEqual([
      '2|khu_vuc|Dòng nguyên liệu phải để trống',
      '2|dang_mon|Dòng nguyên liệu phải để trống',
    ])
  })
  it('món tự nấu: tên nguyên liệu phải khớp dòng nguyên liệu', () => {
    const tuNau = {
      ...monNgoai,
      ten_mon: 'Trứng chiên',
      khu_vuc: 'tu_nau',
      kcal: '90',
      protein_g: '6',
      carb_g: '1',
      fat_g: '7',
    }
    expect(loiCua(trung, { ...tuNau, nguyen_lieu: 'Trứng' })).toEqual([
      '3|nguyen_lieu|Không có dòng nguyên liệu tên: Trứng',
    ])
    expect(loiCua(trung, tuNau)).toEqual(['3|nguyen_lieu|Món tự nấu thiếu nguyên liệu'])
    expect(loiCua({ ...monNgoai, nguyen_lieu: 'Bánh phở' })).toEqual(['2|nguyen_lieu|Món ăn ngoài phải để trống'])
  })
  it('trùng tên món (không phân biệt hoa thường)', () => {
    expect(loiCua(monNgoai, { ...monNgoai, ten_mon: 'phở bò' })).toEqual(['3|ten_mon|Trùng tên với dòng 2'])
  })
  it('file mẫu cố tình sai: bắt đủ lỗi, có dòng tóm tắt', () => {
    const kq = kiemTraFoods(readFileSync(new URL('./mau-loi.csv', import.meta.url), 'utf8'))
    const bc = inBaoCao(kq)
    expect(kq.soDong).toBe(8)
    expect(bc).toContain('Dòng 3 (Trứng chiên cà chua) – kcal – "480,5" dùng dấu phẩy')
    expect(bc).toContain('Dòng 4 (Phở gà) – khu_vuc – "quán" không hợp lệ')
    expect(bc).toContain('Dòng 4 (Phở gà) – nguon – Trống')
    expect(bc).toContain('Dòng 6 (Cà chua) – so_ngay_bao_quan')
    expect(bc).toContain('Dòng 8 (Cơm tấm sườn) – ten_mon – Trùng tên với dòng 2')
    expect(bc).toContain('Dòng 9 (Mì trứng) – kcal – -20 âm')
    expect(bc).toContain('Dòng 9 (Mì trứng) – nguyen_lieu – Không có dòng nguyên liệu tên: Mì gói; Trứng')
    expect(bc.split('\n').at(-1)).toMatch(/^3\/8 dòng hợp lệ, 1 dòng lệch kcal > 15%/)
  })
})
