import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 상태마다 다른 창의 제목, 설명, 확인 버튼 글
const TEXTS = {
  NOT_REQUESTED: {
    title: '인증을 신청할까요?',
    description: '입력한 내용으로 기업 인증을 신청해요.\n승인되면 실무 문제를 출제할 수 있어요.',
    confirm: '신청',
  },
  PENDING: {
    title: '심사 중인 내용을 수정할까요?',
    description: '수정한 내용으로 심사가 진행돼요.\n승인되면 실무 문제를 출제할 수 있어요.',
    confirm: '수정',
  },
  APPROVED: {
    title: '기업 정보를 수정할까요?',
    description: '수정한 내용이 바로 저장돼요.\n인증 완료 상태는 그대로 유지돼요.',
    confirm: '수정',
  },
  REJECTED: {
    title: '인증을 다시 신청할까요?',
    description: '수정한 내용으로 인증을 다시 신청해요.\n저장하면 심사 중으로 바뀌어요.',
    confirm: '신청',
  },
}

// 저장하기 전에 묻는 확인 창
// - status: 지금 인증 상태 / onConfirm: 저장하기 / onCancel: 창 닫기
export default function SaveConfirmDialog({ status, onConfirm, onCancel }) {
  const { title, description, confirm } = TEXTS[status]

  return (
    <ConfirmDialog id="save-dialog" title={title} description={description} onCancel={onCancel}>
      <Button onClick={onConfirm}>{confirm}</Button>
      <Button onClick={onCancel} variant="text">
        취소
      </Button>
    </ConfirmDialog>
  )
}
