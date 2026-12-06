import type { Ngay } from '../types'

/** Ngày theo giờ máy người dùng (không theo UTC), dạng 'YYYY-MM-DD'. */
export function ngayCua(d: Date): Ngay {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const homNay = (): Ngay => ngayCua(new Date())

/** Bỏ dấu và chữ hoa để tìm kiếm: "Cơm Gà" → "com ga". */
export function boDau(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}
