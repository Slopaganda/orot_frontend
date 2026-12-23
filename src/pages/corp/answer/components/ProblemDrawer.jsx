import { X } from 'lucide-react'
import Markdown from '../../../../components/ui/Markdown.jsx'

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
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg bg-canvas text-label"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <TextSection title="문제 상황" text={problem.situation} />
        <TextSection title="요구사항" text={problem.requirement} />
        {required && <TextSection title="필수 기준" text={required} />}
        {disqualifying && <TextSection title="탈락 기준" text={disqualifying} />}
        {guidelines && <TextSection title="애매할 때 참고" text={guidelines} />}
      </div>
    </dialog>
  )
}

function TextSection({ title, text }) {
  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      <Markdown className="mt-2 text-sm leading-7 wrap-anywhere text-label">{text}</Markdown>
    </section>
  )
}
