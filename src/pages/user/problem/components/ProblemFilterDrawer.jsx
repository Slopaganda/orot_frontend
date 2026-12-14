import { X } from 'lucide-react'

// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 좁은 화면(태블릿·모바일)에서 왼쪽에 열리는 서랍. 안에 필터 내용(children)을 넣는다
// - onClose: 닫기 버튼, 바깥 어두운 영역, Esc를 눌렀을 때. 열려 있을 때만 그린다
export default function ProblemFilterDrawer({ onClose, children }) {
  return (
    <dialog
      ref={openAsModal}
      aria-label="필터"
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 mr-auto h-full max-h-none w-[86%] max-w-none rounded-r-[22px] bg-surface p-0 text-ink backdrop:bg-ink/30 md:w-75"
    >
      <div className="flex h-full flex-col overflow-auto px-3.5 pt-4 pb-3.5">
        <div className="flex items-center justify-between pr-1 pb-3.5 pl-2">
          <b className="text-lg font-extrabold tracking-[-0.02em]">필터</b>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] bg-canvas text-label"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
