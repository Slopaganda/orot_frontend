import axiosInstance from '../axios/axiosInstance.js'
import { rethrowBlobError } from '../utils/download.js'

// 풀이 API. 조회·저장은 Date 헤더로 잰 서버 시각 차이(serverOffset, 헤더가 없으면 null)도 함께 돌려준다
function toServerOffset(response) {
  const serverTime = Date.parse(response.headers?.date ?? '')
  return Number.isNaN(serverTime) ? null : serverTime - Date.now()
}

const saveQueues = new Map()

export function queueSave(submissionId, task) {
  const key = String(submissionId)
  const run = (saveQueues.get(key) ?? Promise.resolve()).catch(() => {}).then(task)
  saveQueues.set(key, run)
  run
    .finally(() => {
      if (saveQueues.get(key) === run) saveQueues.delete(key)
    })
    .catch(() => {})
  return run
}

async function waitForSaves(submissionId) {
  const key = String(submissionId)
  while (saveQueues.has(key)) await saveQueues.get(key).catch(() => {})
}

export async function startSubmission(problemId) {
  const { data } = await axiosInstance.post('/api/submissions', { problemId })
  return data
}

export async function getSubmission(submissionId) {
  await waitForSaves(submissionId)
  const response = await axiosInstance.get(`/api/submissions/${submissionId}`)
  return { submission: response.data, serverOffset: toServerOffset(response) }
}

// GET: 풀이 결과 화면의 상세. 비공개 문제면 situation, requirement, content가 null이다
export async function getSubmissionDetail(submissionId) {
  const { data } = await axiosInstance.get(`/api/submissions/${submissionId}/detail`)
  return data
}

// GET: 내 풀이의 AI 평가 결과
export async function getSubmissionEvaluation(submissionId) {
  const { data } = await axiosInstance.get(`/api/submissions/${submissionId}/evaluation`)
  return data
}

// GET: 내 풀이 목록 불러오기. status를 주면 그 상태만, 없으면 전부. keyword(문제 제목·기업 이름)와 field(분야 이름)로도 거른다.
// 최근에 만든 순서로 { items, page, size, totalElements, totalPages, serverOffset }을 돌려준다
export async function getMySubmissions({ problemId, status, keyword, field, page = 0, size = 20 } = {}) {
  const response = await axiosInstance.get('/api/submissions', {
    params: { problemId, status, keyword, field, page, size },
  })
  return { ...response.data, serverOffset: toServerOffset(response) }
}

const SAVE_TIMEOUT = 15_000

export async function saveSubmission(submissionId, body) {
  const signal = AbortSignal.timeout(SAVE_TIMEOUT)
  const timeout = new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  })
  const request = axiosInstance.patch(`/api/submissions/${submissionId}`, body, { signal })
  const response = await Promise.race([request, timeout])
  return { saved: response.data, serverOffset: toServerOffset(response) }
}

export async function submitSubmission(submissionId, body) {
  const { data } = await axiosInstance.post(`/api/submissions/${submissionId}/submit`, body)
  return data
}

export async function cancelSubmission(submissionId) {
  await axiosInstance.delete(`/api/submissions/${submissionId}`)
}

export async function checkPrivacy(body) {
  const { data } = await axiosInstance.post('/api/privacy-checks', body)
  return data
}

export async function uploadAttachment(submissionId, file, { onProgress, signal } = {}) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await axiosInstance.post(`/api/submissions/${submissionId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    signal,
    onUploadProgress: (event) => {
      if (event.total) onProgress?.(Math.round((event.loaded / event.total) * 100))
    },
  })
  return data
}

// GET: 내 풀이의 첨부 파일 받기. 파일 내용(Blob)을 돌려준다
export async function downloadAttachment(submissionId, attachmentId) {
  const { data } = await axiosInstance
    .get(`/api/submissions/${submissionId}/attachments/${attachmentId}`, { responseType: 'blob' })
    .catch(rethrowBlobError)
  return data
}

export async function deleteAttachment(submissionId, attachmentId) {
  await axiosInstance.delete(`/api/submissions/${submissionId}/attachments/${attachmentId}`)
}
