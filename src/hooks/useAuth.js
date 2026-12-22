import { useMutation } from '@tanstack/react-query'
import { login, logout, requestPasswordReset, resetPassword } from '../api/authAPI.js'
import { PATH } from '../constants/paths.js'
import useAuthStore from '../stores/authStore.js'

// 로그인 요청을 보내고, 성공하면 토큰과 역할을 지정
export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => setAuth(data),
  })
}

// 로그아웃 요청을 보내고, 성공하면 역할과 상관없이 구직자 메인으로 이동한다
export function useLogout() {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      const { clearAuth } = useAuthStore.getState()
      clearAuth()

      // 화면을 새로 열어 메모리에 남은 이전 회원의 데이터 까지 지운다
      window.location.replace(PATH.HOME)
    },
  })
}

// 비밀번호 재설정 메일 요청
export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset })
}

// 메일 링크의 token으로 새 비밀번호 설정
export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword })
}
