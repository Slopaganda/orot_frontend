import { create } from 'zustand'
import { setAccessTokenGetter, setAuthHandlers } from '../axios/axiosInstance.js'

// 로그인 정보가 새로고침하면 사라지므로 localStorage보다 안전함
const useAuthStore = create((set) => ({
  // API 요청에 붙이는 토큰
  accessToken: null,
  // 로그인한 사람의 역할
  role: null,
  // 재발급 확인이 끝났는지
  initialized: false,

  // 재발급 확인이 끝났을 때 호출
  finishInit: () => set({ initialized: true }),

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
  // 로그인이 만료되면 로그인 정보만 비운다. 로그인 화면으로 보내는 일은 RequireRole이 한다
  onExpire: () => useAuthStore.getState().clearAuth(),
})

export default useAuthStore
