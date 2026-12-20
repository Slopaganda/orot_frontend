import { useNavigate } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { PATH, submissionResultPath } from '../../../../constants/paths.js'

// 제출 완료 창. 익명 번호를 보여 주고, 풀이 결과 화면으로 갈 수 있다
export default function DoneDialog({ submissionId, anonymousNo, problemDeadline, onClose }) {
  const navigate = useNavigate()

  return (
    <ConfirmDialog
      id="done-dialog"
      title="제출했어요"
      description={`문제 마감(${problemDeadline}) 뒤에 AI 1차 평가를 해요.\n결과가 나오면 알림으로 알려 드릴게요.`}
      onCancel={onClose}
    >
      <div className="rounded-2xl bg-point-light p-[18px] text-center ring-1 ring-point-line ring-inset">
        <p className="text-xs font-bold text-muted">이번 제출의 익명 번호</p>
        <p className="mt-1.5 text-[34px] leading-none font-extrabold text-point tabular-nums">{anonymousNo}</p>
      </div>

      <Button onClick={() => navigate(submissionResultPath(submissionId))} className="mt-2">
        제출한 풀이 보기
      </Button>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onClose} className="flex-1">
          닫기
        </Button>
        <Button variant="outline" onClick={() => navigate(PATH.PROBLEMS)} className="flex-1">
          문제 목록
        </Button>
      </div>
    </ConfirmDialog>
  )
}
