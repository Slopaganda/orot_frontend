import { useMutation, useQuery } from '@tanstack/react-query'
import { createProblem, getMyProblem, updateProblem } from '../api/problemAPI.js'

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
