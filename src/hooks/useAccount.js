import { useMutation } from '@tanstack/react-query'
import { changePassword, sendWithdrawCode, withdraw } from '../api/accountAPI.js'
import useAuthStore from '../stores/authStore.js'
import { getTokenSubject } from '../utils/jwt.js'

// 로그인한 상태에서 비밀번호 변경. 로그인은 유지된다
export function useChangePassword() {
  return useMutation({ mutationFn: changePassword })
}

// 비밀번호가 없는 회원의 탈퇴 인증번호 메일 보내기
export function useSendWithdrawCode() {
  return useMutation({ mutationFn: sendWithdrawCode })
}

// 회원 탈퇴. 성공하면 탈퇴한 회원을 전역 상태에 남기고, 완료 창(WithdrawDoneDialog)이 뒤를 맡는다
// 이 콜백은 요청 중에 화면을 떠나도 실행되므로, 화면이 사라져도 탈퇴 사실이 남는다
export function useWithdraw() {
  return useMutation({
    // 요청을 보낸 시점의 회원 번호. 요청 중에 다른 계정으로 바뀌어도 탈퇴한 계정을 가리키도록 미리 꺼내 둔다
    mutationFn: async (form) => {
      const subject = getTokenSubject(useAuthStore.getState().accessToken)
      await withdraw(form)
      return subject
    },
    onSuccess: (subject) => useAuthStore.getState().setWithdrawn(subject),
  })
}
