import { SUBMISSION_STATUS } from '../../../../constants/practice.js'

// 알약 색 목록
const TONES = {
  success: 'bg-success/10 text-success',
  fail: 'bg-rust/10 text-rust',
  wait: 'bg-point-bg text-point-ink',
  error: 'bg-error/10 text-error',
}

// 풀이 상태 알약. '평가 오류'(채점 실패)와 '기준 미달'(점수 부족)은 문구와 색을 다르게 한다
// - status: EVALUATING, DONE, FAILED
// - passed: 채점이 끝났을 때 통과했는지
export default function StatusPill({ status, passed }) {
  const { text, tone } = getStatus(status, passed)

  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${TONES[tone]}`}>
      {text}
    </span>
  )
}

function getStatus(status, passed) {
  if (status === SUBMISSION_STATUS.EVALUATING) return { text: '채점 중', tone: 'wait' }
  if (status === SUBMISSION_STATUS.FAILED) return { text: '평가 오류', tone: 'error' }
  return passed ? { text: '통과', tone: 'success' } : { text: '기준 미달', tone: 'fail' }
}
