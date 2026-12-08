import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { EstimateNote } from '../components/EstimateNote'
import { ai, homNay, kho } from '../data'
import { anMon, nauCongThuc } from '../data/hanhDong'
import { vi } from '../i18n/vi'
import { tapCoSan } from '../lib/kho'
import { chiaTheoBua, thuTuBua, tongDinhDuong } from '../lib/nhatKy'
import { tinhMucTieu } from '../lib/nutrition'
import {
  duongDanBoLoc,
  khoaGoiY,
  kiemTraTraLoi,
  laCauYTe,
  lapBoiCanh,
  tongCaNgay,
  type BoiCanhDayDu,
  type MonThucDon,
  type TinNhan,
  type TraLoiTroLy,
} from '../lib/troLy'
import type { Bua, DinhDuong } from '../types'

const t = vi.pages.troLy
const tenBua = vi.pages.goiYMon.buaLuaChon
const so = (n: number) => Math.round(n).toLocaleString('vi-VN')
const mucTieuTam: DinhDuong = { kcal: 2000, proteinG: 60, carbG: 260, fatG: 65 }

type TinCuaToi = { id: number; vai: 'nguoi_dung'; noiDung: string }
type TinTroLy = { id: number; vai: 'tro_ly'; tra: TraLoiTroLy; daLam: Partial<Record<Bua, string>> }
type Tin = TinCuaToi | TinTroLy

const traDon = (loi_nhan: string, goiY: readonly string[] = []): TraLoiTroLy => ({
  loi_nhan,
  hoi_lai: null,
  goi_y_tra_loi: [...goiY],
  thuc_don: [],
  loi_khuyen: [],
  bo_loc: null,
})

/** Lịch sử gửi AI: chữ thuần, không kèm thực đơn (bối cảnh đã có danh sách món). */
const lichSu = (ds: Tin[]): TinNhan[] =>
  ds.map((m) =>
    m.vai === 'nguoi_dung'
      ? { vai: 'nguoi_dung', noi_dung: m.noiDung }
      : { vai: 'tro_ly', noi_dung: [m.tra.loi_nhan, m.tra.hoi_lai].filter(Boolean).join(' ') },
  )

export function TroLy() {
  const ngay = homNay()
  const [bc, setBc] = useState<(BoiCanhDayDu & { daAn: DinhDuong; muc: DinhDuong; coHoSo: boolean }) | null>(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [tin, setTin] = useState<Tin[]>([])
  const [cau, setCau] = useState('')
  const [dangNghi, setDangNghi] = useState(false)
  const soId = useRef(0)

  // Đọc lại sau mỗi lần Ăn / Nấu để ứng viên và phần đã ăn luôn đúng.
  useEffect(() => {
    let huy = false
    Promise.all([kho.danhSachMon(), kho.danhSachCongThuc(), kho.danhSachLo(), kho.docHoSo(), kho.nhatKyTheoNgay(ngay)])
      .then(([mon, congThuc, lo, hoSo, nk]) => {
        if (huy) return
        const muc = hoSo ? tinhMucTieu(hoSo).mucTieu : mucTieuTam
        const daAn = tongDinhDuong(nk)
        const theoBua = chiaTheoBua(nk)
        const day = lapBoiCanh({
          monAn: mon,
          congThuc,
          lo,
          coSan: tapCoSan(mon),
          ngay,
          mucTieuNgay: muc,
          daAn,
          buaDaGhi: thuTuBua.filter((b) => theoBua[b].length > 0),
          tenMon: new Map(mon.map((m) => [m.id, m.ten])),
        })
        setBc({ ...day, daAn, muc, coHoSo: !!hoSo })
        setLoi('')
      })
      .catch(() => !huy && setLoi(t.loiTai))
    return () => {
      huy = true
    }
  }, [ngay, lanTai])

  const them = (m: Omit<TinCuaToi, 'id'> | Omit<TinTroLy, 'id'>) => ({ ...m, id: ++soId.current }) as Tin

  const gui = async (noiDung: string) => {
    const c = noiDung.trim()
    if (!c || dangNghi || !bc) return
    const truoc = tin
    const coToi = [...truoc, them({ vai: 'nguoi_dung', noiDung: c })]
    setCau('')
    if (laCauYTe(c)) {
      setTin([...coToi, them({ vai: 'tro_ly', tra: traDon(t.yTe, t.goiYDau), daLam: {} })])
      return
    }
    setTin(coToi)
    setDangNghi(true)
    try {
      const kq = await ai.troLy({ cau: c, lich_su: lichSu(truoc), boi_canh: bc.boiCanh })
      const tra = kq.ok ? kiemTraTraLoi(kq.duLieu, bc.boiCanh) : null
      const loiNhan = kq.ok ? t.loiAI : kq.thongBao
      setTin((ds) => [...ds, them({ vai: 'tro_ly', tra: tra ?? traDon(loiNhan), daLam: {} })])
    } catch {
      setTin((ds) => [...ds, them({ vai: 'tro_ly', tra: traDon(t.loiAI), daLam: {} })])
    } finally {
      setDangNghi(false)
    }
  }

  const danhDau = (idTin: number, bua: Bua, chu: string) =>
    setTin((ds) => ds.map((m) => (m.id === idTin && m.vai === 'tro_ly' ? { ...m, daLam: { ...m.daLam, [bua]: chu } } : m)))

  return (
    <>
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold lg:text-3xl">
          {t.title}
          <details className="relative text-base font-normal">
            <summary
              aria-label={t.meo}
              className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full border border-[#E8DFA8] bg-[#FFF8D6]"
            >
              💡
            </summary>
            <ul className="absolute left-0 z-10 mt-2 w-72 rounded-xl border border-line bg-white p-3 text-sm shadow-lg">
              {t.meoNoiDung.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </details>
        </h1>
        <p className="mt-1 text-sm text-muted">{t.subtitle}</p>
      </div>

      {ai.laGia && <p className="rounded-xl bg-[#FFF8D6] px-4 py-2 text-xs text-[#6B5A12] lg:max-w-3xl">{t.aiGia}</p>}
      {loi && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {loi}
        </p>
      )}
      {bc && !bc.coHoSo && (
        <p className="text-sm text-muted">
          {t.chuaCoHoSo(so(mucTieuTam.kcal))}{' '}
          <Link to="/ho-so" className="font-semibold text-brand underline">
            {t.nhapHoSo}
          </Link>
        </p>
      )}

      <div role="log" aria-live="polite" aria-label={t.tinNhan} className="flex flex-col gap-3 lg:max-w-3xl">
        <BongTroLy tra={traDon(t.chao, t.goiYDau)} onChip={gui} />
        {tin.map((m) =>
          m.vai === 'nguoi_dung' ? (
            <p
              key={m.id}
              className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-sm whitespace-pre-line text-white"
            >
              {m.noiDung}
            </p>
          ) : (
            <BongTroLy
              key={m.id}
              tra={m.tra}
              onChip={gui}
              ngay={ngay}
              bc={bc}
              daLam={m.daLam}
              onXong={(bua, chu) => {
                danhDau(m.id, bua, chu)
                setLanTai((n) => n + 1)
              }}
            />
          ),
        )}
        {dangNghi && <p className="self-start rounded-2xl bg-[#F3F8FB] px-3 py-2 text-sm text-[#235673]">{t.dangNghi}</p>}
      </div>

      <form
        className="flex gap-2 lg:max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault()
          void gui(cau)
        }}
      >
        <input
          type="text"
          value={cau}
          onChange={(e) => setCau(e.target.value)}
          aria-label={t.oNhap}
          placeholder={t.oNhap}
          maxLength={500}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-sm"
        />
        <button
          type="submit"
          disabled={dangNghi || !bc || !cau.trim()}
          className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {t.gui}
        </button>
      </form>
      {tin.length > 0 && (
        <button
          type="button"
          onClick={() => setTin([])}
          className="self-start rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted"
        >
          {t.batDauLai}
        </button>
      )}
      <EstimateNote />
    </>
  )
}

type PropsBong = {
  tra: TraLoiTroLy
  onChip: (c: string) => void
  ngay?: string
  bc?: (BoiCanhDayDu & { daAn: DinhDuong; muc: DinhDuong }) | null
  daLam?: Partial<Record<Bua, string>>
  onXong?: (bua: Bua, chu: string) => void
}

function BongTroLy({ tra, onChip, ngay, bc, daLam = {}, onXong }: PropsBong) {
  const tong = useMemo(() => (bc && tra.thuc_don.length ? tongCaNgay(bc.daAn, tra.thuc_don, bc.goiY) : null), [bc, tra])
  return (
    <div className="flex w-full max-w-xl flex-col gap-2 self-start">
      <div className="flex flex-col gap-3 rounded-2xl rounded-bl-sm border border-line bg-white px-4 py-3 text-sm">
        <p className="whitespace-pre-line">
          <span className="font-bold text-[#2F6E95]">✦ </span>
          {tra.loi_nhan}
          {tra.hoi_lai && <> {tra.hoi_lai}</>}
        </p>
        {bc &&
          ngay &&
          onXong &&
          tra.thuc_don.map((m) => <MonBua key={m.bua} m={m} bc={bc} ngay={ngay} da={daLam[m.bua]} onXong={onXong} />)}
        {tong && bc && (
          <p className="border-t border-line pt-2 font-bold text-brand">
            {t.tongNgay(so(tong.kcal), so(bc.muc.kcal), so(tong.proteinG), so(bc.muc.proteinG))}
          </p>
        )}
        {tra.loi_khuyen.length > 0 && (
          <div className="rounded-xl bg-[#FEF4EC] px-3 py-2">
            <p className="font-bold">{t.loiKhuyen}</p>
            <ul>
              {tra.loi_khuyen.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {tra.bo_loc && (
        <Link
          to={duongDanBoLoc(tra.bo_loc)}
          className="rounded-xl bg-[#2F6E95] px-4 py-2.5 text-center text-sm font-semibold text-white"
        >
          ☰ {t.taoBoLoc} ›
        </Link>
      )}
      {tra.goi_y_tra_loi.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tra.goi_y_tra_loi.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => onChip(x)}
              className="min-h-9 rounded-full border border-[#C7DEEC] bg-[#F3F8FB] px-3 text-xs font-semibold text-[#235673]"
            >
              {x}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

type PropsMon = {
  m: MonThucDon
  bc: BoiCanhDayDu
  ngay: string
  da?: string
  onXong: (bua: Bua, chu: string) => void
}

function MonBua({ m, bc, ngay, da, onXong }: PropsMon) {
  const [dangLam, setDangLam] = useState(false)
  const [loi, setLoi] = useState('')
  const g = bc.goiY.get(khoaGoiY(m.bua, m.mon_id))
  if (!g) return null
  const ten = g.kieu === 'mon' ? g.mon.ten : g.congThuc.ten

  const lam = async (viec: () => Promise<string>) => {
    setDangLam(true)
    setLoi('')
    try {
      onXong(m.bua, await viec())
    } catch {
      setLoi(t.loiGhi)
    } finally {
      setDangLam(false)
    }
  }

  const nut = 'min-h-10 flex-1 rounded-xl px-3 text-sm font-semibold disabled:opacity-50'
  return (
    <div className="flex flex-col gap-1 border-t border-line pt-2">
      <p className="text-base font-bold">{tenBua[m.bua].ten}</p>
      <p className="font-semibold">{ten}</p>
      <p className="text-xs text-muted">{t.moTaMon(so(g.dd.kcal), so(g.dd.proteinG))}</p>
      {m.ly_do && <p className="text-xs text-muted">{m.ly_do}</p>}
      {da ? (
        <p className="text-xs font-bold text-brand">✓ {da}</p>
      ) : (
        <div className="mt-1 flex flex-wrap gap-2">
          {g.kieu === 'mon' ? (
            <button
              type="button"
              disabled={dangLam}
              className={`${nut} bg-brand text-white`}
              onClick={() => lam(async () => (await anMon(kho, g.mon.id, ngay, m.bua), t.daAn))}
            >
              {t.an}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={dangLam}
                className={`${nut} bg-brand text-white`}
                onClick={() => lam(async () => ((await nauCongThuc(kho, g.congThuc, ngay, m.bua)) ? t.daNau : t.daNauChuaGhi))}
              >
                {t.nau}
              </button>
              <button
                type="button"
                disabled={dangLam}
                className={`${nut} border border-line bg-white`}
                onClick={() =>
                  lam(async () => (await kho.themThucDon({ ngay, bua: m.bua, congThucId: g.congThuc.id, monId: null }), t.daLen))
                }
              >
                {t.lenMon}
              </button>
            </>
          )}
        </div>
      )}
      {loi && (
        <p role="alert" className="text-xs text-red-800">
          {loi}
        </p>
      )}
    </div>
  )
}
