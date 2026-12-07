// Bản lớp dữ liệu tạm: lưu trên trình duyệt (localStorage), món lấy từ monMau.ts.
// Dùng cho tới khi B xong Supabase. Xóa dữ liệu trình duyệt là mất, giống đăng nhập ẩn danh.

import { docHoSoTuChuoi, KHOA_HO_SO } from '../lib/hoSo'
import type { HoSo, MonAn, NhatKyCoMon, NhatKyMon, NuocUong } from '../types'
import type { Kho } from './kho'
import { monMau } from './monMau'
import { boDau, ngayCua } from './ngay'

/** Phần localStorage mà kho cần; test truyền vào bản giả trong bộ nhớ. */
export type NoiLuu = Pick<Storage, 'getItem' | 'setItem'>

const KHOA = {
  hoSo: KHOA_HO_SO, // giữ khóa cũ để hồ sơ đã lưu ở màn hình Hồ sơ không bị mất
  monUocTinh: 'eaternity.monUocTinh',
  nhatKy: 'eaternity.nhatKy',
  nuoc: 'eaternity.nuoc',
} as const

type Tuy = { noiLuu: NoiLuu; mon?: MonAn[]; taoId?: () => string; bayGio?: () => Date }

export function taoKhoTam({
  noiLuu,
  mon = monMau,
  taoId = () => crypto.randomUUID(),
  bayGio = () => new Date(),
}: Tuy): Kho {
  function doc<T>(khoa: string): T[] {
    try {
      const raw = noiLuu.getItem(khoa)
      const v: unknown = raw ? JSON.parse(raw) : []
      return Array.isArray(v) ? (v as T[]) : []
    } catch {
      return [] // dữ liệu hỏng thì bắt đầu lại, không làm sập app
    }
  }
  const ghi = (khoa: string, v: unknown) => noiLuu.setItem(khoa, JSON.stringify(v))
  const tatCaMon = () => [...mon, ...doc<MonAn>(KHOA.monUocTinh)]

  return {
    async docHoSo() {
      return docHoSoTuChuoi(noiLuu.getItem(KHOA.hoSo))
    },
    async luuHoSo(hoSo: HoSo) {
      ghi(KHOA.hoSo, hoSo)
    },

    async danhSachMon() {
      return tatCaMon()
    },
    async timMon(tuKhoa) {
      const k = boDau(tuKhoa)
      if (!k) return tatCaMon()
      return tatCaMon().filter((m) => boDau(m.ten).includes(k))
    },
    async luuMonUocTinh(m) {
      const moi: MonAn = { ...m, id: taoId(), laUocTinh: true }
      ghi(KHOA.monUocTinh, [...doc<MonAn>(KHOA.monUocTinh), moi])
      return moi
    },

    async nhatKyTheoNgay(ngay) {
      const theoId = new Map(tatCaMon().map((m) => [m.id, m]))
      return doc<NhatKyMon>(KHOA.nhatKy)
        .filter((d) => d.ngay === ngay)
        .flatMap((d): NhatKyCoMon[] => {
          const m = theoId.get(d.monId)
          return m ? [{ ...d, mon: m }] : [] // món đã bị xóa khỏi bảng thì bỏ qua dòng đó
        })
    },
    async themNhatKy(dong) {
      if (!(dong.soKhauPhan > 0)) throw new Error('Số khẩu phần phải lớn hơn 0')
      if (!tatCaMon().some((m) => m.id === dong.monId)) throw new Error('Không tìm thấy món')
      const moi: NhatKyMon = { ...dong, id: taoId(), taoLuc: bayGio().toISOString() }
      ghi(KHOA.nhatKy, [...doc<NhatKyMon>(KHOA.nhatKy), moi])
      return moi
    },
    async xoaNhatKy(id) {
      ghi(KHOA.nhatKy, doc<NhatKyMon>(KHOA.nhatKy).filter((d) => d.id !== id))
    },

    async nuocTheoNgay(ngay) {
      return doc<NuocUong>(KHOA.nuoc).filter((n) => ngayCua(new Date(n.thoiDiem)) === ngay)
    },
    async themNuoc(ml) {
      if (!(ml > 0 && ml <= 2000)) throw new Error('Lượng nước từ 1 đến 2.000 ml mỗi lần')
      const moi: NuocUong = { id: taoId(), thoiDiem: bayGio().toISOString(), ml }
      ghi(KHOA.nuoc, [...doc<NuocUong>(KHOA.nuoc), moi])
      return moi
    },
    async xoaNuoc(id) {
      ghi(KHOA.nuoc, doc<NuocUong>(KHOA.nuoc).filter((n) => n.id !== id))
    },
  }
}
