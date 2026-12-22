import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { reissue } from './axios/axiosInstance.js'
import WithdrawDoneDialog from './components/ui/account/WithdrawDoneDialog.jsx'
import AppRoutes from './routes/index.jsx'
import useAuthStore from './stores/authStore.js'

function App() {
  // 재발급 확인이 끝났다고 알리는 함수
  const finishInit = useAuthStore((state) => state.finishInit)

  // 새로고침하면 토큰이 사라지므로, 앱을 켤 때 쿠키로 다시 받아 온다
  useEffect(() => {
    reissue()
      .catch(() => {}) // 로그인하지 않은 사람은 실패하는게 정상
      .finally(finishInit) // 성공이든 실패든 확인은 끝났다
  }, [finishInit])

  return (
    <BrowserRouter>
      <AppRoutes />
      <WithdrawDoneDialog />
    </BrowserRouter>
  )
}

export default App
