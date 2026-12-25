import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelOffer,
  getRecommendedTalents,
  getSentOffers,
  getTalent,
  getTalentSolution,
  getTalents,
  sendOffer,
} from '../api/headhuntAPI.js'
import { removeOfferDraft } from '../utils/offerDraft.js'

// 기업 포지션 제안의 캐시 이름
const talentKeys = {
  all: ['talents'],
  list: (params) => ['talents', 'list', params],
  recommendations: (fieldId) => ['talents', 'recommendations', fieldId ?? null],
  detail: (userId) => ['talents', 'detail', String(userId)],
  solution: (params) => ['talents', 'solution', params],
  sentOffers: (params) => ['talents', 'sent-offers', params],
}

// 보낸 제안의 한 쪽에 보여 줄 줄 수
const SENT_PAGE_SIZE = 10

// 승인되지 않은 기업(403)이나 없는 인재(404)는 다시 불러도 같아서 재시도하지 않는다
const retryUnlessRefused = (count, error) => ![403, 404].includes(error.response?.status) && count < 1

// 인재 목록. useTalents({ fieldId, nickname, sort, page, size })로 부른다
export function useTalents(params) {
  return useQuery({
    queryKey: talentKeys.list(params),
    queryFn: () => getTalents(params),
    placeholderData: keepPreviousData,
    retry: retryUnlessRefused,
  })
}

// 추천 인재. fieldId가 없으면 우리 회사가 가장 많이 낸 분야로 추천한다
export function useRecommendedTalents(fieldId) {
  return useQuery({
    queryKey: talentKeys.recommendations(fieldId),
    queryFn: () => getRecommendedTalents({ fieldId }),
    retry: retryUnlessRefused,
  })
}

// 인재 상세
export function useTalent(userId) {
  return useQuery({
    queryKey: talentKeys.detail(userId),
    queryFn: () => getTalent(userId),
    retry: retryUnlessRefused,
  })
}

// 인재의 풀이 한 건. useTalentSolution({ userId, solutionType, solutionId })로 부른다
export function useTalentSolution(params) {
  return useQuery({
    queryKey: talentKeys.solution(params),
    queryFn: () => getTalentSolution(params),
    retry: retryUnlessRefused,
  })
}

// 보낸 제안 목록. status가 없으면 전체다. 탭 옆의 개수와 새 답 표시도 전체의 첫 쪽을 쓴다
export function useSentOffers({ status, page = 0 } = {}) {
  return useQuery({
    queryKey: talentKeys.sentOffers({ status, page }),
    queryFn: () => getSentOffers({ status, page, size: SENT_PAGE_SIZE }),
    placeholderData: keepPreviousData,
    retry: retryUnlessRefused,
  })
}

// 제안 보내기. 보냈으면 보관해 둔 글을 지운다
// mutate({ userId, positionName, fieldId, employmentType, location, message })로 부른다
export function useSendOffer() {
  return useTalentMutation(sendOffer, { onSuccess: (_, { userId }) => removeOfferDraft(userId) })
}

// 보낸 제안 취소. mutate(offerId)로 부른다
export function useCancelOffer() {
  return useTalentMutation(cancelOffer)
}

// 바꾸는 요청의 공통 틀. 목록, 추천, 상세에 제안 상태가 함께 보여서 끝나면 모두 다시 불러온다
// 실패해도 불러온다. 구직자가 먼저 답했으면 화면의 상태가 실제와 맞아진다
function useTalentMutation(mutationFn, options) {
  const queryClient = useQueryClient()
  return useMutation({
    ...options,
    mutationFn,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    onSettled: () => queryClient.invalidateQueries({ queryKey: talentKeys.all }),
  })
}
