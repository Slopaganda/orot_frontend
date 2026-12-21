// 결과 화면의 풀이 상태별 이름표와 안내
export const RESULT_STATUS = {
  DRAFT: {
    label: '작성 중',
    className: 'bg-blue-bg text-blue-ink',
    title: '아직 제출하지 않은 풀이예요',
    description: '제출한 뒤에 평가 결과를 볼 수 있어요.',
  },
  SUBMITTED: {
    label: '제출 완료',
    className: 'bg-gray-bg text-gray-ink',
    title: '평가를 기다리고 있어요',
    description: '문제가 마감되면 AI 1차 평가를 시작해요.',
  },
  EVALUATING: {
    label: 'AI 평가 중',
    className: 'bg-blue-bg text-blue-ink',
    title: 'AI가 답안을 평가하고 있어요',
    description: '평가가 끝나면 이 화면에서 결과를 볼 수 있어요.',
  },
  PASSED: {
    label: '기업 전달 완료',
    className: 'bg-green-bg text-green-ink',
    title: 'AI 1차 평가를 통과했어요',
    description: '답안이 익명 번호로 출제 기업에 전달됐어요.',
  },
  FAILED: {
    label: '1차 탈락',
    className: 'bg-red-bg text-red-ink',
    title: 'AI 1차 평가를 통과하지 못했어요',
    description: '답안은 출제 기업에 전달되지 않아요.',
  },
  EXPIRED: {
    label: '시간 초과',
    className: 'bg-gray-bg text-gray-ink',
    title: '제출 시간이 지났어요',
    description: '시간 안에 제출하지 않아 평가하지 않아요.',
  },
  CANCELED: {
    label: '취소함',
    className: 'bg-gray-bg text-gray-ink',
    title: '취소한 풀이예요',
    description: '취소한 풀이는 평가하지 않아요.',
  },
}

// 평가가 끝나 결과를 볼 수 있는 상태인지
export const isEvaluated = (status) => status === 'PASSED' || status === 'FAILED'
