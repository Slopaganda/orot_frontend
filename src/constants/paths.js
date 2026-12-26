// 경로 상수 모음
export const PATH = {
  // 랜딩
  LANDING: '/landing',

  // 구직자 메인
  HOME: '/',
  // 구직자 로그인
  LOGIN: '/login',
  // 구직자 회원가입
  SIGNUP: '/signup',
  // 처음 간편 로그인한 구직자의 가입. 백엔드가 이 주소로 보낸다
  SOCIAL_SIGNUP: '/signup/social',
  // 구직자 비밀번호 재설정 메일 요청
  FORGOT_PASSWORD: '/forgot-password',
  // 비밀번호 재설정. 메일 링크가 token을 붙여 연다 (백엔드 PASSWORD_RESET_LINK_BASE_URL과 같아야 한다)
  RESET_PASSWORD: '/reset-password',
  // 마이페이지
  MYPAGE: '/mypage',
  // 실무 문제 목록
  PROBLEMS: '/problems',
  // 연습 문제 시작
  PRACTICE: '/practice',
  // 챗봇 크게 보기
  CHAT: '/chat',
  // 내 마을
  VILLAGE: '/village',

  // 기업 메인
  CORP_HOME: '/corp',
  // 기업 로그인
  CORP_LOGIN: '/corp/login',
  // 기업 회원가입
  CORP_SIGNUP: '/corp/signup',
  // 기업 비밀번호 재설정 메일 요청·변경
  CORP_FORGOT_PASSWORD: '/corp/forgot-password',
  CORP_RESET_PASSWORD: '/corp/reset-password',
  // 기업 정보
  CORP_INFO: '/corp/info',
  // 문제 출제 소개
  CORP_PROBLEM: '/corp/problem',
  // 새 문제 출제
  CORP_PROBLEM_NEW: '/corp/problem/new',
  // 답안 검토 목록
  CORP_ANSWER: '/corp/answer',
  // 관심 풀이 (답안 검토에서 담은 답안)
  CORP_FAVORITE: '/corp/favorites',
  // 포지션 제안 인재 목록
  CORP_TALENT: '/corp/talent',
  // 보낸 포지션 제안
  CORP_TALENT_OFFERS: '/corp/talent/offers',

  // 관리자 첫 주소. 기업 승인 화면으로 넘어간다.
  ADMIN_HOME: '/admin',
  // 관리자 로그인
  ADMIN_LOGIN: '/admin/login',
  // 기업 승인
  ADMIN_COMPANIES: '/admin/companies',
  // 실패한 AI 평가
  ADMIN_EVALUATIONS: '/admin/evaluations',
  // 연습 문제 관리
  ADMIN_PRACTICE: '/admin/practice-problems',
  // 회원 관리
  ADMIN_MEMBERS: '/admin/members',
  // 신고 관리
  ADMIN_REPORTS: '/admin/reports',
  // 서비스 통계
  ADMIN_STATS: '/admin/stats',
}

// 값이 들어가는 주소는 함수로 만든다

// 실무 문제 상세
export const problemDetailPath = (problemId) => `/problems/${problemId}`

// 연습 문제 풀이
export const practiceProblemPath = (practiceProblemId) => `/practice/problems/${practiceProblemId}`

// 연습 문제 풀이 결과
export const practiceResultPath = (practiceSubmissionId) => `/practice/submissions/${practiceSubmissionId}`

// 문제 출제 화면의 채점 기준 단계
export const corpProblemRubricPath = (problemId) => `/corp/problem/${problemId}?step=rubric`

// 임시 저장한 문제 이어 쓰기 (문제 출제 화면의 첫 단계)
export const corpProblemEditPath = (problemId) => `/corp/problem/${problemId}`

// 모집 중·마감 문제 상세 (기업이 보는 화면)
export const corpProblemDetailPath = (problemId) => `/corp/problem/${problemId}/view`

// 상태별 출제 문제 전체 목록. status는 주소에 쓰는 소문자 이름('draft', 'open', 'closed')
export const corpProblemStatusPath = (status) => `/corp/problem/list/${status}`

// 답안 검토 문제 상세. submissionId가 있으면 그 답안을 연다
export const corpAnswerPath = (problemId, submissionId) =>
  `/corp/answer/${problemId}${submissionId ? `?submission=${submissionId}` : ''}`

// 마이페이지 받은 제안 상세
export const receivedOfferPath = (offerId) => `/mypage?tab=offers&offer=${offerId}`

// 포지션 제안 인재 상세
export const corpTalentPath = (userId) => `/corp/talent/${userId}`

// 실무 풀이 작성
export const submissionSolvePath = (submissionId) => `/submissions/${submissionId}/solve`

// 실무 풀이 결과
export const submissionResultPath = (submissionId) => `/submissions/${submissionId}`

// 관리자 연습 문제 검토·수정
export const adminPracticeProblemPath = (practiceProblemId) => `/admin/practice-problems/${practiceProblemId}`
