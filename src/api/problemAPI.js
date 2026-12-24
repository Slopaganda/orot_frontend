import axiosInstance from '../axios/axiosInstance.js'

// ─────────── 기업 (출제·관리) ───────────

// POST: 문제 만들기. { problemId, updatedAt }을 돌려준다
export async function createProblem(body) {
  const { data } = await axiosInstance.post('/api/problems', body)
  return data
}

// PUT: 문제 수정하기. { problemId, updatedAt }을 돌려준다
export async function updateProblem(problemId, body) {
  const { data } = await axiosInstance.put(`/api/problems/${problemId}`, body)
  return data
}

// DELETE: 임시 저장 문제 삭제하기. 본문 없는 204를 돌려준다. 이미 삭제한 문제도 204다
export async function deleteProblem(problemId) {
  await axiosInstance.delete(`/api/problems/${problemId}`)
}

// POST: 문제 게시하기. body는 수정과 같고, 저장한 뒤 게시한다. { problemId, publishedAt }을 돌려준다
export async function publishProblem(problemId, body) {
  const { data } = await axiosInstance.post(`/api/problems/${problemId}/publish`, body)
  return data
}

// POST: 분야·태그 추천받기. { fieldNames, tags }를 돌려준다.
export async function analyzeProblem(body) {
  const { data } = await axiosInstance.post('/api/problems/analyze', body)
  return data
}

// GET: 출제 문제 불러오기. 내 기업의 문제 한 건을 돌려준다
export async function getMyProblem(problemId) {
  const { data } = await axiosInstance.get(`/api/problems/me/${problemId}`)
  return data
}

// GET: 출제 문제 목록 불러오기. { items, page, size, totalElements, totalPages }를 돌려준다
export async function getMyProblems(params) {
  const { data } = await axiosInstance.get('/api/problems/me', { params })
  return data
}

// ─────────── 참여자 (둘러보기·관심 문제) ───────────

// GET: 참여자용 문제 목록 불러오기. { items, page, size, totalElements, totalPages }를 돌려준다
export async function getProblems(params) {
  const { data } = await axiosInstance.get('/api/problems/user', { params })
  return data
}

// GET: 참여자용 문제 상세 불러오기. 참여자가 보는 문제 한 건을 돌려준다
export async function getProblem(problemId) {
  const { data } = await axiosInstance.get(`/api/problems/user/${problemId}`)
  return data
}

// PUT: 관심 문제 담기. 본문 없는 204를 돌려준다
export async function addBookmark(problemId) {
  await axiosInstance.put(`/api/problems/user/${problemId}/bookmark`)
}

// DELETE: 관심 문제 해제. 본문 없는 204를 돌려준다
export async function removeBookmark(problemId) {
  await axiosInstance.delete(`/api/problems/user/${problemId}/bookmark`)
}
