import axiosInstance from '../axios/axiosInstance.js'

// 관리자 서버 호출. 백엔드 API가 만들어지기 전까지는 아래 임시 데이터를 돌려준다.
// TODO: ADMIN-001 ~ ADMIN-004 API가 나오면 함수 안을 axiosInstance 호출로 바꾼다

// 임시 데이터. 새로고침하면 처음 값으로 돌아간다.
let companies = [
  {
    companyId: 1,
    companyName: '기업명 G',
    businessNumber: '0000000001',
    email: 'manager@g.example',
    industry: 'IT 서비스',
    introduction: '기업이 인증 신청 때 작성한 소개글이 여기에 보여요.',
    imageUrl: null,
    verificationStatus: 'PENDING',
    requestedAt: '2026-12-15T14:20:00',
    adminId: null,
    processedAt: null,
    reason: null,
  },
  {
    companyId: 2,
    companyName: '기업명 H',
    businessNumber: '0000000002',
    email: 'hr@h.example',
    industry: '핀테크',
    introduction: '결제 서비스를 만드는 팀이에요.',
    imageUrl: null,
    verificationStatus: 'PENDING',
    requestedAt: '2026-12-15T10:05:00',
    adminId: null,
    processedAt: null,
    reason: null,
  },
  {
    companyId: 3,
    companyName: '기업명 A',
    businessNumber: '0000000011',
    email: 'dev@a.example',
    industry: '커머스',
    introduction: '온라인 상점을 운영해요.',
    imageUrl: null,
    verificationStatus: 'APPROVED',
    requestedAt: '2026-12-12T09:00:00',
    adminId: 1,
    processedAt: '2026-12-13T11:00:00',
    reason: null,
  },
]

// 서버처럼 잠깐 기다리게 해서 '불러오는 중' 화면을 확인할 수 있게 함
const wait = () => new Promise((resolve) => setTimeout(resolve, 300))

// 인증 상태가 status인 기업 목록. 최근에 신청한 기업이 앞에 온다
export async function getAdminCompanies(status) {
  await wait()
  return companies
    .filter((company) => company.verificationStatus === status)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
}

// 승인 or 반려. status는 'APPROVED' 또는 'REJECTED'
export async function processAdminCompany({ companyId, status, reason }) {
  await wait()
  const target = companies.find((company) => company.companyId === companyId)

  // 이미 처리된 기업이면 axios 오류와 같은 모양으로 던짐
  if (target?.verificationStatus !== 'PENDING') {
    throw { response: { data: { code: 'ALREADY_PROCESSED', message: '이미 처리된 기업이에요.' } } }
  }

  companies = companies.map((company) =>
    company.companyId === companyId
      ? {
          ...company,
          verificationStatus: status,
          reason: reason || null,
          adminId: 1,
          processedAt: new Date().toISOString(),
        }
      : company,
  )
}

// AI 평가 임시 데이터. 블라인드 규칙에 따라 참여자는 익명 번호만 둔다
let evaluations = [
  {
    evaluationId: 1182,
    problemId: 12,
    anonymousNo: 'A-2741',
    status: 'FAILED',
    retryCount: 2,
    createdAt: '2026-12-15T18:02:00',
  },
  {
    evaluationId: 1179,
    problemId: 12,
    anonymousNo: 'A-1093',
    status: 'FAILED',
    retryCount: 3,
    createdAt: '2026-12-15T18:01:00',
  },
  {
    evaluationId: 1175,
    problemId: 9,
    anonymousNo: 'A-5520',
    status: 'FAILED',
    retryCount: 1,
    createdAt: '2026-12-14T09:40:00',
  },
]

// 실패한 평가 목록. 최근에 등록한 작업이 앞에 온다
export async function getFailedEvaluations() {
  await wait()
  return evaluations
    .filter((evaluation) => evaluation.status === 'FAILED')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// 실패한 평가를 다시 대기열에 넣기
export async function retryEvaluation(evaluationId) {
  await wait()
  const target = evaluations.find((evaluation) => evaluation.evaluationId === evaluationId)

  // 이미 대기 중이면 중복 평가가 되므로 거절
  if (target?.status !== 'FAILED') {
    throw { response: { data: { code: 'NOT_FAILED', message: '실패한 평가만 다시 시도할 수 있어요.' } } }
  }

  evaluations = evaluations.map((evaluation) =>
    evaluation.evaluationId === evaluationId ? { ...evaluation, status: 'PENDING' } : evaluation,
  )
}

// 연습 문제의 평가 기준 예시. 배점 합계는 100점
const sampleCriteria = (baseId) => [
  {
    practiceCriteriaId: baseId + 1,
    itemType: 'FIND',
    item: '원인이 되는 설정값을 찾았는가',
    expectedValue: '45',
    conditions: null,
    maxScore: 30,
  },
  {
    practiceCriteriaId: baseId + 2,
    itemType: 'JUDGE',
    item: '원인 설명',
    expectedValue: null,
    conditions: ['설정값과 지연의 관계를 설명한다', '자료의 수치를 근거로 든다'],
    maxScore: 30,
  },
  {
    practiceCriteriaId: baseId + 3,
    itemType: 'JUDGE',
    item: '해결 방법 결정',
    expectedValue: null,
    conditions: ['바꿀 설정과 값을 정한다', '그렇게 정한 이유를 쓴다'],
    maxScore: 20,
  },
  {
    practiceCriteriaId: baseId + 4,
    itemType: 'JUDGE',
    item: '이후 계획',
    expectedValue: null,
    conditions: ['다시 생기지 않게 할 방법을 쓴다', '확인할 지표를 정한다'],
    maxScore: 20,
  },
]

// 연습 문제 임시 데이터에 공통으로 들어가는 값
const sampleProblem = (practiceProblemId) => ({
  practiceProblemId,
  situation: '■ 상황\n배포 시간이 늘어났어요.\n\n■ 자료 1. 설정\nhealthcheck.interval = 45',
  requirement: '원인을 찾고 해결 방법과 이후 계획을 작성해 주세요.',
  intent: '- 확인 간격이 길어 배포가 늦어진다 (자료: "healthcheck.interval = 45")',
  formula: '45 * 4 = 180',
  passScore: 60,
  criteria: sampleCriteria(practiceProblemId * 10),
})

let practiceProblems = [
  {
    ...sampleProblem(4),
    title: '배포 지연 원인 분석',
    fieldId: 5,
    fieldName: 'DevOps',
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 90,
    status: 'NEEDS_CHECK',
    checkReason: '계산식의 숫자 4가 문제 자료에 없습니다: 45 * 4 = 180',
    createdAt: '2026-12-16T10:00:00',
  },
  {
    ...sampleProblem(3),
    title: '토큰 관리',
    fieldId: 6,
    fieldName: '보안',
    difficulty: 'BEGINNER',
    estimatedMinutes: 60,
    status: 'NEEDS_CHECK',
    checkReason: '출제 의도의 단서가 문제 자료에 없습니다: "만료 시간 없음"',
    createdAt: '2026-12-15T10:00:00',
  },
  {
    ...sampleProblem(2),
    title: '이상치 처리',
    fieldId: 3,
    fieldName: '데이터',
    difficulty: 'ADVANCED',
    estimatedMinutes: 120,
    status: 'NEEDS_CHECK',
    checkReason: '계산식이 맞지 않습니다: 45 * 4 = 200 (왼쪽 180, 오른쪽 200)',
    createdAt: '2026-12-14T10:00:00',
  },
  {
    ...sampleProblem(1),
    title: '느린 조회 개선',
    fieldId: 1,
    fieldName: '백엔드',
    difficulty: 'INTERMEDIATE',
    estimatedMinutes: 90,
    status: 'PUBLISHED',
    checkReason: null,
    createdAt: '2026-12-13T10:00:00',
  },
]

// 연습 문제 전체 목록. 최근에 만든 문제가 앞에 온다
export async function getAdminPracticeProblems() {
  await wait()

  // 화면에서 값을 바꿔도 원본이 변하지 않게 복사해서 준다
  return structuredClone(practiceProblems).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// 없는 문제를 요청했을 때 axios의 404 오류와 같은 모양
const practiceNotFound = () => ({
  response: { status: 404, data: { code: 'PRACTICE_PROBLEM_NOT_FOUND', message: '연습 문제를 찾을 수 없습니다.' } },
})

// 연습 문제 하나
export async function getAdminPracticeProblem(practiceProblemId) {
  await wait()
  const target = practiceProblems.find((problem) => problem.practiceProblemId === practiceProblemId)
  if (!target) throw practiceNotFound()
  return structuredClone(target)
}

// 연습 문제 저장. publish가 true면 공개까지 한다
export async function saveAdminPracticeProblem({ practiceProblemId, title, situation, requirement, publish }) {
  await wait()
  if (!practiceProblems.some((problem) => problem.practiceProblemId === practiceProblemId)) throw practiceNotFound()

  practiceProblems = practiceProblems.map((problem) =>
    problem.practiceProblemId === practiceProblemId
      ? {
          ...problem,
          title: title.trim(),
          situation: situation.trim(),
          requirement: requirement.trim(),
          // 공개하면 확인 필요 이유를 지운다
          ...(publish && { status: 'PUBLISHED', checkReason: null }),
        }
      : problem,
  )
}

// 서버가 문제 하나를 만드는 데 쓰는 시간은 최대 20분이다. 서버가 먼저 답하도록 1분 더 기다린다
const GENERATE_TIMEOUT = 21 * 60 * 1000

// POST: AI로 연습 문제 만들기. { practiceProblemId, status, checkReason, attempts }를 돌려준다
export async function generateAdminPracticeProblem({ fieldId, difficulty }) {
  const { data } = await axiosInstance.post(
    '/api/admin/practice-problems/generate',
    { fieldId, difficulty },
    { timeout: GENERATE_TIMEOUT },
  )
  return data
}

// 처리할 수 없는 요청일 때 axios 오류와 같은 모양
const adminError = (code, message) => ({ response: { data: { code, message } } })

// 회원 임시 데이터. 관리자 계정은 관리 대상이 아니라서 넣지 않는다
// inactiveType: 비활성인 이유. 'WITHDRAWN'(본인 탈퇴) 또는 'ADMIN'(관리자 비활성화)
let members = [
  {
    memberId: 21,
    role: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-12-10T15:00:00',
    inactiveType: null,
    reason: null,
    adminId: null,
    processedAt: null,
  },
  {
    memberId: 22,
    role: 'COMPANY',
    status: 'ACTIVE',
    createdAt: '2026-12-10T11:00:00',
    inactiveType: null,
    reason: null,
    adminId: null,
    processedAt: null,
  },
  {
    memberId: 18,
    role: 'USER',
    status: 'INACTIVE',
    createdAt: '2026-12-07T09:00:00',
    inactiveType: 'ADMIN',
    reason: '다른 사람의 풀이를 반복해서 제출',
    adminId: 1,
    processedAt: '2026-12-12T10:00:00',
  },
  {
    memberId: 15,
    role: 'USER',
    status: 'INACTIVE',
    createdAt: '2026-12-05T09:00:00',
    inactiveType: 'WITHDRAWN',
    reason: null,
    adminId: null,
    processedAt: null,
  },
]

// 회원 전체 목록. 최근에 가입한 회원이 앞에 온다
export async function getAdminMembers() {
  await wait()
  return [...members].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// 회원 활성화·비활성화. status는 'ACTIVE' 또는 'INACTIVE'
export async function changeAdminMemberStatus({ memberId, status, reason }) {
  await wait()
  const target = members.find((member) => member.memberId === memberId)

  if (!target) throw adminError('MEMBER_NOT_FOUND', '회원을 찾을 수 없어요.')
  if (target.inactiveType === 'WITHDRAWN') throw adminError('WITHDRAWN_MEMBER', '탈퇴한 계정은 바꿀 수 없어요.')
  if (target.status === status) throw adminError('ALREADY_PROCESSED', '이미 처리된 회원이에요.')
  if (!reason?.trim()) throw adminError('REASON_REQUIRED', '사유를 입력해 주세요.')

  members = members.map((member) =>
    member.memberId === memberId
      ? {
          ...member,
          status,
          inactiveType: status === 'INACTIVE' ? 'ADMIN' : null,
          reason: reason.trim(),
          adminId: 1,
          processedAt: new Date().toISOString(),
        }
      : member,
  )
}

// 실무 문제 임시 데이터. 임시 저장(DRAFT) 문제는 게시 전이라 넣지 않는다
// previousStatus: 숨기기 전 상태. 숨김을 해제할 때 쓴다
let problems = [
  {
    problemId: 204,
    title: '결제 장애 대응',
    companyName: '기업명 A',
    status: 'OPEN',
    deadlineAt: '2026-12-31T18:00:00',
    previousStatus: null,
    reason: null,
    adminId: null,
    processedAt: null,
  },
  {
    problemId: 198,
    title: '로그 수집 개선',
    companyName: '기업명 C',
    status: 'CLOSED',
    deadlineAt: '2026-12-12T18:00:00',
    previousStatus: null,
    reason: null,
    adminId: null,
    processedAt: null,
  },
  {
    problemId: 190,
    title: '부적절한 제목의 문제',
    companyName: '기업명 B',
    status: 'HIDDEN',
    deadlineAt: '2026-12-09T18:00:00',
    previousStatus: 'OPEN',
    reason: '제목에 부적절한 표현이 있음',
    adminId: 1,
    processedAt: '2026-12-08T10:00:00',
  },
  {
    problemId: 185,
    title: '배치 작업 최적화',
    companyName: '기업명 A',
    status: 'CANCELED',
    deadlineAt: '2026-12-08T18:00:00',
    previousStatus: null,
    reason: null,
    adminId: null,
    processedAt: null,
  },
]

// 실무 문제 전체 목록. 번호가 큰(최근) 문제가 앞에 온다
export async function getAdminProblems() {
  await wait()
  return [...problems].sort((a, b) => b.problemId - a.problemId)
}

// 숨김을 해제하면 돌아갈 상태. 모집 중이었어도 마감일이 지났으면 마감
const restoredStatus = ({ previousStatus, deadlineAt }) =>
  previousStatus === 'OPEN' && new Date(deadlineAt) <= new Date() ? 'CLOSED' : previousStatus

// 문제 숨김·숨김 해제. hidden이 true면 숨긴다
export async function changeAdminProblemHidden({ problemId, hidden, reason }) {
  await wait()
  const target = problems.find((problem) => problem.problemId === problemId)

  if (!target) throw adminError('PROBLEM_NOT_FOUND', '문제를 찾을 수 없어요.')
  if (target.status === 'CANCELED') throw adminError('CANCELED_PROBLEM', '취소된 문제는 바꿀 수 없어요.')
  if ((target.status === 'HIDDEN') === hidden) throw adminError('ALREADY_PROCESSED', '이미 처리된 문제예요.')
  if (!reason?.trim()) throw adminError('REASON_REQUIRED', '사유를 입력해 주세요.')

  problems = problems.map((problem) =>
    problem.problemId === problemId
      ? {
          ...problem,
          status: hidden ? 'HIDDEN' : restoredStatus(problem),
          previousStatus: hidden ? problem.status : null,
          reason: reason.trim(),
          adminId: 1,
          processedAt: new Date().toISOString(),
        }
      : problem,
  )
}
