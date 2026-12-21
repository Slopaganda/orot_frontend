import axiosInstance from '../axios/axiosInstance.js'

// 로그인 성공하면 { accessToken, role }을 돌려준다
// Refresh Token은 응답이 아니라 쿠키로 온다
export async function login({ email, password, role }) {
  const { data } = await axiosInstance.post('/api/auth/login', { email, password, role })
  return data
}

// 로그아웃이면 서버가 Refresh Token을 지우고 쿠키도 지움
export async function logout() {
  await axiosInstance.post('/api/auth/logout')
}

// 재설정 링크를 메일로 보낸다. 가입 여부와 상관없이 같은 202 응답이라 본문은 없다
export async function requestPasswordReset({ email }) {
  await axiosInstance.post('/api/auth/password/reset-requests', { email })
}

// 메일 링크의 token으로 새 비밀번호를 정한다. 성공하면 204(본문 없음)
export async function resetPassword({ token, newPassword, newPasswordConfirm }) {
  await axiosInstance.post('/api/auth/password/reset', { token, newPassword, newPasswordConfirm })
}
