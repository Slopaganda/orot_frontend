import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 출제 화면을 나갈 때 저장 여부를 묻는 확인 창(저장하지 않은 내용이 있을 때만 뜬다)
// - canSave: false면 [저장하고 나가기]를 막는다(필수 항목인 제목이 비어있는 상태)
// - onSaveExit / onDiscardExit / onCancel: 저장하고 나가기 / 저장 없이 나가기 / 계속 작성하기
export default function ExitDialog({ canSave, onSaveExit, onDiscardExit, onCancel }) {
  return (
    <ConfirmDialog
      id="exit-dialog"
      title="저장하고 나갈까요?"
      description={`저장하지 않고 나가면 지금까지 쓴 내용이 사라져요.${
        canSave ? '' : ' 문제 제목을 입력하면 저장할 수 있어요.'
      }`}
      onCancel={onCancel}
    >
      {/* 저장하고 나가기: 제목이 없으면 누를 수 없다 */}
      <button
        type="button"
        onClick={onSaveExit}
        disabled={!canSave}
        className="min-h-11 rounded-[10px] border border-ink bg-ink text-[14.5px] font-bold text-surface disabled:opacity-40"
      >
        저장하고 나가기
      </button>
      {/* 저장하지 않고 나가기: 쓴 내용이 사라진다 */}
      <button
        type="button"
        onClick={onDiscardExit}
        className="min-h-11 rounded-[10px] border border-line bg-surface text-[14.5px] font-bold"
      >
        저장하지 않고 나가기
      </button>
      {/* 계속 작성하기: 창만 닫는다 */}
      <button type="button" onClick={onCancel} className="min-h-11 rounded-[10px] text-[14.5px] font-bold text-muted">
        계속 작성하기
      </button>
    </ConfirmDialog>
  )
}
