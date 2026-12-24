import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addBookmark, analyzeProblem, createProblem, deleteProblem, getMyProblem, getMyProblems, getProblem, getProblems, publishProblem, removeBookmark, updateProblem } from '../api/problemAPI.js'
import useAuthStore from '../stores/authStore.js'

// ─────────── 기업 (출제·관리) ───────────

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

// 임시 저장 문제 삭제하기. mutateAsync(problemId)로 부른다. 성공하든 실패하든(이미 삭제됐거나 게시된 경우 등) 내 문제 목록을 다시 불러온다
export function useDeleteProblem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteProblem,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['my-problems'] }),
  })
}

// 문제 게시하기. mutateAsync({ problemId, body })로 부른다
export function usePublishProblem() {
  return useMutation({
    mutationFn: ({ problemId, body }) => publishProblem(problemId, body)
  })
}

// 분야·태그 추천받기. mutate(body, { onSuccess })로 부른다
export function useAnalyzeProblem() {
  return useMutation({
    mutationFn: analyzeProblem
  })
}

// 출제 문제 불러오기. useMyProblem(problemId, { enabled })로 부른다
export function useMyProblem(problemId, { enabled }) {
  return useQuery({
    queryKey: ['problem', problemId],
    queryFn: () => getMyProblem(problemId),
    enabled,
    retry: false,
    gcTime: 0,
  })
}

// 출제 문제 목록 불러오기. useMyProblems({ status, keyword, field, page, size })로 부른다
export function useMyProblems(params) {
  return useQuery({
    queryKey: ['my-problems', params],
    queryFn: () => getMyProblems(params),
    retry: 1,
    // 검색어나 분야가 바뀌어도 새 목록이 올 때까지 이전 목록을 보여 준다
    placeholderData: keepPreviousData,
  })
}

// ─────────── 참여자 (둘러보기·관심 문제) ───────────

// 참여자용 문제 목록 불러오기. useProblemList({ keyword, field, includePublic, includePrivate, sort, page, size })로 부른다
export function useProblemList(params) {
  // 로그인 확인이 끝났는지. 새로고침하면 토큰을 다시 받아 오는 동안은 서버가 로그인하지 않은 사람으로 보고 담은 문제를 알려 주지 않는다
  const initialized = useAuthStore((state) => state.initialized)

  return useQuery({
    queryKey: ['problems', params],
    queryFn: () => getProblems(params),
    // 로그인 확인이 끝난 뒤에 불러온다
    enabled: initialized,
    retry: 1,
    // 조건이 바뀌어도 새 목록이 올 때까지 이전 목록을 보여 준다
    placeholderData: keepPreviousData,
  })
}

// 참여자용 문제 상세 불러오기. 참여자가 보는 문제 한 건이다. useProblem(problemId)로 부른다
export function useProblem(problemId) {
  return useQuery({
    queryKey: ['problem-detail', problemId],
    queryFn: () => getProblem(problemId),
    // 없는 문제(404)는 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 관심 문제 담기·해제. mutate({ problemId, bookmarked })로 부른다
export function useToggleBookmark() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ problemId, bookmarked }) => (bookmarked ? removeBookmark(problemId) : addBookmark(problemId)),
    // 담은 문제가 바뀌었으니 문제 목록과 상세를 다시 불러온다. 관심 문제만 보기의 카드와 개수도 따라 바뀐다
    // 둘 다 끝날 때까지 보내는 중으로 보게 해서, 새 값이 오기 전에 버튼을 다시 누르지 못한다
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['problems'] }),
        queryClient.invalidateQueries({ queryKey: ['problem-detail'] }),
      ]),
  })
}
