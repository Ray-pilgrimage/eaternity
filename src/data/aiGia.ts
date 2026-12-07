// AI GIẢ: không gửi ảnh đi đâu. Chọn 2 món mẫu theo kích thước ảnh (cùng ảnh ra cùng kết quả)
// và thêm 1 món lạ có số ước tính, để thử đủ các trường hợp trên giao diện.

import type { MonAn } from '../types'
import type { AI } from './ai'
import { monMau } from './monMau'

type Tuy = { mon?: MonAn[]; choMs?: number }

export function taoAIGia({ mon = monMau, choMs = 1200 }: Tuy = {}): AI {
  const cho = () => new Promise((r) => setTimeout(r, choMs))
  return {
    laGia: true,
    async nhanDienMon(anh) {
      await cho()
      const monAn = mon.filter((m) => m.loai === 'mon_an')
      if (monAn.length < 2) return { ok: false, thongBao: 'AI chưa có danh sách món để so.' }
      const i = anh.size % monAn.length
      const a = monAn[i]
      const b = monAn[(i + 1) % monAn.length]
      return {
        ok: true,
        duLieu: [
          { ten: a.ten, monId: a.id, doTuTin: 0.82, uocTinh: null },
          { ten: b.ten, monId: b.id, doTuTin: 0.41, uocTinh: null },
          { ten: 'Bánh xèo', monId: null, doTuTin: 0.23, uocTinh: { kcal: 400, proteinG: 12, carbG: 40, fatG: 22 } },
        ],
      }
    },
  }
}
