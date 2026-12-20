import { Outlet } from 'react-router-dom'
import { BACKDROP } from '../../constants/backdrop.js'
import ForbiddenBoundary from '../ui/guard/ForbiddenBoundary.jsx'
import AdminHeader from './AdminHeader.jsx'

// 관리자 화면의 틀. 위에 헤더를 두고 아래에 각 화면을 넣는다
export default function AdminLayout() {
  return (
    <div className="relative min-h-screen break-keep font-sans text-ink" style={{ background: BACKDROP }}>
      <AdminHeader />
      <main className="mx-auto max-w-340 px-4 py-4 md:px-6 md:py-6 lg:px-8">
        <ForbiddenBoundary>
          <Outlet />
        </ForbiddenBoundary>
      </main>
    </div>
  )
}
