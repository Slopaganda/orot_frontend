import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { analyzeProblem, createProblem, getMyProblem, getProblem, getProblems, publishProblem, updateProblem } from '../api/problemAPI.js'

// 문제 만들기. mutateAsync(body)로 부른다
export function useCreateProblem() {
  return useMutation({
    mutationFn: createProblem
  })
}

// 문제 수정하기. mutateAsync({ problemId, body })로 부른다
export function useUpdateProblem() {
  return useMutation({
    mutationFn: ({ problemId, body }) => updateProblem(problemId, body)
  })
}

// 문제 게시하기. mutateAsync({ problemId, body })로 부른다
export function usePublishProblem() {
  return useMutation({
    mutationFn: ({ problemId, body }) => publishProblem(problemId, body)
  })
}

// 문제 불러오기. useMyProblem(problemId, { enabled })로 부른다
export function useMyProblem(problemId, { enabled }) {
  return useQuery({
    queryKey: ['problem', problemId],
    queryFn: () => getMyProblem(problemId),
    enabled,
    retry: false,
    gcTime: 0,
  })
}

// 분야·태그 추천받기. mutate(body, { onSuccess })로 부른다
export function useAnalyzeProblem() {
  return useMutation({
    mutationFn: analyzeProblem
  })
}

// 문제 목록 불러오기. useProblemList({ keyword, field, includePublic, includePrivate, sort, page, size })로 부른다
export function useProblemList(params) {
  return useQuery({
    queryKey: ['problems', params],
    queryFn: () => getProblems(params),
    retry: 1,
    // 조건이 바뀌어도 새 목록이 올 때까지 이전 목록을 보여 준다
    placeholderData: keepPreviousData,
  })
}

// 문제 상세 불러오기. 참여자가 보는 문제 한 건이다. useProblem(problemId)로 부른다
export function useProblem(problemId) {
  return useQuery({
    queryKey: ['problem-detail', problemId],
    queryFn: () => getProblem(problemId),
    // 없는 문제(404)는 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}
