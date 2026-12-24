import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'
import { useAnswerOffer } from '../../../../../hooks/useHeadhunt.js'
import { useMyProfile } from '../../../../../hooks/useUser.js'
import { errorCode } from '../../../../../utils/apiError.js'

// 답하지 못한 이유별 문구
const ERROR_MESSAGES = {
  ALREADY_PROCESSED: '이미 답했거나 기업이 취소한 제안이에요.',
  HEADHUNT_OFFER_EXPIRED: '답변 기한이 지난 제안이에요.',
  HEADHUNT_OFFER_UNAVAILABLE: '지금은 답할 수 없는 제안이에요.',
  HEADHUNT_OFFER_NOT_FOUND: '제안을 찾을 수 없어요.',
}

// 받은 제안의 수락·거절 확인 창. answer는 'ACCEPTED'(수락)나 'REJECTED'(거절)다
export default function OfferAnswerDialog({ offer, answer, onClose }) {
  const isAccept = answer === 'ACCEPTED'

  // 답변 보내기 요청
  const request = useAnswerOffer()

  // 수락하면 전달할 내 이메일. 확인하고 보내도록 불러온 뒤에만 수락할 수 있다
  const { data: profile, isError, isFetching, refetch } = useMyProfile()
  const isProfileFailed = isError && !profile && !isFetching

  return (
    <ConfirmDialog
      id="offer-answer-dialog"
      title={isAccept ? `${offer.companyName}의 제안을 수락할까요?` : `${offer.companyName}의 제안을 거절할까요?`}
      description={
        isAccept
          ? `${offer.companyName}에만 이메일이 전달돼요. 전달한 이메일은 되돌릴 수 없어요.`
          : '이 제안으로는 이메일이 전달되지 않아요. 기업에는 거절했다는 것만 보이고, 거절한 뒤에는 바꿀 수 없어요.'
      }
      dismissible={!request.isPending}
      onCancel={onClose}
    >
      {isAccept && (
        <div className="mb-2 rounded-2xl bg-canvas px-4.5 py-3.5">
          <p className="text-[13px] text-muted">전달할 이메일</p>
          <p className="mt-1 text-base font-extrabold wrap-anywhere">
            {profile?.email ?? (isProfileFailed ? '이메일을 불러오지 못했어요.' : '불러오는 중이에요.')}
          </p>
          {isProfileFailed && (
            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
              다시 불러오기
            </Button>
          )}
        </div>
      )}

      {request.isError && (
        <p role="alert" className="text-[13px] font-semibold break-keep text-error-ink">
          {ERROR_MESSAGES[errorCode(request.error)] ?? '답변을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'}
        </p>
      )}
      <Button
        // 그사이 취소되거나 만료된 제안에는 다시 보내지 않는다
        disabled={request.isPending || offer.status !== 'PENDING' || (isAccept && !profile)}
        onClick={() => request.mutate({ offerId: offer.offerId, status: answer }, { onSuccess: onClose })}
      >
        {request.isPending ? '보내는 중' : isAccept ? '수락하고 이메일 전달하기' : '거절하기'}
      </Button>
      <Button variant="outline" onClick={onClose} disabled={request.isPending}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
