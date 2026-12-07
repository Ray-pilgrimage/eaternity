import { useEffect, useRef, type ReactNode } from 'react'

// Hộp thoại bật lên giữa màn hình (dùng thẻ <dialog> có sẵn của trình duyệt:
// tự giữ con trỏ bàn phím bên trong, bấm Esc để đóng). Bấm ra ngoài cũng đóng.
export function Modal(props: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (props.open && !d.open) d.showModal()
    if (!props.open && d.open) d.close()
  }, [props.open])

  return (
    <dialog
      ref={ref}
      onClose={props.onClose}
      onClick={(e) => e.target === ref.current && props.onClose()}
      aria-labelledby="modal-title"
      className="m-auto w-[min(92vw,28rem)] rounded-2xl bg-raised p-0 text-ink shadow-pop backdrop:bg-ink/40"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-bold">
            {props.title}
          </h2>
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Đóng"
            className="flex size-9 items-center justify-center rounded-full text-xl text-muted hover:bg-cream"
          >
            ×
          </button>
        </div>
        {props.children}
      </div>
    </dialog>
  )
}
