import { describe, expect, it } from 'vitest'
import { monMau } from '../data/monMau'
import { docSo, docSoLuong, khopMon, tachCau } from './ghiBangChu'

const gon = (cau: string) => tachCau(cau).map(({ soLuong, donVi, ten }) => [soLuong, donVi, ten])

describe('tachCau', () => {
  it('tách theo số khi không có dấu ngăn', () => {
    expect(gon('2 trứng 1 chén cơm')).toEqual([
      [2, null, 'trứng'],
      [1, 'chén', 'cơm'],
    ])
  })
  it('tách theo + , và "và"', () => {
    expect(gon('2 trứng chiên + 1 chén cơm, 1 ly trà sữa và chuối')).toEqual([
      [2, null, 'trứng chiên'],
      [1, 'chén', 'cơm'],
      [1, 'ly', 'trà sữa'],
      [1, null, 'chuối'],
    ])
  })
  it('đọc số viết bằng chữ và số lẻ', () => {
    expect(gon('nửa tô bún bò')).toEqual([[0.5, 'tô', 'bún bò']])
    expect(gon('hai quả trứng')).toEqual([[2, 'quả', 'trứng']])
    expect(gon('1,5 chén cơm')).toEqual([[1.5, 'chén', 'cơm']])
    expect(gon('1/2 ổ bánh mì')).toEqual([[0.5, 'ổ', 'bánh mì']])
  })
  it('không coi "ba" trong tên món là số', () => {
    expect(gon('thịt ba rọi')).toEqual([[1, null, 'thịt ba rọi']])
    expect(gon('ba rọi nướng 1 chén cơm')).toEqual([[1, null, 'ba rọi nướng'], [1, 'chén', 'cơm']])
    expect(gon('2 ba chỉ quay')).toEqual([[2, null, 'ba chỉ quay']])
    expect(gon('ba khía trộn')).toEqual([[1, null, 'ba khía trộn']])
    expect(gon('ba sa kho, 1 chén cơm')).toEqual([[1, null, 'ba sa kho'], [1, 'chén', 'cơm']])
    expect(gon('cá ba sa chiên')).toEqual([[1, null, 'cá ba sa chiên']])
    expect(gon('thập cẩm')).toEqual([[1, null, 'thập cẩm']])
    expect(gon('1 dĩa cơm chiên thập cẩm')).toEqual([[1, 'dĩa', 'cơm chiên thập cẩm']])
    expect(gon('2 chè thập cẩm')).toEqual([[2, null, 'chè thập cẩm']])
    expect(gon('ba trứng')).toEqual([[3, null, 'trứng']])
    expect(gon('nấm xào')).toEqual([[1, null, 'nấm xào']])
    expect(gon('hải sản xào')).toEqual([[1, null, 'hải sản xào']])
    expect(gon('hai trung op la')).toEqual([[2, null, 'trung op la']])
    expect(gon('ba roi nuong')).toEqual([[1, null, 'ba roi nuong']])
  })
  it('câu không dấu có dấu cách ở đầu hoặc cuối vẫn đọc số bằng chữ', () => {
    expect(gon('nam banh bao ')).toEqual([[5, null, 'banh bao']])
  })
  it('không có số thì mặc định 1, bỏ phần rỗng', () => {
    expect(gon('phở bò +  + ')).toEqual([[1, null, 'phở bò']])
    expect(tachCau('   ')).toEqual([])
  })
})

describe('khopMon', () => {
  it('khớp khi tên gõ trùng hoặc chứa trọn tên món, không phân biệt dấu', () => {
    expect(khopMon('pho bo', monMau)?.id).toBe('mau-pho-bo')
    expect(khopMon('phở bò tái', monMau)?.id).toBe('mau-pho-bo')
  })
  it('không đoán bừa: "cơm" không khớp "Cơm tấm sườn", "trứng" không khớp món có trứng', () => {
    expect(khopMon('cơm', monMau)).toBeNull()
    expect(khopMon('trứng', monMau)).toBeNull()
  })
})

describe('docSo, docSoLuong', () => {
  it('đọc số', () => {
    expect(docSo('2')).toBe(2)
    expect(docSo('0.5')).toBe(0.5)
    expect(docSo('nửa')).toBe(0.5)
    expect(docSo('trứng')).toBeNull()
  })
  it('số lượng chỉ nhận 0,25 đến 20', () => {
    expect(docSoLuong('1,5')).toBe(1.5)
    expect(docSoLuong('0.25')).toBe(0.25)
    expect(docSoLuong('0.1')).toBeNull()
    expect(docSoLuong('21')).toBeNull()
    expect(docSoLuong('')).toBeNull()
    expect(docSoLuong('abc')).toBeNull()
  })
})
