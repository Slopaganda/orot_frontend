import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getAnswerReview,
  getAnswerReviews,
  getReviewEvaluation,
  getReviewSubmission,
} from '../api/answerReviewAPI.js'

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

// 통과 답안의 AI 평가 상세
export function useReviewEvaluation(problemId, submissionId) {
  return useQuery({
    queryKey: answerReviewKeys.evaluation(problemId, submissionId),
    queryFn: () => getReviewEvaluation(problemId, submissionId),
    retry: retryUnlessNotFound,
  })
}
