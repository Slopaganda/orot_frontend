import { create } from 'zustand'
import { setAccessTokenGetter, setAuthHandlers } from '../axios/axiosInstance.js'
import queryClient from '../queryClient.js'
import { getTokenSubject } from '../utils/jwt.js'

// 로그인 정보가 새로고침하면 사라지므로 localStorage보다 안전함
const useAuthStore = create((set) => ({
  // API 요청에 붙이는 토큰
  accessToken: null,

  // 로그인한 사람의 역할
  role: null,

  // 로그인 상태 확인이 끝났는지
  initialized: false,

  // 재발급 확인이 끝났을 때 호출
  finishInit: () => set({ initialized: true }),

  // 로그인 성공시 저장
  setAuth: ({ accessToken, role }) => set({ accessToken, role, initialized: true }),

  // 로그아웃시 삭제
  clearAuth: () => set({ accessToken: null, role: null, initialized: true }),

  // 탈퇴가 끝났지만 완료 창을 아직 확인하지 않았을 때 { subject: 탈퇴한 회원 번호 }, 아니면 null
  // 화면이 사라져도 남도록 화면이 아니라 여기에 둔다
  withdrawn: null,
  setWithdrawn: (subject) => set({ withdrawn: { subject } }),
  clearWithdrawn: () => set({ withdrawn: null }),
}))

// axios가 요청을 보낼 때마다 여기서 토큰을 꺼내 씀
setAccessTokenGetter(() => useAuthStore.getState().accessToken)

// 재발급에 성공했을 때와 로그인이 만료됐을 때 할 일을 axios에 연결함
setAuthHandlers({
  // 토큰 재발급 결과를 로그인 정보에 반영함
  onReissue: (data) => {
    // 이전 토큰과 새 토큰의 계정이 다른지 본다. 다른 탭에서 다른 계정으로 로그인하면 다르다
    const { accessToken, setAuth } = useAuthStore.getState()
    const isOtherAccount = accessToken && getTokenSubject(accessToken) !== getTokenSubject(data.accessToken)

    // 새 토큰을 먼저 저장한다. 다시 불러오는 조회가 새 계정으로 나간다
    setAuth(data)

    // 계정이 다르면 이전 계정의 조회 결과를 지우고 다시 불러온다
    if (isOtherAccount) void queryClient.resetQueries()
  },
  // 로그인이 만료되면 로그인 정보와 이전 계정의 조회 결과를 비운다.
  onExpire: () => {
    // 로그인했던 사람의 토큰. 처음부터 로그인하지 않은 방문자는 없다
    const { accessToken, clearAuth } = useAuthStore.getState()
    clearAuth()

    // 로그인했던 사람만 비운다. 방문자의 조회까지 지우면 열려 있는 공개 화면의 조회가 끊긴다
    if (accessToken) {
      // 진행 중인 조회를 멈춘다
      void queryClient.cancelQueries()
      // 받아 둔 조회 결과를 모두 지운다
      queryClient.clear()
    }
  },
})

export default useAuthStore
