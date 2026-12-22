import axiosInstance from '../axios/axiosInstance.js'

// 로그인한 회원의 비밀번호를 바꾼다. 성공하면 204(본문 없음), 새 Refresh Token은 쿠키로 온다
export async function changePassword({ currentPassword, newPassword }) {
  await axiosInstance.patch('/api/members/me/password', { currentPassword, newPassword })
}

// 회원 탈퇴. 비밀번호로 본인을 확인하고, reason(선택, 200자 이하)을 함께 보낸다. 성공하면 204
// DELETE는 본문을 data 옵션으로 보낸다
export async function withdraw({ password, reason }) {
  await axiosInstance.delete('/api/members/me', { data: { password, reason } })
}
