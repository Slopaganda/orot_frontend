import { keepPreviousData, useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  generateAdminPracticeProblem,
  getAdminCompanies,
  getAdminPracticeProblem,
  getAdminPracticeProblems,
  getFailedEvaluations,
  processAdminCompany,
  retryEvaluation,
  saveAdminPracticeProblem,
  getAdminMembers,
  changeAdminMemberStatus,
  getAdminProblems,
  changeAdminProblemHidden,
} from '../api/adminAPI.js'

// 인증 상태별 기업 목록. useAdminCompanies('PENDING')처럼 부른다
export function useAdminCompanies(status) {
  return useQuery({
    queryKey: ['admin', 'companies', status],
    queryFn: () => getAdminCompanies(status),
  })
}

// 기업 승인, 반려. mutate({ companyId, status, reason })로 부른다
export function useProcessCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: processAdminCompany,
    // 실패해도(이미 처리 됨) 목록을 다시 받는다. 다 받을 때까지 버튼을 잠가 두려고 Promise를 돌려줌
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] }),
  })
}

// 실패한 AI 평가 목록
export function useFailedEvaluations() {
  return useQuery({
    queryKey: ['admin', 'evaluations'],
    queryFn: getFailedEvaluations,
  })
}

// 평가 재시도. mutate(evaluationId)로 부른다
export function useRetryEvaluation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: retryEvaluation,
    // 목록을 다 받을 때까지 버튼이 잠겨 있도록 Promise를 돌려줌
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'evaluations'] }),
  })
}

// 관리자용 연습 문제 목록
export function useAdminPracticeProblems() {
  return useQuery({
    queryKey: ['admin', 'practice-problems'],
    queryFn: getAdminPracticeProblems,
  })
}

// 관리자용 연습 문제 하나
export function useAdminPracticeProblem(practiceProblemId) {
  return useQuery({
    queryKey: ['admin', 'practice-problems', practiceProblemId],
    queryFn: () => getAdminPracticeProblem(practiceProblemId),
    enabled: Number.isInteger(practiceProblemId),
    // 화면을 벗어나면 버린다. 다시 열 때 저장 전 값으로 양식이 채워지지 않게 한다
    gcTime: 0,
    // 없는 문제는 다시 물어봐도 같으므로 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 연습 문제 저장. mutate({ practiceProblemId, title, situation, requirement, publish })로 부른다
export function useSaveAdminPracticeProblem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveAdminPracticeProblem,
    // 목록과 상세를 모두 다시 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'practice-problems'] }),
  })
}

const GENERATE_KEY = ['admin', 'practice-generate']

// AI로 연습 문제 만들기. mutate({ fieldId, difficulty })로 부른다
export function useGeneratePracticeProblem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: GENERATE_KEY,
    mutationFn: generateAdminPracticeProblem,
    // 다른 화면에 오래 있다가 돌아와도 결과를 볼 수 있게 지우지 않는다
    gcTime: Infinity,
    // 응답을 못 받아도 서버에는 만들어졌을 수 있어 항상 목록을 다시 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'practice-problems'] }),
  })
}

// 마지막 문제 만들기의 상태. 다른 화면에 다녀와도 이어서 보인다. 만든 적이 없으면 undefined
export function useLastPracticeGeneration() {
  return useMutationState({ filters: { mutationKey: GENERATE_KEY } }).at(-1)
}

// 관리자용 회원 목록. useAdminMembers({ role, status, keyword, page, size })로 부른다
export function useAdminMembers(params) {
  return useQuery({
    queryKey: ['admin', 'members', params],
    queryFn: () => getAdminMembers(params),
    // 쪽이나 조건을 바꿀 때 이전 목록을 남겨 화면이 깜빡이지 않게 한다
    placeholderData: keepPreviousData,
  })
}

// 회원 활성화·비활성화. mutate({ memberId, status, reason })로 부른다
export function useChangeMemberStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: changeAdminMemberStatus,
    // 실패해도 목록을 다시 받는다. 다 받을 때까지 버튼이 잠기도록 Promise를 돌려줌
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'members'] }),
  })
}

// 관리자용 실무 문제 목록. useAdminProblems({ status, keyword, page, size })로 부른다
export function useAdminProblems(params) {
  return useQuery({
    queryKey: ['admin', 'problems', params],
    queryFn: () => getAdminProblems(params),
    placeholderData: keepPreviousData,
  })
}

// 문제 숨김·해제. mutate({ problemId, hidden, reason })로 부른다
export function useChangeProblemHidden() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: changeAdminProblemHidden,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'problems'] }),
  })
}
