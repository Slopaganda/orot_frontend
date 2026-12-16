import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { reissue } from './axios/axiosInstance.js'
import AppRoutes from './routes/index.jsx'

function App() {
  // 새로고침하면 토큰이 사라지므로, 앱을 켤 때 쿠키로 다시 받아 온다
  useEffect(() => {
    reissue().catch(() => {}) // 로그인하지 않은 사람은 실패하는게 정상
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
