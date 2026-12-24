import { Outlet } from 'react-router-dom'
import ForbiddenBoundary from '../ui/guard/ForbiddenBoundary.jsx'
import CorpHeader from './CorpHeader.jsx'

// 기업 화면의 틀. 위에 헤더를 두고 아래에 각 화면을 넣는다
export default function CorpLayout() {
  return (
    <div className="relative min-h-screen break-keep bg-corp-canvas font-sans text-ink">
      <CorpHeader />
      <main className="mx-auto max-w-340 px-4 pt-2 pb-12 md:px-6 lg:px-8">
        <ForbiddenBoundary>
          <Outlet />
        </ForbiddenBoundary>
      </main>
    </div>
  )
}
