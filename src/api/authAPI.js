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
