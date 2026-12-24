import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { useCancelOffer } from '../../../../hooks/useTalents.js'
import { errorCode } from '../../../../utils/apiError.js'

// 취소하지 못한 이유별 문구
const ERROR_MESSAGES = {
  ALREADY_PROCESSED: '구직자가 이미 답했거나 취소한 제안이에요.',
  HEADHUNT_OFFER_EXPIRED: '답변 기한이 지나 이미 끝난 제안이에요.',
  HEADHUNT_OFFER_NOT_FOUND: '제안을 찾을 수 없어요.',
}

// 보낸 제안의 취소 확인 창. 인재 상세와 보낸 제안 목록이 같이 쓴다
export default function OfferCancelDialog({ offer, nickname, onClose }) {
  // 취소 요청
  const cancel = useCancelOffer()

  // 이유를 아는 실패는 다시 보내도 같아서 취소 버튼을 막는다
  const knownError = ERROR_MESSAGES[errorCode(cancel.error)]

  return (
    <ConfirmDialog
      id="offer-cancel-dialog"
      title="이 제안을 취소할까요?"
      description={`${nickname}님에게 보낸 ${offer.positionName} 제안이에요. 취소하면 구직자가 답할 수 없고, 되돌릴 수 없어요.`}
      dismissible={!cancel.isPending}
      onCancel={onClose}
    >
      {cancel.isError && (
        <p role="alert" className="text-[13px] font-semibold break-keep text-error-ink">
          {knownError ?? '취소하지 못했어요. 잠시 후 다시 시도해 주세요.'}
        </p>
      )}
      <Button
        disabled={cancel.isPending || Boolean(knownError)}
        onClick={() => cancel.mutate(offer.offerId, { onSuccess: onClose })}
      >
        {cancel.isPending ? '취소하는 중' : '제안 취소하기'}
      </Button>
      <Button variant="outline" disabled={cancel.isPending} onClick={onClose}>
        닫기
      </Button>
    </ConfirmDialog>
  )
}
