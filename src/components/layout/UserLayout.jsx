import { Outlet } from 'react-router-dom'
import ChatbotProvider from '../chatbot/ChatbotProvider.jsx'
import ForbiddenBoundary from '../ui/guard/ForbiddenBoundary.jsx'
import UserHeader from './UserHeader.jsx'

// 구직자 화면의 틀. 기업 화면과 같은 회색 바탕에 헤더를 두고 아래에 각 화면을 넣는다
export default function UserLayout() {
  return (
    <div className="relative min-h-screen break-keep bg-canvas font-sans text-ink">
      <ChatbotProvider>
        <UserHeader />
        <main className="mx-auto max-w-340 px-4 pt-2 pb-12 md:px-6 lg:px-8">
          <ForbiddenBoundary>
            <Outlet />
          </ForbiddenBoundary>
        </main>
      </ChatbotProvider>
    </div>
  )
}
