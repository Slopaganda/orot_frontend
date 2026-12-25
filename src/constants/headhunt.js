// 포지션 제안(헤드헌팅) 화면에서 쓰는 고정값. value는 백엔드 값과 철자가 같아야 한다

// 제안 상태
export const OFFER_STATUS = {
  PENDING: { label: '답변 대기', tone: 'notice' },
  ACCEPTED: { label: '수락', tone: 'success' },
  REJECTED: { label: '거절', tone: 'error' },
  CANCELED: { label: '취소', tone: 'gray' },
  EXPIRED: { label: '만료', tone: 'gray' },
}

// 받은 제안과 보낸 제안 목록의 상태 칩. value가 빈 글자면 거르지 않는다
export const OFFER_STATUS_OPTIONS = [
  { label: '전체', value: '' },
  ...Object.entries(OFFER_STATUS).map(([value, { label }]) => ({ label, value })),
]

// 고용 형태
export const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: '정규직' },
  { value: 'CONTRACT', label: '계약직' },
  { value: 'INTERN', label: '인턴' },
  { value: 'FREELANCE', label: '프리랜서' },
]

export const EMPLOYMENT_TYPE_LABEL = Object.fromEntries(EMPLOYMENT_TYPES.map(({ value, label }) => [value, label]))

// 풀이 종류
export const SOLUTION_TYPE_LABEL = {
  PRACTICE: '연습 문제',
  SUBMISSION: '공개 실무',
}

// 풀이 숨기기 목록의 종류 칩. 공개 실무를 먼저 보여 준다
export const SOLUTION_TYPE_OPTIONS = [
  { label: '전체', value: '' },
  ...['SUBMISSION', 'PRACTICE'].map((value) => ({ label: SOLUTION_TYPE_LABEL[value], value })),
]

// 인재 목록의 정렬
export const TALENT_SORT_OPTIONS = [
  { value: 'RECENT', label: '최근 통과순' },
  { value: 'PRACTICE_COUNT', label: '연습 통과 많은 순' },
  { value: 'SUBMISSION_COUNT', label: '실무 통과 많은 순' },
  { value: 'AVERAGE_SCORE', label: '평균 점수 높은 순' },
]
