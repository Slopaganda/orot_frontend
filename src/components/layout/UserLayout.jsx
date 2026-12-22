import { Outlet } from 'react-router-dom'
import ForbiddenBoundary from '../ui/guard/ForbiddenBoundary.jsx'
import UserHeader from './UserHeader.jsx'

// 구직자 화면의 틀. 구직자 메인과 같은 크림색 바탕에 헤더를 두고 아래에 각 화면을 넣는다
export default function UserLayout() {
  return (
    <div className="relative min-h-screen break-keep bg-cream font-sans text-ink">
      <UserHeader />
      <main className="mx-auto max-w-340 px-4 py-4 md:px-6 md:py-6 lg:px-8">
        <ForbiddenBoundary>
          <Outlet />
        </ForbiddenBoundary>
      </main>
    </div>
  )
}
