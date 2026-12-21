import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { formatClock } from '../utils/time.js'

// 임시 저장 버튼을 눌렀을 때의 결과 창
export default function SaveDialog({ failed, savedAt, saving, exiting, onRetry, onExit, onClose }) {
  if (failed) {
    return (
      <ConfirmDialog
        id="save-dialog"
        title="저장하지 못했어요"
        description="쓴 내용은 화면에 그대로 있어요. 잠시 후 다시 저장해 주세요."
        onCancel={onClose}
      >
        <Button onClick={onRetry} disabled={saving}>
          {saving ? '저장하는 중…' : '다시 저장'}
        </Button>
        <Button variant="text" onClick={onClose}>
          계속 쓰기
        </Button>
      </ConfirmDialog>
    )
  }

  return (
    <ConfirmDialog
      id="save-dialog"
      title="임시 저장했어요"
      description={savedAt ? `마지막 저장: ${formatClock(savedAt)}` : ''}
      onCancel={onClose}
    >
      <div className="flex gap-2">
        <Button variant="outline" onClick={onExit} disabled={exiting} className="flex-1">
          {exiting ? '저장하는 중…' : '문제 목록'}
        </Button>
        <Button onClick={onClose} className="flex-1">
          계속 쓰기
        </Button>
      </div>
    </ConfirmDialog>
  )
}
