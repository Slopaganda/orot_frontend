import axiosInstance from './axiosInstance.js'

// 풀이 API. 조회·저장은 Date 헤더로 잰 서버 시각 차이(serverOffset)도 함께 돌려준다
function toServerOffset(response) {
  const serverTime = Date.parse(response.headers?.date ?? '')
  return Number.isNaN(serverTime) ? 0 : serverTime - Date.now()
}

export async function startSubmission(problemId) {
  const { data } = await axiosInstance.post('/api/submissions', { problemId })
  return data
}

export async function getSubmission(submissionId) {
  const response = await axiosInstance.get(`/api/submissions/${submissionId}`)
  return { submission: response.data, serverOffset: toServerOffset(response) }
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

export async function deleteAttachment(submissionId, attachmentId) {
  await axiosInstance.delete(`/api/submissions/${submissionId}/attachments/${attachmentId}`)
}
