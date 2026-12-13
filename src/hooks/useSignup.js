import { useMutation } from '@tanstack/react-query'
import { login } from '../api/authAPI.js'
import { checkDuplicate, sendEmailCode, signupCompany, signupUser, verifyEmailCode } from '../api/memberAPI.js'
import useAuthStore from '../stores/authStore.js'

// 인증번호 메일 보내기
export function useSendEmailCode() {
  return useMutation({ mutationFn: sendEmailCode })
}

// 인증번호 확인, 성공하면 emailToken을 돌려준다.
export function useVerifyEmailCode() {
  return useMutation({ mutationFn: verifyEmailCode })
}

// 이메일, 닉네임, 사업자번호 중복 확인
export function useCheckDuplicate() {
  return useMutation({ mutationFn: checkDuplicate })
}

// 가입이 끝나면 같은 이메일, 비밀번호로 바로 로그인한다.
// 로그인만 실패해도 가입은 끝난 것이므로 오류로 던지지 않고 null을 돌려준다
function useSignup(signUp, role) {
  const setAuth = useAuthStore((state) => state.setAuth)

  return useMutation({
    mutationFn: async (form) => {
      await signUp(form)

      try {
        return await login({ email: form.email, password: form.password, role })
      } catch {
        return null
      }
    },
    onSuccess: (auth) => {
      if (auth) setAuth(auth)
    },
  })
}

// 개인 회원가입 + 자동 로그인
export function useSignupUser() {
  return useSignup(signupUser, 'USER')
}

// 기업 회원가입 + 자동 로그인
export function useSignupCompany() {
  return useSignup(signupCompany, 'COMPANY')
}
