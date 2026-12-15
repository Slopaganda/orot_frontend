import { Outlet } from 'react-router-dom'
import { BACKDROP } from '../../constants/backdrop.js'
import UserHeader from './UserHeader.jsx'

// 구직자 화면의 틀. 위에 헤더를 두고 아래에 각 화면을 끼운다
export default function UserLayout() {
  return (
    <div className="relative min-h-screen break-keep font-sans text-ink" style={{ background: BACKDROP }}>
      <UserHeader />
      <main className="mx-auto max-w-340 px-8 py-6">
        <Outlet />
      </main>
    </div>
  )
}
