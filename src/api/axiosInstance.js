import axios from 'axios'

// 모든 API 파일이 공유하는 axios 인스턴스.
// 토큰 붙이기와 401 처리는 이곳에서만 한다.
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Refresh Token 쿠키를 주고 받음
})

// 토큰을 어디서 읽을지는 인증 구현(AUTH-002)에서 정한다.
// 그때 stores/의 auth store에서 setAccessTokenGetter()로 연결한다.
let getAccessToken = () => null

export function setAccessTokenGetter(getter) {
  getAccessToken = getter
}

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default axiosInstance
