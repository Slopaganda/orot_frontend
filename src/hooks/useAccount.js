import { useMutation } from '@tanstack/react-query'
import { changePassword, withdraw } from '../api/accountAPI.js'

// 로그인한 상태에서 비밀번호 변경. 로그인은 유지된다
export function useChangePassword() {
  return useMutation({ mutationFn: changePassword })
}

// 회원 탈퇴. 성공한 뒤의 화면 처리는 WithdrawSection의 완료 창에서 한다
export function useWithdraw() {
  return useMutation({ mutationFn: withdraw })
}
