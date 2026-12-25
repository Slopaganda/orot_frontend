// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 확인 창의 틀. title은 제목, description은 설명, children은 버튼, onCancel은 닫을 때 실행할 동작
// 내용이 긴 창은 wide를 주어 가로를 400px에서 450px로 넓힌다
export default function ConfirmDialog({
  id = 'confirm-dialog',
  title,
  description,
  onCancel,
  dismissible = true,
  wide = false,
  children,
}) {
  return (
    <dialog
      ref={openAsModal}
      aria-labelledby={`${id}-title`}
      // Esc를 누르면 닫는다. 닫으면 안 되는 상태면 닫지 않는다
      onCancel={(e) => !dismissible && e.preventDefault()}
      // 창이 닫힌 뒤에 실행된다
      onClose={(e) => {
        if (e.currentTarget.open) return
        if (dismissible) onCancel()
        else e.currentTarget.showModal()
      }}
      // 창 밖의 어두운 곳을 누르면 닫는다. 닫으면 안 되는 상태면 닫지 않는다
      onClick={(e) => dismissible && e.target === e.currentTarget && onCancel()}
      className={`m-auto w-[calc(100%-2rem)] rounded-[20px] border border-line bg-surface p-0 text-ink ${wide ? 'max-w-[450px]' : 'max-w-[400px]'}`}
    >
      <div className="p-6">
        {/* 제목: 창의 이름으로도 쓰인다 */}
        <h2 id={`${id}-title`} className="text-lg font-extrabold tracking-tight">
          {title}
        </h2>

        {/* 설명: 있을 때만 그린다 */}
        {description && (
          <p className="mt-2 whitespace-pre-line break-keep text-sm leading-6 text-muted">{description}</p>
        )}

        {/* 버튼 자리: 넘긴 버튼이 세로로 쌓인다 */}
        <div className="mt-5 flex flex-col gap-2">{children}</div>
      </div>
    </dialog>
  )
}
