// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 확인 창의 틀. title은 제목, description은 설명, children은 버튼, onCancel은 닫을 때 실행할 동작
// dismissible이 false면 Esc와 바깥 클릭으로 닫히지 않는다 (기본은 닫힘)
export default function ConfirmDialog({ id = 'confirm-dialog', title, description, onCancel, dismissible = true, children }) {
  return (
    <dialog
      ref={openAsModal}
      aria-labelledby={`${id}-title`}
      // 닫지 못하게 했으면 Esc를 막는다
      onCancel={(e) => !dismissible && e.preventDefault()}
      // Esc로 닫혔을 때. 다시 열려 있으면 무시하고, 닫지 못하게 했으면 다시 연다
      onClose={(e) => {
        if (e.currentTarget.open) return
        if (dismissible) onCancel()
        else e.currentTarget.showModal()
      }}
      // 바깥 어두운 영역을 눌렀을 때 모달을 닫는다
      onClick={(e) => dismissible && e.target === e.currentTarget && onCancel()}
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[20px] border border-line bg-surface p-0 text-ink"
    >
      <div className="p-6">
        {/* 제목: 창의 이름으로도 쓰인다 */}
        <h2 id={`${id}-title`} className="text-lg font-extrabold tracking-tight">{title}</h2>

        {/* 설명: 있을 때만 그린다 */}
        {description && <p className="mt-2 whitespace-pre-line break-keep text-sm leading-6 text-muted">{description}</p>}

        {/* 버튼 자리: 넘긴 버튼이 세로로 쌓인다 */}
        <div className="mt-5 flex flex-col gap-2">{children}</div>
      </div>
    </dialog>
  )
}
