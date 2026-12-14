import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkNickname, getMyProfile, getMySolutions, updateMyProfile } from '../api/userAPI.js'

// 내 프로필(이메일, 닉네임) 불러오기. useMyProfile()로 부른다
export function useMyProfile() {
  return useQuery({
    queryKey: ['my-profile'],
    queryFn: getMyProfile,
    // 참여자 정보가 없는 계정(404)은 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 닉네임 중복 검사. 버튼을 눌렀을 때만 보내므로 useMutation으로 둔다. mutate({ nickname })로 부른다
export function useCheckNickname() {
  return useMutation({ mutationFn: checkNickname })
}

// 내 프로필 저장하기. mutate({ nickname })로 부른다
export function useUpdateMyProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateMyProfile,
    // 저장에 성공하면 받은 프로필로 캐시를 먼저 바꾸고, 다시 조회하게 한다. 끝날 때까지 기다리지 않는다
    // 다시 조회가 실패해도 화면은 저장된 닉네임을 기준으로 남는다
    onSuccess: (savedProfile) => {
      queryClient.setQueryData(['my-profile'], savedProfile)
      queryClient.invalidateQueries({ queryKey: ['my-profile'] })
    },
  })
}

// 내 문제 풀이 내역. useMySolutions({ type, page, size })로 부른다
export function useMySolutions(params) {
  return useQuery({
    queryKey: ['my-solutions', params],
    queryFn: () => getMySolutions(params),
    // 페이지나 종류를 바꾸는 동안 이전 목록을 그대로 보여 준다
    placeholderData: keepPreviousData,
    retry: 1,
  })
}
