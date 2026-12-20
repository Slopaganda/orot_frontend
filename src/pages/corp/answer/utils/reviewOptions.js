// 목록의 상태 필터. countKey는 서버 응답 counts의 이름이다
export const REVIEW_FILTERS = [
  { value: 'ALL', label: '전체', countKey: 'all' },
  { value: 'REVIEWABLE', label: '검토 가능', countKey: 'reviewable' },
  { value: 'EVALUATING', label: 'AI 평가 중', countKey: 'evaluating' },
]

export const SORT_OPTIONS = [
  { value: 'new', label: '최근 마감순' },
  { value: 'old', label: '오래된 마감순' },
  { value: 'pass', label: '통과 답안 많은 순' },
  { value: 'left', label: '연락 안 한 답안 많은 순' },
]
