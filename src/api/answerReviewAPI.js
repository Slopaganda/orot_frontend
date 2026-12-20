import axiosInstance from '../axios/axiosInstance.js'

// GET: 답안 검토 목록. { summary, counts, items, page, size, totalElements, totalPages }를 돌려준다
export async function getAnswerReviews(params) {
  const { data } = await axiosInstance.get('/api/answer-reviews', { params })
  return data
}

// GET: 답안 검토 문제 상세. { problem, passedSubmissions }를 돌려준다
export async function getAnswerReview(problemId) {
  const { data } = await axiosInstance.get(`/api/answer-reviews/${problemId}`)
  return data
}

// GET: 통과 답안 한 건의 원문, AI 사용 내역, 첨부, 연락처 상태
export async function getReviewSubmission(problemId, submissionId) {
  const { data } = await axiosInstance.get(`/api/answer-reviews/${problemId}/submissions/${submissionId}`)
  return data
}

// GET: 통과 답안 한 건의 AI 평가 상세
export async function getReviewEvaluation(problemId, submissionId) {
  const { data } = await axiosInstance.get(`/api/problems/me/${problemId}/submissions/${submissionId}/evaluation`)
  return data
}

// POST: 연락처 요청. 요청 결과(contact)를 돌려준다
export async function requestContact(problemId, submissionId) {
  const { data } = await axiosInstance.post(
    `/api/answer-reviews/${problemId}/submissions/${submissionId}/contact-request`,
  )
  return data
}
