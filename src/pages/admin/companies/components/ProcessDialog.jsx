import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { useProcessCompany } from '../../../../hooks/useAdmin.js'
import { errorMessage } from '../../../../utils/apiError.js'

// 승인, 반려마다 다른 글
const TEXTS = {
  APPROVED: {
    verb: '승인',
    description: '승인하면 이 기업은 문제를 게시할 수 있어요.\n처리한 관리자와 일시가 기록돼요.',
    label: '승인 사유(선택)',
  },
  REJECTED: {
    verb: '반려',
    description: '기업은 정보를 고쳐 다시 신청할 수 있어요.',
    label: '반려 사유(필수, 500자 이하)',
  },
}

// 승인, 반려 확인 창. 반려는 사유를 꼭 적어야 한다
export default function ProcessDialog({ company, status, onClose }) {
  const [reason, setReason] = useState('')
  const processCompany = useProcessCompany()
  const { verb, description, label } = TEXTS[status]

  // 공백만 적은 반려 사유는 보내지 않는다
  const isBlocked = processCompany.isPending || (status === 'REJECTED' && !reason.trim())

  const handleConfirm = () => {
    processCompany.mutate({ companyId: company.companyId, status, reason: reason.trim() }, { onSuccess: onClose })
  }

  return (
    <ConfirmDialog
      id="process-dialog"
      title={`'${company.companyName}' 기업을 ${verb}할까요?`}
      description={description}
      onCancel={onClose}
      dismissible={!processCompany.isPending}
    >
      <label htmlFor="process-reason" className="text-[13px] font-bold text-label">
        {label}
      </label>
      <textarea
        id="process-reason"
        rows={4}
        maxLength={500}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        readOnly={processCompany.isPending}
        className="w-full resize-none rounded-xl border border-field px-3.5 py-3 text-sm outline-none focus:border-ink"
      />

      {processCompany.isError && (
        <p role="alert" className="text-[13px] text-error">
          {errorMessage(processCompany.error, '처리하지 못했어요. 잠시 후 다시 시도해 주세요.')}
        </p>
      )}

      <Button onClick={handleConfirm} disabled={isBlocked}>
        {processCompany.isPending ? '처리 중...' : verb}
      </Button>
      <Button variant="text" onClick={onClose} disabled={processCompany.isPending}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
