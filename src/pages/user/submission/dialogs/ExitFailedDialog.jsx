import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 나가기 전 저장에 실패했을 때의 창. 다시 저장하거나, 저장하지 않고 나가거나, 계속 쓸 수 있다
export default function ExitFailedDialog({ retrying, onRetry, onDiscard, onCancel }) {
  return (
    <ConfirmDialog
      id="exit-failed-dialog"
      title="저장하지 못했어요"
      description="지금 나가면 마지막 저장 뒤에 쓴 내용이 사라져요."
      onCancel={onCancel}
    >
      <Button onClick={onRetry} disabled={retrying}>
        {retrying ? '저장하는 중…' : '다시 저장하고 나가기'}
      </Button>
      <Button variant="outline" onClick={onDiscard}>
        저장하지 않고 나가기
      </Button>
      <Button variant="text" onClick={onCancel}>
        계속 쓰기
      </Button>
    </ConfirmDialog>
  )
}
