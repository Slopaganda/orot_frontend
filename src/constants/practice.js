// AI 연습 문제 화면에서 쓰는 고정값

// 분야. id는 백엔드 tbl_field에 처음 넣는 순서(infra/sql/02_problem_schema.sql)를 따른다
// 분야 목록 API가 생기면 그 응답으로 바꾼다
// 칩에 보이는 순서는 실무 문제의 분야(constants/fields.js)와 같게 DevOps를 AI보다 앞에 둔다. id는 순서와 상관없다
export const PRACTICE_FIELDS = [
  { id: 1, name: '백엔드' },
  { id: 2, name: '프론트엔드' },
  { id: 3, name: '데이터' },
  { id: 5, name: 'DevOps' },
  { id: 4, name: 'AI' },
  { id: 6, name: '보안' },
]

// 난이도. value는 백엔드 Difficulty 값과 철자가 같아야 한다
// point는 그 난이도의 문제를 처음 통과하면 받는 마을 포인트. 백엔드 Difficulty의 point와 같아야 한다
export const DIFFICULTIES = [
  { value: 'BEGINNER', label: '초급', point: 10 },
  { value: 'INTERMEDIATE', label: '중급', point: 20 },
  { value: 'ADVANCED', label: '고급', point: 30 },
]

export const DIFFICULTY_LABEL = Object.fromEntries(DIFFICULTIES.map(({ value, label }) => [value, label]))

// 평가 기준 항목의 종류. FIND는 답안에서 정답 값을 찾는 항목, JUDGE는 조건을 하나씩 판단하는 항목
export const CRITERIA_TYPE_LABEL = {
  FIND: '정답 찾기',
  JUDGE: '조건 판단',
}

// 항목별 판정
export const VERDICT_LABEL = {
  MET: '충족',
  PARTIAL: '일부 충족',
  NONE: '미충족',
}

// 채점 상태 (백엔드 PracticeSubmissionStatus)
export const SUBMISSION_STATUS = {
  EVALUATING: 'EVALUATING',
  DONE: 'DONE',
  FAILED: 'FAILED',
}

// 연습 기록의 통과 여부 탭. value는 '' (전체), true (통과), false (미달), 'error' (평가 오류)
export const PASSED_TABS = [
  { label: '전체', value: '' },
  { label: '통과', value: true },
  { label: '미달', value: false },
  { label: '오류', value: 'error' },
]
