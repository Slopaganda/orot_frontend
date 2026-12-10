import { create } from 'zustand'
import { setAccessTokenGetter } from '../api/axiosInstance.js'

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

export default useAuthStore
