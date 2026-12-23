import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 참여하기를 눌렀을 때 한 번 더 묻는 확인 창. 내 풀이가 있으면 이동할지, 없으면 참여를 시작할지 묻는다
export default function JoinConfirmDialog({ hasSubmission, lookupFailed, timeLimitMinutes, errorMessage, joining, onConfirm, onCancel }) {
  // 제한 시간이 있으면 비공개 문제
  const isPrivate = timeLimitMinutes != null

  // 풀이가 없을 때의 안내 문구
  let title = '지금 참여할까요?'

  // 풀이가 없을 때의 상세 안내 문구
  let description = isPrivate
    ? `참여하는 순간 ${timeLimitMinutes}분 타이머가 시작돼요.\n비공개 문제는 풀이 취소 시 다시 참여할 수 없어요.`
    : '공개 문제는 마감 전까지 시간 제한 없이 풀 수 있어요.\n작성한 풀이는 임시 저장되고, 제출하기 전까지 수정 가능해요.'

  // 확인 버튼 글자
  let confirmText = '참여하고 시작'

  if (lookupFailed) {
    // 내 풀이를 확인하지 못했으면 다시 확인하게 한다
    title = '내 풀이를 확인하지 못했어요'
    description = '이 문제에 이미 참여했는지 확인하지 못했어요. 다시 확인해 주세요.'
    confirmText = '다시 확인'
  } else if (hasSubmission) {
    // 이미 작성 중이거나 제출한 풀이가 있으면 그 풀이로 이동할지 묻는다
    title = '이미 참여한 문제예요'
    description = '작성 중이거나 제출한 풀이가 있어요. 해당 풀이로 이동할까요?'
    confirmText = '풀이로 이동'
  }

  return (
    <ConfirmDialog id="join-dialog" title={title} description={description} onCancel={onCancel} dismissible={!joining}>
      {/* 오류 안내: 참여하지 못했을 때만 보인다 */}
      {errorMessage && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error-ink">
          {errorMessage}
        </p>
      )}

      {/* 확인: 요청하는 중에는 다시 누를 수 없다 */}
      <Button onClick={onConfirm} disabled={joining}>
        {joining ? (lookupFailed ? '확인하는 중이에요' : '이동하는 중이에요') : confirmText}
      </Button>

      {/* 취소: 창만 닫는다 */}
      <Button onClick={onCancel} variant="text" disabled={joining}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
