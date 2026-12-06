import { EstimateNote } from '../components/EstimateNote'
import { Placeholder } from '../components/Placeholder'
import { vi } from '../i18n/vi'

export function HoSo() {
  const t = vi.pages.hoSo
  return (
    <>
      <Placeholder title={t.title} subtitle={t.subtitle} plan={t.plan} />
      <p className="rounded-xl bg-brand-soft p-3 text-sm">{t.outOfScope}</p>
      <EstimateNote />
    </>
  )
}
