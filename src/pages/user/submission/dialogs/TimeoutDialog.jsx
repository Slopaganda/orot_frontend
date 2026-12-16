import { useNavigate } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { PATH } from '../../../../constants/paths.js'

// 시간 초과 창. 자동 제출은 하지 않는다
export default function TimeoutDialog({ timeLimitMinutes, onClose }) {
  const navigate = useNavigate()
  const reason = timeLimitMinutes ? `제한 시간 ${timeLimitMinutes}분 안에` : '제출 마감 시각까지'

  return (
    <ConfirmDialog
      id="timeout-dialog"
      title="제출 시간이 끝났어요"
      description={`${reason} 제출하지 않아 시간 초과로 처리됐어요.\nAI 평가와 기업 전달 대상에서 빠져요.`}
      onCancel={onClose}
    >
      <div className="mt-2 flex gap-2">
        <Button variant="outline" onClick={onClose} className="flex-1">
          쓴 내용 보기
        </Button>
        <Button onClick={() => navigate(PATH.PROBLEMS)} className="flex-1">
          문제 목록
        </Button>
      </div>
    </ConfirmDialog>
  )
}
