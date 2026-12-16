import axios from 'axios'

// 모든 API 파일이 공유하는 axios 인스턴스.
// 토큰 붙이기와 401 처리는 이곳에서만 한다.
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Refresh Token 쿠키를 주고 받음
})

// 토큰을 읽고 저장하고 지우는 방법은 stores/authStore.js에서 연결한다.
let getAccessToken = () => null
let onReissue = () => {} // 재발급에 성공했을 때
let onExpire = () => {} // 로그인이 만료됐을 때

export function setAccessTokenGetter(getter) {
  getAccessToken = getter
}

export function setAuthHandlers(handlers) {
  onReissue = handlers.onReissue
  onExpire = handlers.onExpire
}

// 401이 와도 재발급하지 않는 주소. 로그인의 401은 비밀번호가 틀렸다는 뜻이다
const NO_REISSUE_URLS = ['/api/auth/login', '/api/auth/reissue']

// 재발급 요청과 잠금 대기를 기다려 주는 최대 시간(밀리초). 넘기면 실패로 처리한다
const REISSUE_TIMEOUT_MS = 10000

// 진행 중인 재발급. Refresh Token은 한 번만 쓸 수 있어서 동시에 여러 번 보내면 안 된다
let reissuePromise = null

export function reissue() {
  // 이미 재발급 중이면 새로 보내지 않고 그 결과를 같이 기다린다
  if (reissuePromise) return reissuePromise

  // 재발급하는 사이 새로 로그인했는지 확인하려고, 시작할 때의 토큰을 기억
  const startToken = getAccessToken()
  const isSameLogin = () => getAccessToken() === startToken

  const sendReissue = () => axiosInstance.post('/api/auth/reissue', null, { timeout: REISSUE_TIMEOUT_MS })

  // navigator.locks: 다른 탭이 재발급 중이면 끝날 때까지 기다린다
  // 이 기능이 없는 환경(https가 아닌 주소 등)에서는 기다리지 않고 바로 보낸다
  // 잠금을 오래 기다리면 REISSUE_TIMEOUT_MS 뒤에 포기한다
  const request = navigator.locks
    ? navigator.locks.request('reissue', { signal: AbortSignal.timeout(REISSUE_TIMEOUT_MS) }, sendReissue)
    : sendReissue()

  reissuePromise = request
    .then(({ data }) => {
      if (isSameLogin()) onReissue(data)
      return data
    })
    .catch((error) => {
      // 서버가 거절했을 때만 로그아웃한다. 인터넷이 잠깐 끊긴 경우에는 유지
      const status = error.response?.status
      if (isSameLogin() && (status === 401 || status === 403)) onExpire()
      throw error
    })
    .finally(() => {
      reissuePromise = null
    })

  return reissuePromise
}

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 401이 오면 토큰을 재발급받아 같은 요청을 한 번 더 보낸다
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error
    const needReissue = response?.status === 401 && !config.isRetry && !NO_REISSUE_URLS.includes(config.url)

    if (!needReissue) throw error

    await reissue()
    return axiosInstance({ ...config, isRetry: true })
  },
)
export default axiosInstance
