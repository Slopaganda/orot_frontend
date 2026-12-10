import axiosInstance from './axiosInstance.js'

// 로그인 성공하면 { accessToken, role }을 돌려준다
// Refresh Token은 응답이 아니라 쿠키로 온다
export async function login({ email, password }) {
  const { data } = await axiosInstance.post('/api/auth/login', { email, password })
  return data
}
