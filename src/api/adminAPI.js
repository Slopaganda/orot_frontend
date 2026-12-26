import axiosInstance from '../axios/axiosInstance.js'

// 관리자 서버 호출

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

// GET: 회원 목록. { items, page, size, totalElements, totalPages }. page는 1부터
// status를 주지 않으면 탈퇴(INACTIVE) 계정은 빠진다
export async function getAdminMembers(params) {
  const { data } = await axiosInstance.get('/api/admin/members', { params })
  return data
}

// PATCH: 회원 활성화·비활성화. status는 'ACTIVE' 또는 'SUSPENDED'
export async function changeAdminMemberStatus({ memberId, status, reason }) {
  const { data } = await axiosInstance.patch(`/api/admin/members/${memberId}/status`, { status, reason })
  return data
}

// GET: 게시한 적이 있는 실무 문제 목록. 모양은 회원 목록과 같다
export async function getAdminProblems(params) {
  const { data } = await axiosInstance.get('/api/admin/problems', { params })
  return data
}

// PATCH: 문제 숨김·해제. 서버는 보이는지(visible)를 받는다
export async function changeAdminProblemHidden({ problemId, hidden, reason }) {
  const body = { visible: !hidden, reason }
  const { data } = await axiosInstance.patch(`/api/admin/problems/${problemId}/visibility`, body)
  return data
}
