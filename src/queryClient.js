import { QueryClient } from '@tanstack/react-query'
import { isForbidden } from './utils/apiError.js'

// 앱 전체가 같이 쓰는 QueryClient
// 403이면 화면에서 처리하지 않고 위로 던진다
const queryClient = new QueryClient({
  defaultOptions: { queries: { throwOnError: isForbidden } },
})

export default queryClient
