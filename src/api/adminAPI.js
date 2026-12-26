import axiosInstance from '../axios/axiosInstance.js'

// 관리자 서버 호출. 아직 연결하지 않은 기능은 아래 임시 데이터를 돌려준다.
// TODO: ADMIN-004도 함수 안을 axiosInstance 호출로 바꾼다

// 서버처럼 잠깐 기다리게 해서 '불러오는 중' 화면을 확인할 수 있게 함
const wait = () => new Promise((resolve) => setTimeout(resolve, 300))

// GET: 인증 상태가 status인 기업 목록. 최근에 신청한 기업이 앞에 온다
export async function getAdminCompanies(status) {
  const { data } = await axiosInstance.get('/api/admin/companies', { params: { verifyStatus: status } })
  return data
}

// PATCH: 승인 or 반려. status는 'APPROVED' 또는 'REJECTED'
export async function processAdminCompany({ companyId, status, reason }) {
  const decision = status === 'APPROVED' ? 'APPROVE' : 'REJECT'
  const { data } = await axiosInstance.patch(`/api/admin/companies/${companyId}/verification`, { decision, reason })
  return data
}

// GET: 실패한 평가 목록. 최근에 등록한 작업이 앞에 온다
export async function getFailedEvaluations() {
  const { data } = await axiosInstance.get('/api/admin/evaluations/failed')
  return data
}

// POST: 실패한 평가를 다시 대기열에 넣기
export async function retryEvaluation(evaluationId) {
  await axiosInstance.post(`/api/admin/evaluations/${evaluationId}/retry`)
}

// GET: 연습 문제 전체 목록. 최근에 만든 문제가 앞에 온다
export async function getAdminPracticeProblems() {
  const { data } = await axiosInstance.get('/api/admin/practice-problems')
  return data
}

// GET: 연습 문제 하나 (평가 기준 포함)
export async function getAdminPracticeProblem(practiceProblemId) {
  const { data } = await axiosInstance.get(`/api/admin/practice-problems/${practiceProblemId}`)
  return data
}

// PUT: 연습 문제 저장. publish가 true면 공개까지 요청한다. 저장한 뒤의 문제를 돌려준다
export async function saveAdminPracticeProblem({ practiceProblemId, title, situation, requirement, publish }) {
  const body = { title, situation, requirement, publish }
  const { data } = await axiosInstance.put(`/api/admin/practice-problems/${practiceProblemId}`, body)
  return data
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
