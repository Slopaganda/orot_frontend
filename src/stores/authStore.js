import { create } from 'zustand'
import { setAccessTokenGetter, setAuthHandlers } from '../axios/axiosInstance.js'
import { PATH } from '../constants/paths.js'
import { LOGIN_PATH } from '../constants/role.js'

// 로그인 정보가 새로고침하면 사라지므로 localStorage보다 안전함
const useAuthStore = create((set) => ({
  accessToken: null,
  role: null,

  // 로그인 성공시 저장
  setAuth: ({ accessToken, role }) => set({ accessToken, role }),

  // 로그아웃시 삭제
  clearAuth: () => set({ accessToken: null, role: null }),
}))

// axios가 요청을 보낼 때마다 여기서 토큰을 꺼내 씀
setAccessTokenGetter(() => useAuthStore.getState().accessToken)

// 토큰 재발급 결과를 로그인 정보에 반영함
setAuthHandlers({
  onReissue: (data) => useAuthStore.getState().setAuth(data),
  onExpire: () => {
    const { role, clearAuth } = useAuthStore.getState()
    clearAuth()

    // 로그인했던 사람만 로그인 화면으로 보낸다
    if (role) window.location.replace(LOGIN_PATH[role] ?? PATH.LOGIN)
  },
})

export default useAuthStore
