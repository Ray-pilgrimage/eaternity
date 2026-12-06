import { useState } from 'react'
import { EstimateNote } from '../components/EstimateNote'
import { Modal } from '../components/Modal'
import { vi } from '../i18n/vi'
import { docSoTien } from '../lib/hoSo'
import {
  buaTheoGio,
  gioiHanNganSachBua,
  nganSachMacDinh,
  nganSachNhanh,
  type Bua,
  type CachAn,
  type LuaChonGoiY,
} from '../lib/goiYMon'

const t = vi.pages.goiYMon
const tien = (n: number) => n.toLocaleString('vi-VN') + ' đ'

// Mỗi bữa một biểu tượng và một màu.
const buaGiaoDien: Record<Bua, { mau: string; icon: React.ReactNode }> = {
  sang: {
    mau: 'bg-[#FFF1CC]',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M5 17a7 7 0 0 1 14 0Z" fill="#F6C945" />
        <path
          d="M2 17h20M12 4v3M4.9 9.9l1.8 1.3M19.1 9.9l-1.8 1.3"
          stroke="#E0A23A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  trua: {
    mau: 'bg-[#FFE4CC]',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="#F28C28" />
        <path
          d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
          stroke="#F28C28"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  toi: {
    mau: 'bg-[#E3E4FA]',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="#6E6FD8" />
        <path d="M17 4l.6 1.4L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.6Z" fill="#F6C945" />
      </svg>
    ),
  },
  phu: {
    mau: 'bg-[#FDE3DC]',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path d="M6 8h12l-1.4 12.2a1 1 0 0 1-1 .8H8.4a1 1 0 0 1-1-.8Z" fill="#F4A28C" />
        <path d="M5 8h14M12.5 8l2-6h3" stroke="#E76F51" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <circle cx="10" cy="16" r="1" fill="#fff" />
        <circle cx="13.5" cy="14" r="1" fill="#fff" />
      </svg>
    ),
  },
}

export function GoiYMon() {
  const [chon, setChon] = useState<LuaChonGoiY>(() => {
    const bua = buaTheoGio(new Date().getHours())
    return { bua, nganSach: nganSachMacDinh[bua], cachAn: 'tat_ca' }
  })
  const [moHop, setMoHop] = useState<'' | 'bua' | 'nganSach'>('')
  const [soNhap, setSoNhap] = useState('')
  const [loi, setLoi] = useState('')

  const dong = () => {
    setMoHop('')
    setLoi('')
  }
  const chonBua = (bua: Bua) => {
    setChon((c) => ({ ...c, bua, nganSach: nganSachMacDinh[bua] }))
    dong()
  }
  const chonNganSach = (nganSach: number) => {
    setChon((c) => ({ ...c, nganSach }))
    setSoNhap('')
    dong()
  }
  const luuSoNhap = (e: React.FormEvent) => {
    e.preventDefault()
    const n = docSoTien(soNhap)
    if (Number.isNaN(n) || n < gioiHanNganSachBua.min || n > gioiHanNganSachBua.max) {
      setLoi(t.loiNganSach)
      return
    }
    chonNganSach(n)
  }

  const bua = t.buaLuaChon[chon.bua]

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold lg:text-3xl">{t.title}</h1>
        <p className="mt-1 text-sm text-muted">{t.subtitle}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
        <NutLon
          onClick={() => setMoHop('bua')}
          nhan={t.bua}
          giaTri={bua.ten}
          icon={buaGiaoDien[chon.bua].icon}
          mau={buaGiaoDien[chon.bua].mau}
        />
        <NutLon
          onClick={() => setMoHop('nganSach')}
          nhan={t.nganSach}
          giaTri={tien(chon.nganSach)}
          mau="bg-[#FFF0C9]"
          icon={
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <rect x="3" y="6" width="18" height="14" rx="3" fill="#E0A23A" />
              <path d="M5 6l9-3 2 3" fill="#F6C945" />
              <circle cx="16.5" cy="13" r="1.6" fill="#fff" />
            </svg>
          }
        />
      </div>

      <div role="radiogroup" aria-label={t.cachAn} className="flex gap-2">
        {(Object.entries(t.cachAnLuaChon) as [CachAn, string][]).map(([k, nhan]) => (
          <label
            key={k}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-brand ${
              chon.cachAn === k ? 'border-brand bg-brand text-white' : 'border-line bg-white'
            }`}
          >
            <input
              type="radio"
              name="cachAn"
              className="sr-only"
              checked={chon.cachAn === k}
              onChange={() => setChon((c) => ({ ...c, cachAn: k }))}
            />
            {nhan}
          </label>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-sm lg:max-w-3xl lg:p-6">
        <h2 className="text-sm font-semibold">{t.ketQua}</h2>
        <p className="mt-1 text-sm">
          {t.dangTim} <b>{bua.ten.toLowerCase()}</b> · tối đa <b>{tien(chon.nganSach)}</b> ·{' '}
          <b>{t.cachAnLuaChon[chon.cachAn].toLowerCase()}</b>
        </p>
        <p className="mt-2 text-sm text-muted">{t.choMealPicker}</p>
      </section>

      <p className="text-xs text-muted">{t.giaThamKhao}</p>
      <EstimateNote />

      <Modal open={moHop === 'bua'} onClose={dong} title={t.chonBua}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(t.buaLuaChon) as Bua[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => chonBua(k)}
              aria-pressed={chon.bua === k}
              className={`flex flex-col items-start gap-2 rounded-xl border p-3 text-left ${
                chon.bua === k ? 'border-brand ring-2 ring-brand/30' : 'border-line hover:bg-cream'
              }`}
            >
              <span className={`flex size-10 items-center justify-center rounded-xl ${buaGiaoDien[k].mau}`}>
                {buaGiaoDien[k].icon}
              </span>
              <span className="text-sm font-bold">{t.buaLuaChon[k].ten}</span>
              <span className="text-xs text-muted">{t.buaLuaChon[k].moTa}</span>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={moHop === 'nganSach'} onClose={dong} title={t.nhapNganSach}>
        <div className="flex flex-wrap gap-2">
          {nganSachNhanh.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => chonNganSach(n)}
              aria-pressed={chon.nganSach === n}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                chon.nganSach === n ? 'border-brand bg-brand text-white' : 'border-line hover:bg-cream'
              }`}
            >
              {tien(n)}
            </button>
          ))}
        </div>
        <form onSubmit={luuSoNhap} noValidate className="flex flex-col gap-2">
          <label htmlFor="soKhac" className="text-sm font-semibold">
            {t.soKhac}
          </label>
          <div className="flex gap-2">
            <input
              id="soKhac"
              inputMode="numeric"
              value={soNhap}
              placeholder={t.soKhacGoiY}
              onChange={(e) => {
                setSoNhap(e.target.value)
                setLoi('')
              }}
              aria-invalid={Boolean(loi)}
              aria-describedby={loi ? 'soKhac-loi' : undefined}
              className={`min-w-0 flex-1 rounded-xl border bg-cream px-3 py-2.5 outline-none focus:border-brand ${
                loi ? 'border-red-600' : 'border-line'
              }`}
            />
            <button type="submit" className="rounded-xl bg-brand px-4 font-semibold text-white hover:bg-brand-strong">
              {t.xong}
            </button>
          </div>
          {loi && (
            <p id="soKhac-loi" className="text-xs text-red-700">
              {loi}
            </p>
          )}
        </form>
      </Modal>
    </>
  )
}

function NutLon(props: { onClick: () => void; nhan: string; giaTri: string; icon: React.ReactNode; mau: string }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-haspopup="dialog"
      className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-sm transition hover:border-brand hover:shadow-md"
    >
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${props.mau}`}>{props.icon}</span>
      <span className="flex flex-1 flex-col">
        <span className="text-xs text-muted">{props.nhan}</span>
        <span className="text-lg font-bold">{props.giaTri}</span>
      </span>
      <span className="text-xs font-medium text-brand">{vi.pages.goiYMon.bamDeDoi} ▾</span>
    </button>
  )
}
