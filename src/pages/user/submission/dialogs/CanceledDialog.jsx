import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 풀이 취소 완료 창. 닫으면 문제 목록으로 간다
export default function CanceledDialog({ isPrivate, onClose }) {
  return (
    <ConfirmDialog
      id="canceled-dialog"
      title="풀이를 취소했어요"
      description={isPrivate ? '비공개 문제라 이 문제에는 다시 참여할 수 없어요.' : '마감 전까지 이 문제에 다시 도전할 수 있어요.'}
      onCancel={onClose}
    >
      <Button onClick={onClose}>문제 목록으로</Button>
    </ConfirmDialog>
  )
}
