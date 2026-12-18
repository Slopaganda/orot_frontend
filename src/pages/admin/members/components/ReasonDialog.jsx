import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { errorMessage } from '../../../../utils/apiError.js'

// 사유를 꼭 적어야 하는 확인 창. 저장은 onConfirm(reason)을 받는 쪽에서 한다
export default function ReasonDialog({ title, description, confirmText, isPending, error, onConfirm, onClose }) {
  const [reason, setReason] = useState('')

  return (
    <ConfirmDialog
      id="reason-dialog"
      title={title}
      description={description}
      onCancel={onClose}
      dismissible={!isPending}
    >
      <label htmlFor="admin-reason" className="text-[13px] font-bold text-label">
        사유(필수, 500자 이하)
      </label>
      <textarea
        id="admin-reason"
        rows={4}
        maxLength={500}
        placeholder="사유를 입력해 주세요"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        readOnly={isPending}
        className="w-full resize-none rounded-xl border border-field px-3.5 py-3 text-sm outline-none focus:border-ink"
      />

      {error && (
        <p role="alert" className="text-[13px] text-error">
          {errorMessage(error, '처리하지 못했어요. 잠시 후 다시 시도해 주세요.')}
        </p>
      )}

      <Button onClick={() => onConfirm(reason.trim())} disabled={isPending || !reason.trim()}>
        {isPending ? '처리 중...' : confirmText}
      </Button>
      <Button variant="text" onClick={onClose} disabled={isPending}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
