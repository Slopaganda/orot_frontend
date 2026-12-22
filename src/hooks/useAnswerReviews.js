import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  downloadReviewAttachment,
  getAnswerReview,
  getAnswerReviews,
  getReviewEvaluation,
  getReviewSubmission,
  requestContact,
} from '../api/answerReviewAPI.js'
import { saveBlob } from '../utils/download.js'

const answerReviewKeys = {
  lists: ['answer-reviews', 'list'],
  list: (params) => ['answer-reviews', 'list', params],
  detail: (problemId) => ['answer-reviews', 'detail', String(problemId)],
  submission: (problemId, submissionId) => ['answer-reviews', 'submission', String(problemId), String(submissionId)],
  evaluation: (problemId, submissionId) => ['answer-reviews', 'evaluation', String(problemId), String(submissionId)],
}

// 없는 문제나 답안(404)은 다시 불러도 같아서 재시도하지 않는다
const retryUnlessNotFound = (count, error) => error.response?.status !== 404 && count < 1

// 답안 검토 목록. useAnswerReviews({ review, sort, page, size })로 부른다
export function useAnswerReviews(params) {
  return useQuery({
    queryKey: answerReviewKeys.list(params),
    queryFn: () => getAnswerReviews(params),
    retry: 1,
    placeholderData: keepPreviousData,
  })
}

// 답안 검토 문제 상세와 통과 답안 목록
export function useAnswerReview(problemId) {
  return useQuery({
    queryKey: answerReviewKeys.detail(problemId),
    queryFn: () => getAnswerReview(problemId),
    retry: retryUnlessNotFound,
  })
}

// 통과 답안의 원문, 첨부, 연락처 상태
export function useReviewSubmission(problemId, submissionId) {
  return useQuery({
    queryKey: answerReviewKeys.submission(problemId, submissionId),
    queryFn: () => getReviewSubmission(problemId, submissionId),
    retry: retryUnlessNotFound,
  })
}

// 연락처 요청. 성공하면 답안의 연락처를 바로 바꾸고, 목록의 태그와 요청 수를 다시 불러온다
export function useRequestContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ problemId, submissionId }) => requestContact(problemId, submissionId),
    onSuccess: async (contact, { problemId, submissionId }) => {
      const submissionKey = answerReviewKeys.submission(problemId, submissionId)
      // 요청 전에 시작한 조회가 늦게 끝나 새 연락처를 덮어쓰지 않게 한다
      await queryClient.cancelQueries({ queryKey: submissionKey })
      queryClient.setQueryData(submissionKey, (old) => old && { ...old, contact })
      queryClient.invalidateQueries({ queryKey: answerReviewKeys.detail(problemId) })
      queryClient.invalidateQueries({ queryKey: answerReviewKeys.lists })
    },
  })
}

// 통과 답안의 첨부 파일 받기. mutate({ problemId, submissionId, attachmentId, fileName })로 부른다
export function useDownloadReviewAttachment() {
  return useMutation({
    mutationFn: async ({ problemId, submissionId, attachmentId, fileName }) =>
      saveBlob(await downloadReviewAttachment(problemId, submissionId, attachmentId), fileName),
  })
}

// 통과 답안의 AI 평가 상세
export function useReviewEvaluation(problemId, submissionId) {
  return useQuery({
    queryKey: answerReviewKeys.evaluation(problemId, submissionId),
    queryFn: () => getReviewEvaluation(problemId, submissionId),
    retry: retryUnlessNotFound,
  })
}
