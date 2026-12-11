import axiosInstance from './axiosInstance.js'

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

// POST: 문제 게시하기. body는 수정과 같고, 저장한 뒤 게시한다. { problemId, publishedAt }을 돌려준다
export async function publishProblem(problemId, body) {
  const { data } = await axiosInstance.post(`/api/problems/${problemId}/publish`, body)
  return data
}

// GET: 문제 불러오기. 내 기업의 문제 한 건을 돌려준다
export async function getMyProblem(problemId) {
  const { data } = await axiosInstance.get(`/api/problems/me/${problemId}`)
  return data
}
