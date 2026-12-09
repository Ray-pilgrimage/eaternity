// Bộ câu thử của hàm uoc-tinh (supabase/functions/uoc-tinh/bo-thu.json), phần app tự làm: tách câu nhiều phần.
// Phần AI (món lạ, What-if) đo bằng AI thật trên link web, không chạy ở đây.
import { describe, expect, it } from 'vitest'
import boThu from '../../supabase/functions/uoc-tinh/bo-thu.json'
import { tachCau } from './ghiBangChu'

describe('bộ thử uoc-tinh: tách câu nhiều phần', () => {
  it.each(boThu.nhieu_phan)('$cau', ({ cau, mong_doi }) => {
    expect(tachCau(cau).map(({ soLuong, donVi, ten }) => [soLuong, donVi, ten])).toEqual(mong_doi)
  })
})
