import { useMutation } from '@tanstack/react-query'
import { login } from '../api/authAPI.js'
import useAuthStore from '../stores/authStore.js'

// 로그인 요청을 보내고, 성공하면 토큰과 역할을 지정
export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => setAuth(data),
  })
}
