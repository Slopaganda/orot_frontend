import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getSocialSignup,
  linkSocial,
  sendSocialEmailCode,
  signupSocial,
  verifySocialEmailCode,
} from '../api/socialAuthAPI.js'
import useAuthStore from '../stores/authStore.js'

const SOCIAL_SIGNUP_KEY = ['social-signup']

// 진행 중인 소셜 가입 정보 불러오기
export function useSocialSignup() {
  return useQuery({
    queryKey: SOCIAL_SIGNUP_KEY,
    queryFn: getSocialSignup,
    // 가입 시간이 지난 경우(400)는 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 400 && count < 1,
  })
}

// 인증번호 메일 보내기
export function useSendSocialEmailCode() {
  return useMutation({ mutationFn: sendSocialEmailCode })
}

// 인증번호 확인. 성공하면 받은 다음 단계로 화면이 바뀐다
export function useVerifySocialEmailCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: verifySocialEmailCode,
    onSuccess: async (data) => {
      // 인증 전에 시작된 조회가 늦게 끝나 이전 단계로 되돌리지 않게 먼저 취소한다
      await queryClient.cancelQueries({ queryKey: SOCIAL_SIGNUP_KEY })
      queryClient.setQueryData(SOCIAL_SIGNUP_KEY, data)
    },
  })
}

// 새 회원으로 가입 + 로그인
export function useSignupSocial() {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({ mutationFn: signupSocial, onSuccess: (data) => setAuth(data) })
}

// 기존 회원에 연결 + 로그인
export function useLinkSocial() {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({ mutationFn: linkSocial, onSuccess: (data) => setAuth(data) })
}
