import axios from 'axios'
import { getTokenSubject } from '../utils/jwt.js'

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

// 진행 중인 재발급. Refresh Token은 한 번만 쓸 수 있어서 동시에 여러 번 보내면 안 된다
let reissuePromise = null

export function reissue() {
  // 이미 재발급 중이면 새로 보내지 않고 그 결과를 같이 기다린다
  if (reissuePromise) return reissuePromise

  // 재발급하는 사이 새로 로그인했는지 확인하려고, 시작할 때의 토큰을 기억
  const startToken = getAccessToken()
  const isSameLogin = () => getAccessToken() === startToken

  // 요청에 시간 제한을 두지 않는다. 중간에 끊으면 서버는 처리를 마쳤는데 새 쿠키를 못 받아,
  // Refresh Token이 무효가 되어 로그인이 풀릴 수 있다
  const sendReissue = () => axiosInstance.post('/api/auth/reissue')

  // navigator.locks: 다른 탭이 재발급 중이면 끝날 때까지 기다린다
  // 이 기능이 없는 환경(https가 아닌 주소 등)에서는 기다리지 않고 바로 보낸다
  const request = navigator.locks ? navigator.locks.request('reissue', sendReissue) : sendReissue()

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
  // 이 요청을 보낸 계정. 401 뒤 재전송할 때 같은 계정인지 확인하는 데 쓴다
  config.sentSubject = token ? getTokenSubject(token) : null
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

    // 재발급으로 다른 계정이 되었으면 다시 보내지 않는다. 비밀번호 변경·탈퇴처럼 이전 계정이 입력한 내용이
    // 새 계정의 토큰으로 나가면 안 된다. 조회는 authStore가 이전 계정의 결과를 비우고 다시 불러온다
    if (config.sentSubject && config.sentSubject !== getTokenSubject(getAccessToken())) throw error

    return axiosInstance({ ...config, isRetry: true })
  },
)
export default axiosInstance
