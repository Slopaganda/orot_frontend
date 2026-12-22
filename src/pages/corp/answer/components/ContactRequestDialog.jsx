import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { useRequestContact } from '../../../../hooks/useAnswerReviews.js'
import { errorCode } from '../../../../utils/apiError.js'

const ERROR_MESSAGES = {
  CONTACT_COMPANY_NOT_APPROVED: '승인된 기업만 이메일을 요청할 수 있어요. 기업 정보에서 인증 상태를 확인해 주세요.',
  CONTACT_REQUEST_TOO_EARLY: '아직 이메일을 다시 요청할 수 없어요.',
  PROBLEM_NOT_FOUND: '문제를 찾을 수 없어요.',
  SUBMISSION_NOT_FOUND: '답안을 찾을 수 없어요.',
}

// 이메일 요청 확인 창. 성공하면 닫히고, 실패하면 창 안에 이유를 보여 준다
export default function ContactRequestDialog({ problemId, submissionId, anonymousNo, onClose }) {
  const request = useRequestContact()

  return (
    <ConfirmDialog
      id="contact-request-dialog"
      title={`${anonymousNo}에게 이메일을 요청할까요?`}
      description={'요청하면 바로 이메일을 볼 수 있어요.\n이메일 제공 동의를 철회한 참여자의 이메일은 볼 수 없어요.'}
      dismissible={!request.isPending}
      onCancel={onClose}
    >
      {request.isError && (
        <p role="alert" className="text-[13px] leading-5 font-semibold break-keep text-error">
          {ERROR_MESSAGES[errorCode(request.error)] ?? '요청하지 못했어요. 잠시 후 다시 시도해 주세요.'}
        </p>
      )}
      <Button
        disabled={request.isPending}
        onClick={() => request.mutate({ problemId, submissionId }, { onSuccess: onClose })}
      >
        {request.isPending ? '요청하는 중...' : '요청하기'}
      </Button>
      <Button variant="outline" disabled={request.isPending} onClick={onClose}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
