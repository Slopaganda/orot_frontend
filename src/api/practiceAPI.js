import axiosInstance from '../axios/axiosInstance.js'

// AI 연습 문제 API. 주소와 요청·응답 모양은 백엔드 practice 도메인 컨트롤러를 따른다

// 분야와 난이도로 문제 하나를 무작위로 받는다
// - excludeSolved: true면 이미 푼 문제는 빼고 뽑는다
export async function drawPracticeProblem({ fieldId, difficulty, excludeSolved }) {
  const { data } = await axiosInstance.post('/api/practice/problems/draw', { fieldId, difficulty, excludeSolved })
  return data
}

// 문제 하나를 다시 연다 (다시 풀기, 새로고침)
export async function getPracticeProblem(practiceProblemId) {
  const { data } = await axiosInstance.get(`/api/practice/problems/${practiceProblemId}`)
  return data
}

// 답안을 제출한다. 채점은 서버에서 따로 진행되어 { practiceSubmissionId, status: 'EVALUATING' }만 바로 온다
export async function submitPracticeAnswer({ practiceProblemId, content }) {
  const { data } = await axiosInstance.post(`/api/practice/problems/${practiceProblemId}/submissions`, { content })
  return data
}

// 내 풀이 목록. params: { fieldId, difficulty, passed, page(0부터), size }
export async function getPracticeSubmissions(params) {
  const { data } = await axiosInstance.get('/api/practice/submissions', { params })
  return data
}

// 풀이 하나의 문제, 제출한 답안, 평가 결과
export async function getPracticeSubmission(practiceSubmissionId) {
  const { data } = await axiosInstance.get(`/api/practice/submissions/${practiceSubmissionId}`)
  return data
}

// 평가 결과만. 채점이 끝났는지 확인할 때 쓴다 (끝나지 않았으면 status만 채워져 온다)
export async function getPracticeEvaluation(practiceSubmissionId) {
  const { data } = await axiosInstance.get(`/api/practice/submissions/${practiceSubmissionId}/evaluation`)
  return data
}

// 채점에 실패한(FAILED) 풀이를 저장된 답안 그대로 다시 채점한다
export async function regradePracticeSubmission(practiceSubmissionId) {
  const { data } = await axiosInstance.post(`/api/practice/submissions/${practiceSubmissionId}/regrade`)
  return data
}
