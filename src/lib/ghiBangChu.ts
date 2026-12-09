// Ô "Mình đã ăn gì?": tách câu gõ tự do thành từng phần, tìm phần nào có sẵn trong danh sách món.
// Chỉ phần không tìm thấy mới gửi AI ước tính (đỡ tốn lượt AI, số trong bảng đáng tin hơn).
// Tách khỏi giao diện để test được.

import { boDau } from '../data/ngay'
import type { MonAn } from '../types'

/** Một phần trong câu, ví dụ "2 trứng chiên" → { soLuong: 2, donVi: null, ten: 'trứng chiên' }. */
export type PhanCau = {
  /** Chữ người dùng gõ cho phần này, để hiện lại. */
  goc: string
  soLuong: number
  /** Đơn vị nếu có gõ: chén, tô, ly, quả… */
  donVi: string | null
  ten: string
}

/** Số khẩu phần cho phép khi sửa: giống ô "Số khác" ở màn khác. */
export const gioiHanSoLuong = { min: 0.25, max: 20 } as const

// Số viết bằng chữ, so nguyên dấu: bỏ dấu thì "nấm" thành "nam" (5), "hải sản" thành "hai" (2).
const SO_CHU: Record<string, number> = {
  nửa: 0.5,
  một: 1,
  hai: 2,
  ba: 3,
  bốn: 4,
  năm: 5,
  sáu: 6,
  bảy: 7,
  bẩy: 7,
  tám: 8,
  chín: 9,
  mười: 10,
}

// Người gõ không dấu: chỉ dùng khi cả câu không có dấu.
const SO_KHONG_DAU: Record<string, number> = {
  nua: 0.5, mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10,
}

// Tên món bắt đầu bằng chữ trùng số: "ba rọi nướng" không phải 3 × "rọi nướng".
const TEN_BAT_DAU_BANG_SO = new Set([
  'ba roi', 'ba chi', 'ba khia', 'ba sa', 'ba ba', 'ba te', 'bay mon', 'mot nang', 'nam rom', 'muoi ot', 'muoi tieu',
])

// So sau khi bỏ dấu. "o" là ổ (bánh mì).
const DON_VI = new Set([
  'chen', 'bat', 'to', 'dia', 'ly', 'coc', 'qua', 'trai', 'cai', 'chiec', 'mieng', 'o', 'goi',
  'hop', 'phan', 'lon', 'chai', 'cuon', 'xien', 'tui', 'con', 'lat', 'thanh',
])

/** Đọc một chữ thành số: "2", "1,5", "0.5", "1/2", "nửa", "hai". Không phải số thì trả null. */
export function docSo(chu: string, khongDau = false): number | null {
  const s = boDau(chu)
  if (/^\d+([.,]\d+)?$/.test(s)) return Number(s.replace(',', '.'))
  const ps = s.match(/^(\d+)\/(\d+)$/)
  if (ps && Number(ps[2]) > 0) return Number(ps[1]) / Number(ps[2])
  return SO_CHU[chu.normalize('NFC').toLocaleLowerCase('vi')] ?? (khongDau ? (SO_KHONG_DAU[s] ?? null) : null)
}

const laSoChuSo = (chu: string) => /^\d+([.,]\d+)?$|^\d+\/\d+$/.test(chu)

/** Tách câu thành các phần. Ngăn bằng + , ; xuống dòng, "và", "với", hoặc một con số mới. */
export function tachCau(cau: string): PhanCau[] {
  const khuc = cau
    .split(/[+;\n]|(?<!\d),|,(?!\d)|\s(?:và|với|va|voi)\s/i) // "1,5" là số, không phải dấu ngăn
    .map((s) => s.trim())
    .filter(Boolean)

  const khongDau = boDau(cau) === cau.trim().toLowerCase() // boDau có trim; bàn phím điện thoại hay thêm dấu cách cuối
  const kq: PhanCau[] = []
  for (const k of khuc) {
    // "2 trứng 1 chén cơm": cắt trước mỗi số viết bằng chữ số đứng sau chữ.
    const tu = k.split(/\s+/)
    let hienTai: string[] = []
    const nhom: string[][] = []
    for (const w of tu) {
      if (laSoChuSo(w) && hienTai.length > 0) {
        nhom.push(hienTai)
        hienTai = []
      }
      hienTai.push(w)
    }
    if (hienTai.length) nhom.push(hienTai)
    for (const n of nhom) {
      const p = docPhan(n, khongDau)
      if (p) kq.push(p)
    }
  }
  return kq
}

function docPhan(tu: string[], khongDau: boolean): PhanCau | null {
  let i = 0
  let soLuong = 1
  const so = docSo(tu[0], khongDau)
  // Số viết bằng chữ ("ba", "năm") chỉ tính là số khi đứng đầu và còn chữ phía sau, để "thịt ba rọi" không bị tách.
  // Riêng tên món bắt đầu bằng chữ trùng số ("ba rọi nướng") thì giữ nguyên là tên.
  const laTen = !laSoChuSo(tu[0]) && TEN_BAT_DAU_BANG_SO.has(boDau(tu.slice(0, 2).join(' ')))
  if (so !== null && so > 0 && tu.length > 1 && !laTen) {
    soLuong = so
    i = 1
  }
  let donVi: string | null = null
  // Đơn vị chỉ tính khi còn tên phía sau: "1 tô phở" có đơn vị, "1 tô" thì "tô" là tên.
  if (i < tu.length - 1 && DON_VI.has(boDau(tu[i]))) {
    donVi = tu[i]
    i++
  }
  const ten = tu.slice(i).join(' ').trim()
  if (!ten) return null
  return { goc: tu.join(' '), soLuong, donVi, ten }
}

/**
 * Tìm món trong danh sách cho một phần. Chỉ nhận khi chắc: tên gõ trùng tên món,
 * hoặc tên gõ chứa trọn tên món ("phở bò tái" chứa "Phở bò"). "cơm" không khớp "Cơm tấm sườn".
 * Nhiều món khớp thì lấy tên dài nhất (cụ thể nhất).
 */
export function khopMon(ten: string, ds: readonly MonAn[]): MonAn | null {
  const k = ` ${boDau(ten)} `
  let tot: MonAn | null = null
  for (const m of ds) {
    const tm = boDau(m.ten)
    if (!tm) continue
    if (k.includes(` ${tm} `) && (!tot || tm.length > boDau(tot.ten).length)) tot = m
  }
  return tot
}

/** Đọc ô số lượng người dùng sửa ("1,5"). Ngoài 0,25–20 thì trả null. */
export function docSoLuong(chu: string): number | null {
  const n = Number(chu.trim().replace(',', '.'))
  return chu.trim() && n >= gioiHanSoLuong.min && n <= gioiHanSoLuong.max ? n : null
}

/** Viết hoa chữ đầu để làm tên món: "trứng chiên" → "Trứng chiên". */
export const vietHoaDau = (s: string) => s.charAt(0).toLocaleUpperCase('vi') + s.slice(1)
