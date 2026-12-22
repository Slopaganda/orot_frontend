import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import Notice from '../components/Notice.jsx'

// 풀이 취소 확인 창. keepLabel은 취소하지 않고 닫는 버튼의 글자
export default function CancelDialog({ isPrivate, canceling, error, onConfirm, onCancel, keepLabel = '계속 쓰기' }) {
  return (
    <ConfirmDialog
      id="cancel-dialog"
      title="풀이를 취소할까요?"
      description="취소한 풀이는 AI 평가와 기업 전달 대상에서 빠져요."
      onCancel={onCancel}
    >
      <Notice
        tone={isPrivate ? 'danger' : 'notice'}
        lines={[
          <b key="rule">
            {isPrivate ? '비공개 문제라 취소하면 이 문제에 다시 참여할 수 없어요.' : '공개 문제라 마감 전까지 다시 도전할 수 있어요.'}
          </b>,
        ]}
      />

      {error && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error">
          {error}
        </p>
      )}

      <div className="mt-2 flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          {keepLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={canceling} className="flex-1">
          {canceling ? '취소하는 중…' : '풀이 취소'}
        </Button>
      </div>
    </ConfirmDialog>
  )
}
