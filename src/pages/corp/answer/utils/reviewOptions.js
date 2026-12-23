// 목록의 상태 필터
export const REVIEW_FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'REVIEWABLE', label: '검토 가능' },
  { value: 'EVALUATING', label: 'AI 평가 중' },
]

export const SORT_OPTIONS = [
  { value: 'new', label: '최근 마감순' },
  { value: 'old', label: '오래된 마감순' },
  { value: 'pass', label: '통과 답안 많은 순' },
]
