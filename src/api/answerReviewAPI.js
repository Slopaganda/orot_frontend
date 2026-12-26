import axiosInstance from '../axios/axiosInstance.js'
import { rethrowBlobError } from '../utils/download.js'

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

// GET: 관심 풀이 모아 보기. { items, page, size, totalElements, totalPages }를 돌려준다
export async function getFavoriteSubmissions(params) {
  const { data } = await axiosInstance.get('/api/answer-reviews/favorites', { params })
  return data
}

// PUT: 통과 답안을 관심 풀이에 담기. 이미 담았어도 성공한다
export async function addFavoriteSubmission(problemId, submissionId) {
  await axiosInstance.put(`/api/answer-reviews/${problemId}/submissions/${submissionId}/favorite`)
}

// DELETE: 관심 풀이에서 빼기. 담지 않았어도 성공한다
export async function removeFavoriteSubmission(problemId, submissionId) {
  await axiosInstance.delete(`/api/answer-reviews/${problemId}/submissions/${submissionId}/favorite`)
}

// GET: 통과 답안 한 건의 AI 평가 상세
export async function getReviewEvaluation(problemId, submissionId) {
  const { data } = await axiosInstance.get(`/api/problems/me/${problemId}/submissions/${submissionId}/evaluation`)
  return data
}

// GET: 통과 답안의 첨부 파일 받기. 파일 내용(Blob)을 돌려준다
export async function downloadReviewAttachment(problemId, submissionId, attachmentId) {
  const { data } = await axiosInstance
    .get(`/api/answer-reviews/${problemId}/submissions/${submissionId}/attachments/${attachmentId}`, {
      responseType: 'blob',
    })
    .catch(rethrowBlobError)
  return data
}

// POST: 연락처 요청. 요청 결과(contact)를 돌려준다
export async function requestContact(problemId, submissionId) {
  const { data } = await axiosInstance.post(
    `/api/answer-reviews/${problemId}/submissions/${submissionId}/contact-request`,
  )
  return data
}
