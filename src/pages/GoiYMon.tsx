import { useState } from 'react'
import { EstimateNote } from '../components/EstimateNote'
import { buaGiaoDien } from '../components/BuaGiaoDien'
import { Modal } from '../components/Modal'
import { vi } from '../i18n/vi'
import { buaTheoGio, type Bua, type CachAn, type LuaChonGoiY } from '../lib/goiYMon'

const t = vi.pages.goiYMon

export function GoiYMon() {
  const [chon, setChon] = useState<LuaChonGoiY>(() => ({ bua: buaTheoGio(new Date().getHours()), cachAn: 'tat_ca' }))
  const [moHop, setMoHop] = useState(false)

  const chonBua = (bua: Bua) => {
    setChon((c) => ({ ...c, bua }))
    setMoHop(false)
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
          onClick={() => setMoHop(true)}
          nhan={t.bua}
          giaTri={bua.ten}
          icon={buaGiaoDien[chon.bua].icon}
          mau={buaGiaoDien[chon.bua].mau}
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
          {t.dangTim} <b>{bua.ten.toLowerCase()}</b> ·{' '}
          <b>{t.cachAnLuaChon[chon.cachAn].toLowerCase()}</b>
        </p>
        <p className="mt-2 text-sm text-muted">{t.choMealPicker}</p>
      </section>

      <EstimateNote />

      <Modal open={moHop} onClose={() => setMoHop(false)} title={t.chonBua}>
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
