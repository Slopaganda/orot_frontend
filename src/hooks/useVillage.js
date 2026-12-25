import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  buyVillageItem,
  changeVillagePrivacy,
  getMyVillage,
  getPointHistory,
  getShopItems,
  saveVillageItems,
  visitRandomVillage,
  visitVillage,
} from '../api/villageAPI.js'

// 포인트 내역 한 쪽에 불러오는 개수
const HISTORY_SIZE = 20

// 내 마을 불러오기. useMyVillage()로 부른다
export function useMyVillage() {
  return useQuery({
    queryKey: ['my-village'],
    queryFn: getMyVillage,
    retry: 1,
  })
}

// 사거나 저장한 뒤 서버가 돌려준 마을을 넣는다. 먼저 보낸 조회의 답이 늦게 와서 덮어쓰지 않게 그 조회는 취소한다
const setMyVillage = async (queryClient, village) => {
  await queryClient.cancelQueries({ queryKey: ['my-village'] })
  queryClient.setQueryData(['my-village'], village)
}

// 상점의 탭과 아이템 불러오기. 상점을 열 때만 부르도록 enabled로 정한다
export function useShopItems(enabled) {
  return useQuery({
    queryKey: ['shop-items'],
    queryFn: getShopItems,
    enabled,
    // 아이템 목록은 거의 바뀌지 않아서 한 번 불러오면 계속 쓴다
    staleTime: Infinity,
  })
}

// 아이템 사기. mutate({ version, itemId, x, y })로 부른다
export function useBuyVillageItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: buyVillageItem,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    // 서버가 바뀐 마을을 돌려줘서 다시 조회하지 않고 바로 넣는다. 포인트 내역은 다시 불러오게 한다
    onSuccess: async (village) => {
      await setMyVillage(queryClient, village)
      void queryClient.invalidateQueries({ queryKey: ['point-history'] })
    },
  })
}

// 꾸민 마을 저장하기. mutate({ version, items })로 부른다
export function useSaveVillageItems() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveVillageItems,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    // 서버가 바뀐 마을을 돌려줘서 다시 조회하지 않고 바로 넣는다
    onSuccess: (village) => setMyVillage(queryClient, village),
  })
}

// 내 마을 비공개 설정. mutate(true)면 비공개, mutate(false)면 공개
export function useChangeVillagePrivacy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: changeVillagePrivacy,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    // 비공개 값만 바꾼다. 그사이 산 아이템이 늦게 온 응답으로 사라지지 않게 한다
    onSuccess: ({ isPrivate }) =>
      queryClient.setQueryData(['my-village'], (village) => village && { ...village, isPrivate }),
  })
}

// 다른 사람의 마을 구경하기. mutate({ nickname })이면 그 사람의 마을로, mutate({ current })이면 무작위로 간다
export function useVisitVillage() {
  return useMutation({
    mutationFn: ({ nickname, current }) => (nickname ? visitVillage(nickname) : visitRandomVillage(current)),
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
  })
}

// 포인트 내역 불러오기. 더 보기를 누르면 fetchNextPage()로 다음 쪽을 붙인다
export function usePointHistory(enabled) {
  return useInfiniteQuery({
    queryKey: ['point-history'],
    queryFn: ({ pageParam }) => getPointHistory({ page: pageParam, size: HISTORY_SIZE }),
    initialPageParam: 0,
    getNextPageParam: ({ page, totalPages }) => (page + 1 < totalPages ? page + 1 : undefined),
    enabled,
  })
}
