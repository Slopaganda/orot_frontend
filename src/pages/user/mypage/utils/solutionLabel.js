// 풀이 내역에서 쓰는 이름표

// 목록 위의 종류 탭. value는 서버의 type 값이고, 전체는 보내지 않는다
export const SOLUTION_TABS = [
  { value: null, label: '전체' },
  { value: 'COMPANY', label: '실무 문제' },
  { value: 'PRACTICE', label: '연습 문제' },
]

// 난이도 (백엔드 Difficulty)
export const DIFFICULTY_LABEL = {
  BEGINNER: '초급',
  INTERMEDIATE: '중급',
  ADVANCED: '고급',
}

// 상태 알약의 색
const TONES = {
  success: 'bg-success/10 text-success',
  error: 'bg-error/10 text-error',
  point: 'bg-point-light text-point',
  muted: 'bg-muted/10 text-muted',
}

// 실무 풀이 상태 (SUB-003과 같은 이름)
const COMPANY_STATUS = {
  DRAFT: { label: '작성 중', tone: 'point' },
  SUBMITTED: { label: '제출 완료', tone: 'muted' },
  EVALUATING: { label: 'AI 평가 중', tone: 'point' },
  FAILED: { label: '1차 탈락', tone: 'error' },
  PASSED: { label: '기업 전달 완료', tone: 'success' },
  EXPIRED: { label: '시간 초과', tone: 'muted' },
}

// 한 줄의 상태 알약 { label, className }을 만든다
// - 실무: 작성 중인데 마감이 지났으면(expired) 시간 초과로 보여 준다
// - 연습: 채점이 끝났으면(DONE) 통과·미통과로 나눠 보여 준다
export function getStatusPill(item) {
  let pill
  if (item.type === 'COMPANY') {
    pill = item.status === 'DRAFT' && item.expired ? COMPANY_STATUS.EXPIRED : COMPANY_STATUS[item.status]
  } else if (item.status === 'DONE') {
    pill = item.passed ? { label: '통과', tone: 'success' } : { label: '미통과', tone: 'error' }
  } else if (item.status === 'EVALUATING') {
    pill = { label: '채점 중', tone: 'point' }
  } else if (item.status === 'FAILED') {
    pill = { label: '채점 실패', tone: 'muted' }
  }

  // 모르는 상태가 오면 서버 값을 그대로 회색으로 보여 준다
  const { label, tone } = pill ?? { label: item.status, tone: 'muted' }
  return { label, className: TONES[tone] }
}
