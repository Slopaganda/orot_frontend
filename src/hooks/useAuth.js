import { useMutation } from '@tanstack/react-query'
import { login, logout } from '../api/authAPI.js'
import { LOGIN_PATH } from '../constants/role.js'
import useAuthStore from '../stores/authStore.js'

// 로그인 요청을 보내고, 성공하면 토큰과 역할을 지정
export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => setAuth(data),
  })
}

// 로그아웃 요청을 보내고, 성공하면 역할에 맞는 로그인 화면으로 보냄
export function useLogout() {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      const { role, clearAuth } = useAuthStore.getState()
      clearAuth()

      // 화면을 새로 열어 메모리에 남은 이전 회원의 데이터 까지 지운다
      window.location.replace(LOGIN_PATH[role] ?? '/login')
    },
  })
}
