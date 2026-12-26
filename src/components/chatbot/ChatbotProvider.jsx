import { useState } from 'react'
import useAuthStore from '../../stores/authStore.js'
import { memberIdFromToken } from '../../utils/practiceDraft.js'
import useChatConversation from './hooks/useChatConversation.js'
import { ChatbotContext } from './hooks/useChatbotContext.js'
import ChatNavigationConfirm from './components/ChatNavigationConfirm.jsx'

// 챗봇 상태를 헤더의 작은 창과 크게 보기 페이지에 나눠 준다. 화면을 옮겨도 남도록 UserLayout에 둔다
export default function ChatbotProvider({ children }) {
  const memberId = useAuthStore((state) => (state.role === 'USER' ? memberIdFromToken(state.accessToken) : null))
  const chat = useChatConversation(memberId)
  const [open, setOpen] = useState(false)
  // 모션 줄이기 설정이면 오리가 멈춘 채로 시작한다
  const [duckPaused, setDuckPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  return (
    <ChatbotContext value={{ chat, open: open && memberId !== null, setOpen, duckPaused, setDuckPaused }}>
      {children}
      <ChatNavigationConfirm chat={chat} />
    </ChatbotContext>
  )
}
