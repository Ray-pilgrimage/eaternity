import { vi } from '../i18n/vi'

type Props = { title: string; subtitle: string; plan: readonly string[] }

// Khung tạm cho màn hình chưa làm: tiêu đề + danh sách những gì sẽ có.
export function Placeholder({ title, subtitle, plan }: Props) {
  return (
    <>
      <div>
        <h1 className="text-2xl font-bold lg:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <section className="rounded-2xl bg-paper-2 p-4 lg:max-w-2xl lg:p-6">
        <h2 className="text-sm font-semibold">{vi.inProgress}</h2>
        <p className="mt-2 text-sm text-muted">{vi.planHeading}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {plan.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
