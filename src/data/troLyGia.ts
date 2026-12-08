// AI GIẢ cho ✦ Trợ lý: bộ luật từ khóa đóng vai Gemini, chỉ để dựng giao diện.
// Trả đúng dạng JSON prompt yêu cầu (supabase/functions/ai/chat/prompt.md), chỉ chọn món trong ung_vien.

import type { BoLocTroLy, TraLoiTroLy, UngVien, YeuCauTroLy } from '../lib/troLy'
import type { CachAn } from '../lib/goiYMon'
import type { Bua } from '../types'
import { boDau } from './ngay'

const TEN_BUA: Record<Bua, string> = { sang: 'Bữa sáng', trua: 'Bữa trưa', toi: 'Bữa tối', phu: 'Bữa phụ' }

/** Từ khóa món người dùng thèm: đọc trên chữ đã bỏ dấu. */
const THEM: [RegExp, string][] = [
  [/\bga\b/, 'ga'],
  [/\bbo\b/, 'bo'],
  [/\bca\b/, 'ca'],
  [/\btrung\b/, 'trung'],
  [/\b(heo|suon|thit)\b/, 'heo'],
  [/\b(chay|dau hu)\b/, 'chay'],
  [/\b(pho|bun|mi|hu tieu)\b/, 'nuoc'],
]

function cachAnTrong(t: string): CachAn | null {
  if (/an ngoai|ra quan|mua ngoai|dat do|order/.test(t)) return 'an_ngoai'
  if (/tu nau|nau|o nha|tu lanh|trong kho/.test(t)) return 'tu_nau'
  if (/gi cung duoc|sao cung duoc|tuy|ca hai/.test(t)) return 'tat_ca'
  return null
}

function chon(ds: UngVien[], cachAn: CachAn, them: string[], daChon: Set<string>, bua: Bua): UngVien | null {
  // Bữa phụ: món nhẹ, không theo cách ăn của bữa chính. Không lặp món giữa các bữa.
  const hop = ds.filter((u) =>
    bua === 'phu' ? u.kcal <= 250 : (cachAn === 'tat_ca' || u.kieu === cachAn) && !daChon.has(u.id),
  )
  const ten = (u: UngVien) => ' ' + boDau(u.ten) + ' '
  return hop.find((u) => them.some((k) => ten(u).includes(' ' + k + ' '))) ?? hop[0] ?? null
}

function lyDo(u: UngVien, them: string[]): string {
  const dung = them.some((k) => (' ' + boDau(u.ten) + ' ').includes(' ' + k + ' ')) ? 'đúng món bạn muốn' : ''
  if (u.kieu === 'tu_nau') {
    return [
      u.dung_do_sap_het.length ? `dùng ${u.dung_do_sap_het.join(', ').toLowerCase()} sắp hết hạn` : '',
      u.thieu.length ? `thiếu ${u.thieu.join(', ').toLowerCase()}` : 'nhà đủ đồ',
      dung,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  return ['ăn ngoài', u.protein_g >= 25 ? 'nhiều đạm' : '', dung].filter(Boolean).join(' · ')
}

export function troLyGia(y: YeuCauTroLy): TraLoiTroLy {
  const { boi_canh: bc } = y
  const cuaNguoiDung = y.lich_su.filter((m) => m.vai === 'nguoi_dung').map((m) => m.noi_dung)
  const tatCa = boDau([...cuaNguoiDung, y.cau].join(' . '))
  const cau = boDau(y.cau)
  const daHoi = y.lich_su.some((m) => m.vai === 'tro_ly' && m.noi_dung.includes('?'))
  const rong: TraLoiTroLy = { loi_nhan: '', hoi_lai: null, goi_y_tra_loi: [], thuc_don: [], loi_khuyen: [], bo_loc: null }

  const conKcal = bc.muc_tieu.kcal - bc.da_an.kcal
  const conP = bc.muc_tieu.protein_g - bc.da_an.protein_g
  if (/con bao nhieu|bao nhieu kcal|da an bao nhieu|du chua/.test(cau)) {
    return {
      ...rong,
      loi_nhan:
        `Hôm nay bạn đã ăn khoảng ${bc.da_an.kcal} / ${bc.muc_tieu.kcal} kcal. ` +
        (conKcal >= 0 ? `Còn khoảng ${conKcal} kcal` : `Đã dư khoảng ${-conKcal} kcal`) +
        (conP > 0 ? `, protein thiếu khoảng ${conP} g.` : ', protein đã đủ.'),
      goi_y_tra_loi: ['Lên thực đơn hôm nay'],
    }
  }

  const buaCon = Object.keys(bc.ung_vien) as Bua[]
  if (!buaCon.length) {
    return { ...rong, loi_nhan: 'Hôm nay bạn đã ghi đủ các bữa rồi. Mai mình lên thực đơn tiếp nhé.' }
  }

  const cachAn = cachAnTrong(tatCa)
  if (!cachAn && !daHoi) {
    return {
      ...rong,
      loi_nhan: `Mình lên thực đơn cho ${buaCon.map((b) => TEN_BUA[b].toLowerCase()).join(', ')}.`,
      hoi_lai: 'Hôm nay bạn muốn ăn ngoài hay tự nấu? Có thèm hoặc muốn tránh món gì không?',
      goi_y_tra_loi: ['Ăn ngoài', 'Tự nấu', 'Gì cũng được'],
    }
  }

  const them = THEM.filter(([rx]) => rx.test(tatCa)).map(([, k]) => k)
  const ca = cachAn ?? 'tat_ca'
  const daChon = new Set<string>()
  const thuc_don = buaCon
    .map((b) => {
      const u = chon(bc.ung_vien[b] ?? [], ca, them, daChon, b)
      if (u) daChon.add(u.id)
      return u && { bua: b, mon_id: u.id, ly_do: lyDo(u, them) }
    })
    .filter((x) => x !== null)

  const loi_khuyen: string[] = []
  if (bc.kho_sap_het.length) {
    const l = bc.kho_sap_het[0]
    loi_khuyen.push(`${l.ten} trong tủ ${l.con_ngay ? `còn ${l.con_ngay} ngày` : "hết hạn hôm nay"}, nên dùng trước.`)
  }
  if (conP > 20) loi_khuyen.push(`Protein còn thiếu khoảng ${conP} g: thêm 1 quả trứng hoặc 1 ly sữa đậu nành.`)
  loi_khuyen.push('Bữa tối nên có thêm rau xanh, ví dụ một đĩa rau luộc hoặc chén canh.')

  const muonLoc = /bo loc|tu chon|tu loc|khong ung|doi mon/.test(cau)
  const bo_loc: BoLocTroLy | null = muonLoc
    ? {
        bua: buaCon[0],
        cach_an: ca,
        dang_mon: them.includes('nuoc') ? ['nuoc'] : [],
        dinh_duong: /it beo/.test(cau) ? ['itbeo'] : /nhieu dam/.test(cau) ? ['dam'] : [],
        sap_xep: [],
        nau_tu_kho: ca === 'tu_nau',
      }
    : null

  return {
    ...rong,
    loi_nhan: thuc_don.length ? 'Thực đơn gợi ý cho các bữa còn lại hôm nay:' : 'Mình chưa tìm được món hợp, bạn thử đổi cách ăn nhé.',
    thuc_don,
    loi_khuyen: loi_khuyen.slice(0, 4),
    bo_loc,
    goi_y_tra_loi: bo_loc ? [] : ['Đổi món, muốn tự lọc'],
  }
}
