import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { useDeleteProblem } from '../../../../hooks/useProblems.js'
import { errorCode } from '../../../../utils/apiError.js'

// 삭제하지 못했을 때 code별 안내. 그 밖의 오류는 아래 기본 문구를 쓴다
const ERROR_MESSAGES = {
  PROBLEM_NOT_FOUND: '이미 삭제됐거나 찾을 수 없는 문제예요. 목록을 새로 불러왔어요.',
  PROBLEM_NOT_EDITABLE: '게시한 문제는 삭제할 수 없어요.',
}
const DEFAULT_ERROR = '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.'

// 임시 저장 문제를 삭제하기 전에 묻는 확인 창
// problem은 지울 문제, onClose는 창을 닫을 때, onDeleted는 삭제가 끝났을 때 실행한다
export default function DeleteProblemDialog({ problem, onClose, onDeleted }) {
  const deleteProblem = useDeleteProblem()
  // 삭제하지 못했을 때 창 안에 보여 줄 안내. 없으면 null
  const [error, setError] = useState(null)

  const handleDelete = async () => {
    setError(null)
    try {
      await deleteProblem.mutateAsync(problem.problemId)
      onDeleted()
      onClose()
    } catch (e) {
      setError(ERROR_MESSAGES[errorCode(e)] ?? DEFAULT_ERROR)
    }
  }

  return (
    <ConfirmDialog
      id="delete-problem-dialog"
      title="이 임시 저장 문제를 삭제할까요?"
      description={`'${problem.title || '제목 없는 문제'}'\n삭제한 문제는 되돌릴 수 없어요.`}
      // 삭제하는 동안에는 창을 닫지 못하게 한다
      dismissible={!deleteProblem.isPending}
      onCancel={onClose}
    >
      {error && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error">
          {error}
        </p>
      )}

      <Button onClick={handleDelete} disabled={deleteProblem.isPending}>
        {deleteProblem.isPending ? '삭제하는 중...' : '삭제하기'}
      </Button>
      <Button variant="outline" onClick={onClose} disabled={deleteProblem.isPending}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
