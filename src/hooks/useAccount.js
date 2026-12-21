import { useMutation } from '@tanstack/react-query'
import { changePassword, withdraw } from '../api/accountAPI.js'

// 로그인한 상태에서 비밀번호 변경. 로그인은 유지된다
export function useChangePassword() {
  return useMutation({ mutationFn: changePassword })
}

// 회원 탈퇴. 성공하면 로그인 정보를 비우고 화면을 새로 열어 이전 회원의 데이터까지 지운다
export function useWithdraw() {
  return useMutation({ mutationFn: withdraw })
}
