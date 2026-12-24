import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { PATH } from '../../../../constants/paths.js'

// 평가 순서 안내. 한 줄이 한 단계다
const STEPS = `1. 이름·학교·나이 없이 익명 번호로 풀이를 내요.
2. 마감 뒤 AI가 기업이 정한 평가 기준으로 1차 평가를 해요.
3. 기업은 기준을 통과한 풀이를 보고, 마음에 들면 연락처를 요청해요.

연습 문제는 풀이를 내면 AI가 바로 채점해 줘요.`

// '어떻게 평가하나요?'를 누르면 뜨는 안내 창
export default function EvaluationGuideDialog({ onClose }) {
  return (
    <ConfirmDialog id="evaluation-guide-dialog" title="풀이는 이렇게 평가해요" description={STEPS} onCancel={onClose}>
      <Button as={Link} to={PATH.PRACTICE}>
        연습 문제 풀어 보기
      </Button>
      <Button variant="outline" onClick={onClose}>
        닫기
      </Button>
    </ConfirmDialog>
  )
}
