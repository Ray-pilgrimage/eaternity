import { vi } from '../i18n/vi'
import type { KetQuaMucTieu } from '../lib/nutrition'

const f = vi.pages.hoSo.form

// Thẻ mục tiêu mỗi ngày (kcal, protein, carb, fat, nước). Dùng ở Hồ sơ.
export function TheMucTieu({ kq }: { kq: KetQuaMucTieu | null }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm lg:p-5">
      <h2 className="text-sm font-semibold">{vi.pages.hoSo.form.mucTieuNgay} (ước tính)</h2>
      {!kq ? (
        <p className="mt-1 text-sm text-muted">{f.choCongThuc}</p>
      ) : (
        <>
          <p className="mt-2">
            <span className="text-3xl font-bold">{kq.mucTieu.kcal.toLocaleString('vi-VN')}</span>{' '}
            <span className="text-sm text-muted">kcal</span>
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4 lg:grid-cols-2">
            <O nhan="Protein" giaTri={`${kq.mucTieu.proteinG} g`} mau="bg-brand-soft" />
            <O nhan="Carb" giaTri={`${kq.mucTieu.carbG} g`} mau="bg-[#FCEFD6]" />
            <O nhan="Fat" giaTri={`${kq.mucTieu.fatG} g`} mau="bg-[#FBE5DF]" />
            <O nhan={f.nuoc} giaTri={`${kq.mucTieu.nuocMl.toLocaleString('vi-VN')} ml`} mau="bg-[#E1EEF7]" />
          </dl>
          {kq.daGiuMucBMR && <p className="mt-3 rounded-xl bg-[#FFF1CC] p-3 text-sm">{f.canhBaoBMR}</p>}
          <p className="mt-3 text-xs text-muted">
            BMR {Math.round(kq.bmr).toLocaleString('vi-VN')} · TDEE {Math.round(kq.tdee).toLocaleString('vi-VN')} kcal.{' '}
            {f.congThucTam}
          </p>
        </>
      )}
    </section>
  )
}

function O(props: { nhan: string; giaTri: string; mau: string }) {
  return (
    <div className={`rounded-xl px-2 py-2 ${props.mau}`}>
      <dt className="text-xs text-muted">{props.nhan}</dt>
      <dd className="font-bold">{props.giaTri}</dd>
    </div>
  )
}
