import { EstimateNote } from '../components/EstimateNote'
import { Placeholder } from '../components/Placeholder'
import { vi } from '../i18n/vi'

export function NhatKy() {
  const t = vi.pages.nhatKy
  return (
    <>
      <Placeholder title={t.title} subtitle={t.subtitle} plan={t.plan} />
      <EstimateNote />
    </>
  )
}
