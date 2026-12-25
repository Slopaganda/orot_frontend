import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  drawPracticeProblem,
  getPracticeEvaluation,
  getPracticeProblem,
  getPracticeSubmission,
  getPracticeSubmissions,
  regradePracticeSubmission,
  submitPracticeAnswer,
} from '../api/practiceAPI.js'
import { SUBMISSION_STATUS } from '../constants/practice.js'
import { removeSubmittedDraft } from '../utils/practiceDraft.js'

// 캐시 이름. 같은 데이터를 여러 화면이 같이 쓰도록 한곳에 모은다
const practiceKeys = {
  problem: (practiceProblemId) => ['practice', 'problem', String(practiceProblemId)],
  submissions: (params) => ['practice', 'submissions', params],
  allSubmissions: ['practice', 'submissions'],
  submission: (practiceSubmissionId) => ['practice', 'submission', String(practiceSubmissionId)],
  evaluation: (practiceSubmissionId) => ['practice', 'evaluation', String(practiceSubmissionId)],
}

// 채점을 기다리는 동안 결과를 다시 물어보는 간격
const POLL_INTERVAL_MS = 3000

// 통과했는데 포인트 정보가 없을 때, 한 번 더 물어보기까지 기다리는 시간
const REWARD_CHECK_MS = 1000

// 서버 오류(500)나 연결 끊김일 때만 두 번까지 다시 시도한다. 400·404처럼 다시 해도 같은 오류는 바로 보여 준다
const retryOnServerError = (failureCount, error) => {
  const status = error?.response?.status
  return (status === undefined || status >= 500) && failureCount < 2
}

// 문제 하나 받기 (무작위). 받은 문제를 캐시에 넣어 두어 풀이 화면에서 다시 부르지 않게 한다
export function useDrawPracticeProblem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: drawPracticeProblem,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    onSuccess: (problem) => queryClient.setQueryData(practiceKeys.problem(problem.practiceProblemId), problem),
  })
}

// 문제 하나 보기
export function usePracticeProblem(practiceProblemId) {
  return useQuery({
    queryKey: practiceKeys.problem(practiceProblemId),
    queryFn: () => getPracticeProblem(practiceProblemId),
    retry: retryOnServerError,
    staleTime: Infinity, // 푸는 동안 문제가 바뀌지 않으니 다시 받지 않는다
  })
}

// 답안 제출. 성공하면 보관해 둔 답안을 지우고 풀이 목록을 새로 받게 한다
// 제출 직후 화면을 나가도 이 처리는 실행된다 (화면에서 넘긴 onSuccess는 화면이 살아 있을 때만 돈다)
// 보관된 답안이 제출한 답안과 다르면(그사이 새로 쓴 답안) 지우지 않는다
// mutate({ practiceProblemId, content, draftOwnerId, draftRev })로 부른다. draftOwnerId·draftRev는 서버로 보내지 않고 초안을 지울 때만 쓴다
export function useSubmitPracticeAnswer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: submitPracticeAnswer,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    onSuccess: (_, { practiceProblemId, content, draftOwnerId, draftRev }) => {
      removeSubmittedDraft(draftOwnerId, practiceProblemId, content, draftRev)
      queryClient.invalidateQueries({ queryKey: practiceKeys.allSubmissions })
    },
  })
}

// 내 풀이 목록. 페이지를 넘기는 동안 이전 목록을 그대로 보여 준다
// 채점 중인 풀이가 있으면 3초마다 다시 물어보고, 모두 끝나면 멈춘다
export function usePracticeSubmissions(params) {
  return useQuery({
    queryKey: practiceKeys.submissions(params),
    queryFn: () => getPracticeSubmissions(params),
    placeholderData: keepPreviousData,
    retry: retryOnServerError,
    refetchInterval: (query) =>
      query.state.data?.items.some(({ status }) => status === SUBMISSION_STATUS.EVALUATING) ? POLL_INTERVAL_MS : false,
  })
}

// 풀이 하나 (문제, 제출한 답안)
export function usePracticeSubmission(practiceSubmissionId) {
  return useQuery({
    queryKey: practiceKeys.submission(practiceSubmissionId),
    queryFn: () => getPracticeSubmission(practiceSubmissionId),
    retry: retryOnServerError,
  })
}

// 평가 결과. 채점 중(EVALUATING)이면 3초마다 다시 물어보고, 끝나면(DONE·FAILED) 멈춘다
// 다른 탭을 보고 있는 동안에는 묻지 않는다 (react-query 기본 동작)
export function usePracticeEvaluation(practiceSubmissionId) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: practiceKeys.evaluation(practiceSubmissionId),
    queryFn: async () => {
      const evaluation = await getPracticeEvaluation(practiceSubmissionId)
      // 채점이 끝났으면 목록의 상태·점수도 바뀌었으니 새로 받게 한다
      if (evaluation.status !== SUBMISSION_STATUS.EVALUATING) {
        queryClient.invalidateQueries({ queryKey: practiceKeys.allSubmissions })
      }
      return evaluation
    },
    retry: retryOnServerError,
    refetchInterval: (query) =>
      query.state.data?.status === SUBMISSION_STATUS.EVALUATING ? POLL_INTERVAL_MS : false,
  })

  // 서버는 채점 결과를 저장한 바로 뒤에 포인트를 넣는다. 그 사이에 물으면 포인트 정보가 비어 있어서 한 번만 더 묻는다
  // 전에 통과한 문제는 원래 비어 있으므로 계속 묻지 않는다
  const { data, refetch } = query
  const isRewardMissing = Boolean(data?.passed && !data.reward)

  useEffect(() => {
    if (!isRewardMissing) return

    const timer = setTimeout(refetch, REWARD_CHECK_MS)
    return () => clearTimeout(timer)
  }, [practiceSubmissionId, isRewardMissing, refetch])

  return query
}

// 다시 채점 요청. 성공하면 화면을 바로 '채점 중'으로 바꾸고 결과를 다시 기다린다
export function useRegradePracticeSubmission(practiceSubmissionId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => regradePracticeSubmission(practiceSubmissionId),
    onSuccess: ({ status }) => {
      queryClient.setQueryData(practiceKeys.evaluation(practiceSubmissionId), { status })
      queryClient.invalidateQueries({ queryKey: practiceKeys.evaluation(practiceSubmissionId) })
      queryClient.invalidateQueries({ queryKey: practiceKeys.allSubmissions })
    },
  })
}
