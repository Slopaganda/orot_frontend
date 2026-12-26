import { useChangeProblemHidden } from '../../../../hooks/useAdmin.js'
import ReasonDialog from './ReasonDialog.jsx'

// 문제 숨김·숨김 해제 확인 창. 지금 상태의 반대로 바꾼다
export default function ProblemStatusDialog({ problem, onClose }) {
  const change = useChangeProblemHidden()
  const hide = problem.status !== 'HIDDEN'

  return (
    <ReasonDialog
      title={hide ? `문제 #${problem.problemId} 숨김 처리할까요?` : `문제 #${problem.problemId} 숨김을 해제할까요?`}
      description={hide ? '참여자에게 이 문제가 보이지 않아요.' : '마감일이 남았으면 모집 중, 지났으면 마감이 돼요.'}
      confirmText={hide ? '숨김' : '숨김 해제'}
      isPending={change.isPending}
      error={change.error}
      onConfirm={(reason) =>
        change.mutate({ problemId: problem.problemId, hidden: hide, reason }, { onSuccess: onClose })
      }
      onClose={onClose}
    />
  )
}
