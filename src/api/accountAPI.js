import axiosInstance from '../axios/axiosInstance.js'

// 로그인한 회원의 비밀번호를 바꾼다. 성공하면 204(본문 없음), 새 Refresh Token은 쿠키로 온다
export async function changePassword({ currentPassword, newPassword }) {
  await axiosInstance.patch('/api/members/me/password', { currentPassword, newPassword })
}

// 비밀번호가 없는 회원의 탈퇴 본인 확인용 인증번호를 메일로 보낸다. 성공하면 { expiresInSeconds }를 돌려준다
export async function sendWithdrawCode() {
  const { data } = await axiosInstance.post('/api/members/me/withdraw-codes')
  return data
}

// 회원 탈퇴. password로, 비밀번호가 없는 회원은 메일로 받은 code로 본인을 확인한다. reason(선택, 200자 이하). 성공하면 204
// DELETE는 본문을 data 옵션으로 보낸다
export async function withdraw({ password, code, reason }) {
  await axiosInstance.delete('/api/members/me', { data: { password, code, reason } })
}
