// 문제 상태마다 보여 줄 글과 색
export const PROBLEM_STATUS = {
  OPEN: { label: '모집 중', style: 'bg-point-light text-point' },
  CLOSED: { label: '마감', style: 'bg-canvas text-muted' },
  HIDDEN: { label: '숨김', style: 'bg-error/10 text-error' },
  CANCELED: { label: '취소', style: 'bg-notice text-notice-ink' },
}
