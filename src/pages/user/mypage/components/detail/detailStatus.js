// 결과 화면의 풀이 상태별 이름표. tab은 그 풀이가 속한 마이페이지 왼쪽 메뉴, label은 이름표 글자, tone은 이름표(Badge)의 색
export const RESULT_STATUS = {
  DRAFT: {
    tab: 'draft',
    label: '작성 중',
    tone: 'blue',
  },
  SUBMITTED: {
    tab: 'submitted',
    label: '제출 완료',
    tone: 'gray',
  },
  EVALUATING: {
    tab: 'waiting',
    label: 'AI 평가 중',
    tone: 'blue',
  },
  PASSED: {
    tab: 'evaluated',
    label: '기업에 풀이 전달',
    tone: 'success',
  },
  FAILED: {
    tab: 'evaluated',
    label: 'AI 1차 평가 탈락',
    tone: 'error',
  },
  EXPIRED: {
    tab: 'draft',
    label: '시간 초과',
    tone: 'gray',
  },
  CANCELED: {
    tab: 'draft',
    label: '취소함',
    tone: 'gray',
  },
}

// 평가가 끝나 결과를 볼 수 있는 상태인지
export const isEvaluated = (status) => status === 'PASSED' || status === 'FAILED'
