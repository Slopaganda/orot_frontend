import { useEffect, useRef } from 'react'

// 창 안에서 키보드로 갈 수 있는 요소
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'

// 확인 창의 공통 껍데기. 제목, 설명, 버튼(children)은 쓰는 쪽이 정한다. 바깥 어두운 영역을 누르거나 Esc를 누르면 onCancel이 실행된다
// 키보드 포커스: 열리면 창 안으로 옮기고, 열려 있는 동안 창 안에서만 돌며, 닫히면 열기 전 자리로 돌려놓는다
export default function ConfirmDialog({ id = 'confirm-dialog', title, description, onCancel, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const opener = document.activeElement // 창을 열기 전에 포커스가 있던 곳 (예: × 버튼)
    const dialog = dialogRef.current
    const first = dialog.querySelector(FOCUSABLE)
    if (first) first.focus()
    else dialog.focus()
    return () => opener?.focus()
  }, [])

  // Tab이 창 밖으로 나가지 않게 가장자리에서 반대쪽 끝으로 돌린다. Esc는 취소
  const onKeyDown = (e) => {
    if (e.key === 'Escape') return onCancel()
    if (e.key !== 'Tab') return
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) return e.preventDefault()
    const [firstItem, lastItem] = [items[0], items[items.length - 1]]
    if (e.shiftKey && document.activeElement === firstItem) {
      e.preventDefault()
      lastItem.focus()
    } else if (!e.shiftKey && document.activeElement === lastItem) {
      e.preventDefault()
      firstItem.focus()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
      onClick={onCancel}
    >
      {/* 가운데 창. 안쪽을 눌러도 닫히지 않게 클릭이 바깥으로 퍼지는 것을 막는다 */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        className="w-full max-w-[400px] rounded-[20px] border border-line bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 제목. 창의 이름으로 쓰인다 */}
        <h2 id={`${id}-title`} className="text-lg font-extrabold tracking-tight">{title}</h2>

        {/* 설명은 있을 때만 그린다 */}
        {description && <p className="mt-2 text-sm leading-6 text-muted">{description}</p>}

        {/* 버튼 자리. 사용하는 쪽이 넘긴 버튼이 세로로 쌓인다 */}
        <div className="mt-5 flex flex-col gap-2">{children}</div>
      </div>
    </div>
  )
}
