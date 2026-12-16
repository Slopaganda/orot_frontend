import { Navigate, Outlet } from 'react-router-dom'
import { HOME_PATH, LOGIN_PATH } from '../constants/role.js'
import useAuthStore from '../stores/authStore.js'

// 로그인하지 않았으면 role에 해당하는 로그인 화면으로 이동한다
// 로그인은 했지만 역할이 다르면 자기 역할의 홈 화면으로 이동한다
export default function RequireRole({ role }) {
  // 로그인한 사람의 역할. ('USER' 또는 'COMPANY')
  const myRole = useAuthStore((state) => state.role)

  // 재발급 확인이 끝났는지
  const initialized = useAuthStore((state) => state.initialized)

  // 확인 중인 경우: 새로고침 직후에는 role이 비어 있어도 로그인한 사람일 수 있다
  // 틀리게 판단해 이동시키지 않도록, 확인이 끝날 때까지 아무것도 그리지 않고 기다린다
  if (!initialized) return null

  // 로그인하지 않은 경우
  if (!myRole) return <Navigate to={LOGIN_PATH[role]} replace />

  // 로그인은 했지만 역할이 다른 경우
  if (myRole !== role) return <Navigate to={HOME_PATH[myRole]} replace />

  // 로그인했고 역할도 맞는 경우
  return <Outlet />
}
