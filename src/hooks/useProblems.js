import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { createProblem, getMyProblem, getProblems, publishProblem, updateProblem } from '../api/problemAPI.js'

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
