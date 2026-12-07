import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { EstimateNote } from '../components/EstimateNote'
import { buaGiaoDien } from '../components/BuaGiaoDien'
import { ChevronDownIcon } from '../components/Icons'
import { Modal } from '../components/Modal'
import { homNay, kho } from '../data'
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
import { chonMon, type DauVaoGoiY, type MonGoiY } from '../lib/mealPicker'
import { tongDinhDuong } from '../lib/nhatKy'
import { conLai, tinhMucTieu } from '../lib/nutrition'

const t = vi.pages.goiYMon
const tien = (n: number) => n.toLocaleString('vi-VN') + ' đ'

export function GoiYMon() {
  // Món, chế độ ăn và phần còn thiếu hôm nay: đọc một lần khi mở màn hình.
  const [dl, setDl] = useState<Omit<DauVaoGoiY, 'luaChon'> | null>(null)
  const [loiTai, setLoiTai] = useState(false)

  useEffect(() => {
    let huy = false
    Promise.all([kho.danhSachMon(), kho.docHoSo(), kho.nhatKyTheoNgay(homNay())])
      .then(([mon, hoSo, nhatKy]) => {
        if (huy) return
        setDl({
          mon,
          cheDoAn: hoSo?.cheDoAn ?? 'binh_thuong',
          conLai: hoSo && conLai(tinhMucTieu(hoSo).mucTieu, tongDinhDuong(nhatKy)),
        })
      })
      .catch(() => !huy && setLoiTai(true))
    return () => {
      huy = true
    }
  }, [])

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
  const goiY = dl && chonMon({ ...dl, luaChon: chon })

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
          mau="bg-brand-soft"
          icon={
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <rect x="3" y="6" width="18" height="14" rx="3" className="fill-carb" />
              <path d="M5 6l9-3 2 3" className="fill-carb-soft" />
              <circle cx="16.5" cy="13" r="1.6" className="fill-raised" />
            </svg>
          }
        />
      </div>

      <div role="radiogroup" aria-label={t.cachAn} className="flex gap-2">
        {(Object.entries(t.cachAnLuaChon) as [CachAn, string][]).map(([k, nhan]) => (
          <label
            key={k}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold has-focus-visible:outline-2 has-focus-visible:outline-focus ${
              chon.cachAn === k ? 'border-brand bg-brand text-brand-ink' : 'border-line bg-raised hover:bg-cream'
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

      <section className="pt-2 lg:max-w-3xl">
        <h2 className="text-lg font-bold">{t.ketQua}</h2>
        <p className="mt-1 text-sm">
          {t.dangTim} <b>{bua.ten.toLowerCase()}</b>, tối đa <b>{tien(chon.nganSach)}</b>,{' '}
          <b>{t.cachAnLuaChon[chon.cachAn].toLowerCase()}</b>
        </p>
        {loiTai && (
          <p role="alert" className="mt-3 rounded-xl bg-error-soft px-3 py-2 text-sm text-error">
            {t.loi}
          </p>
        )}
        {!dl && !loiTai && <p className="mt-3 text-sm text-muted">{t.dangTai}</p>}
        {dl && !dl.conLai && (
          <p className="mt-3 rounded-xl bg-brand-soft p-3 text-sm">
            {t.chuaCoHoSo}{' '}
            <Link to="/ho-so" className="font-semibold text-brand underline">
              {t.taoHoSo}
            </Link>
          </p>
        )}
        {goiY &&
          (goiY.length === 0 ? (
            <p className="mt-3 text-sm">{t.khongCoMon}</p>
          ) : (
            <ol className="mt-4 grid gap-3 sm:grid-cols-2" aria-live="polite">
              {goiY.map((g) => (
                <TheMon key={g.mon.id} {...g} />
              ))}
            </ol>
          ))}
      </section>

      <p className="text-xs text-muted">
        {t.giaThamKhao} {vi.pages.nhatKy.duLieuMau}
      </p>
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
                chon.nganSach === n ? 'border-brand bg-brand text-brand-ink' : 'border-line hover:bg-cream'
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
              className={`min-w-0 flex-1 rounded-xl border bg-raised px-3 py-2.5 focus-visible:-outline-offset-2 ${
                loi ? 'border-error' : 'border-field-edge'
              }`}
            />
            <button type="submit" className="rounded-xl bg-brand px-4 font-semibold text-brand-ink hover:bg-brand-strong">
              {t.xong}
            </button>
          </div>
          {loi && (
            <p id="soKhac-loi" className="text-xs text-error">
              {loi}
            </p>
          )}
        </form>
      </Modal>
    </>
  )
}

function TheMon({ mon, lyDo }: MonGoiY) {
  return (
    <li className="flex flex-col gap-2 rounded-2xl bg-paper-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">{mon.ten}</p>
          <p className="flex flex-wrap gap-x-3 text-xs text-muted">
            <span>{mon.khauPhan}</span>
            <span>{t.cachAnLuaChon[mon.khuVuc]}</span>
            {mon.laUocTinh && <span>{vi.pages.nhatKy.monUocTinh}</span>}
          </p>
        </div>
        <span className="shrink-0 font-bold text-brand">{tien(mon.giaVnd)}</span>
      </div>
      <p className="text-sm">
        ≈ {mon.kcal.toLocaleString('vi-VN')} kcal, {mon.proteinG} g protein
      </p>
      <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted">
        {lyDo.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </li>
  )
}

function NutLon(props: { onClick: () => void; nhan: string; giaTri: string; icon: React.ReactNode; mau: string }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-haspopup="dialog"
      className="flex items-center gap-3 rounded-2xl border border-line bg-raised p-4 text-left transition-colors hover:border-brand hover:bg-cream"
    >
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${props.mau}`}>{props.icon}</span>
      <span className="flex flex-1 flex-col">
        <span className="text-xs text-muted">{props.nhan}</span>
        <span className="text-lg font-bold">{props.giaTri}</span>
      </span>
      <span className="flex items-center gap-1 text-xs font-semibold text-brand">{vi.pages.goiYMon.bamDeDoi}<ChevronDownIcon className="size-4" /></span>
    </button>
  )
}
