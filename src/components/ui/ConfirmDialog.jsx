// 확인 창의 공통 껍데기. 제목, 설명, 버튼(children)은 쓰는 쪽이 정한다. 바깥 어두운 영역을 누르면 onCancel이 실행된다
export default function ConfirmDialog({ id = 'confirm-dialog', title, description, onCancel, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
      onClick={onCancel}
    >
      {/* 가운데 창. 안쪽을 눌러도 닫히지 않게 클릭이 바깥으로 퍼지는 것을 막는다 */}
      <div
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
