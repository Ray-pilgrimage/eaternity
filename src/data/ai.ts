// Giao diện gọi AI: màn hình chỉ gọi qua đây, không gọi thẳng Supabase hay Gemini.
// Bản hiện tại (aiGia.ts) trả kết quả giả để dựng giao diện. Khi B xong hàm `scan-food`
// (việc 7 của B), thêm aiSupabase.ts làm đúng giao diện `AI` này rồi đổi một dòng trong index.ts.

import type { YeuCauTroLy } from '../lib/troLy'
import type { KetQuaAI, MonAIDoan, MonUocTinhAI } from '../types'

export type AI = {
  /** true khi đang dùng bản giả: màn hình hiện nhãn "AI giả lập" để không ai tưởng là thật. */
  laGia: boolean
  /** Gửi ảnh (đã thu nhỏ), nhận tối đa 3 món đoán, xếp theo độ tự tin giảm dần. */
  nhanDienMon(anh: Blob): Promise<KetQuaAI<MonAIDoan[]>>
  /**
   * Ước tính các phần gõ bằng chữ mà danh sách món không có (ô "Mình đã ăn gì?").
   * Trả đúng thứ tự và số phần đã gửi; số liệu cho 1 đơn vị.
   */
  uocTinh(cacPhan: { ten: string; donVi: string | null }[]): Promise<KetQuaAI<MonUocTinhAI[]>>
  /**
   * ✦ Trợ lý (hàm ai, task chat). Trả JSON thô; màn hình kiểm bằng kiemTraTraLoi trong lib/troLy.ts
   * (bỏ món ngoài danh sách ứng viên). Câu y tế phải chặn trước khi gọi.
   */
  troLy(yeuCau: YeuCauTroLy): Promise<KetQuaAI<unknown>>
}
