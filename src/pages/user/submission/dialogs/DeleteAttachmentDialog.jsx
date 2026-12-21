import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 첨부파일 삭제 확인 창
export default function DeleteAttachmentDialog({ fileName, deleting, error, onConfirm, onCancel }) {
  return (
    <ConfirmDialog
      id="delete-attachment-dialog"
      title="파일을 지울까요?"
      description="지운 파일은 되돌릴 수 없어요."
      onCancel={onCancel}
      dismissible={!deleting}
    >
      <p className="rounded-xl bg-canvas px-3.5 py-3 text-[13.5px] font-bold wrap-anywhere">{fileName}</p>

      {error && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error-ink">
          {error}
        </p>
      )}

      <div className="mt-2 flex gap-2">
        <Button variant="outline" onClick={onCancel} disabled={deleting} className="flex-1">
          취소
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting} className="flex-1">
          {deleting ? '지우는 중…' : '지우기'}
        </Button>
      </div>
    </ConfirmDialog>
  )
}
