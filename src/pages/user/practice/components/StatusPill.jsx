import Badge from '../../../../components/ui/Badge.jsx'
import { SUBMISSION_STATUS } from '../../../../constants/practice.js'

// 풀이 상태 알약. '평가 오류'(채점 실패)와 '기준 미달'(점수 부족)은 문구와 색을 다르게 한다
// - status: EVALUATING, DONE, FAILED
// - passed: 채점이 끝났을 때 통과했는지
export default function StatusPill({ status, passed }) {
  const { text, tone } = getStatus(status, passed)

  return (
    <Badge tone={tone}>{text}</Badge>
  )
}

function getStatus(status, passed) {
  if (status === SUBMISSION_STATUS.EVALUATING) return { text: '채점 중', tone: 'notice' }
  if (status === SUBMISSION_STATUS.FAILED) return { text: '평가 오류', tone: 'error' }
  return passed ? { text: '통과', tone: 'success' } : { text: '기준 미달', tone: 'rust' }
}
