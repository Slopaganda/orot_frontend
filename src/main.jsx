import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.jsx'
import { isForbidden } from './utils/apiError.js'

// 조회가 403(ACCESS_DENIED)이면 화면에서 처리하지 않고 위로 던진다
// 받는 곳은 UserLayout, CorpLayout과 헤더 없는 화면의 ForbiddenBoundary
const queryClient = new QueryClient({
  defaultOptions: { queries: { throwOnError: isForbidden } },
})

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
)
