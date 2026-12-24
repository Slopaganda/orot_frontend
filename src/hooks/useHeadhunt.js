import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  answerOffer,
  getMyHeadhunt,
  getMyHeadhuntSolutions,
  getReceivedOffer,
  getReceivedOffers,
  updateMyHeadhunt,
  updateSolutionHidden,
} from '../api/headhuntAPI.js'

// 구직자 포지션 제안의 캐시 이름
const headhuntKeys = {
  all: ['headhunt'],
  setting: ['headhunt', 'setting'],
  solutions: (params) => ['headhunt', 'solutions', params],
  offers: (params) => ['headhunt', 'offers', params],
  offer: (offerId) => ['headhunt', 'offer', String(offerId)],
}

// 내 포지션 제안 설정. 왼쪽 메뉴의 답변할 제안 수도 이 값을 쓴다
export function useMyHeadhunt() {
  return useQuery({ queryKey: headhuntKeys.setting, queryFn: getMyHeadhunt, retry: 1 })
}

// 포지션 제안 받기 켜기·끄기. mutate({ isOpen })으로 부른다
export function useUpdateMyHeadhunt() {
  return useHeadhuntMutation(updateMyHeadhunt)
}

// 기업에 보여 줄 내 풀이 목록. useMyHeadhuntSolutions({ solutionType, page, size })로 부른다
export function useMyHeadhuntSolutions(params) {
  return useQuery({
    queryKey: headhuntKeys.solutions(params),
    queryFn: () => getMyHeadhuntSolutions(params),
    placeholderData: keepPreviousData,
    retry: 1,
  })
}

// 풀이 숨기기·다시 보이기. mutate({ solutionType, solutionId, hidden })으로 부른다
export function useUpdateSolutionHidden() {
  return useHeadhuntMutation(updateSolutionHidden)
}

// 받은 제안 목록. useReceivedOffers({ status, page, size })로 부른다
export function useReceivedOffers(params) {
  return useQuery({
    queryKey: headhuntKeys.offers(params),
    queryFn: () => getReceivedOffers(params),
    placeholderData: keepPreviousData,
    retry: 1,
  })
}

// 받은 제안 상세. 없는 제안(404)은 다시 불러도 같아서 재시도하지 않는다
export function useReceivedOffer(offerId) {
  return useQuery({
    queryKey: headhuntKeys.offer(offerId),
    queryFn: () => getReceivedOffer(offerId),
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 받은 제안에 답하기. mutate({ offerId, status })로 부른다
export function useAnswerOffer() {
  return useHeadhuntMutation(answerOffer)
}

// 바꾸는 요청의 공통 틀. 설정, 개수, 목록이 서로 이어져 있어서 끝나면 모두 다시 불러온다
// 실패해도 불러온다. 기업이 먼저 취소했거나 기한이 지났으면 화면의 상태가 실제와 맞아진다
function useHeadhuntMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: headhuntKeys.all }),
  })
}
