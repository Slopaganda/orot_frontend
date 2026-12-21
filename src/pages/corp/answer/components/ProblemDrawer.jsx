import { X } from 'lucide-react'

const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 오른쪽에서 열리는 문제 · 평가 기준 패널
export default function ProblemDrawer({ problem, onClose }) {
  const { required, disqualifying, guidelines } = problem.criteria

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby="problem-drawer-title"
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 ml-auto h-full max-h-none w-full max-w-lg bg-surface p-0 text-ink backdrop:bg-ink/30"
    >
      <div className="min-h-full px-6 py-5">
        <div className="flex items-center justify-between">
          <h2 id="problem-drawer-title" className="text-lg font-extrabold tracking-tight">
            문제 · 평가 기준
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex size-9 cursor-pointer items-center justify-center rounded-[10px] bg-canvas text-label"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <TextSection title="문제 상황" text={problem.situation} />
        <TextSection title="요구사항" text={problem.requirement} />
        <CriteriaSection title="필수 항목" items={required} />
        <CriteriaSection title="탈락 항목" items={disqualifying} />
        {guidelines.length > 0 && <TextSection title="참고 사항" text={guidelines.join('\n')} />}
      </div>
    </dialog>
  )
}

function TextSection({ title, text }) {
  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      <p className="mt-2 text-sm leading-7 whitespace-pre-line wrap-anywhere text-label">{text}</p>
    </section>
  )
}

function CriteriaSection({ title, items }) {
  if (items.length === 0) return null

  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map(({ id, item }) => (
          <li key={id} className="flex gap-2.5 rounded-xl bg-canvas px-3.5 py-2.5 text-sm leading-6">
            <b className="flex-none font-extrabold text-muted">{id}</b>
            <span className="min-w-0 wrap-anywhere">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
