import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import helperFace from '../../assets/chatbot/helper-face.webp'
import { CHATBOT_BUTTON_LABEL, CHATBOT_NAME } from '../../constants/chatbot.js'
import { PATH } from '../../constants/paths.js'
import useAuthStore from '../../stores/authStore.js'
import Button from '../ui/Button.jsx'
import ChatbotPanel from './ChatbotPanel.jsx'
import useChatbotContext from './hooks/useChatbotContext.js'

// 헤더의 챗봇 버튼과 작은 창. 로그인한 구직자에게만 보이고, 크게 보기 페이지에서는 숨긴다
export default function ChatbotLauncher() {
  const isUser = useAuthStore((state) => state.role === 'USER')
  const { pathname } = useLocation()
  const { open, setOpen } = useChatbotContext()
  const buttonRef = useRef(null)

  if (!isUser || pathname === PATH.CHAT) return null

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  return (
    <>
      <Button
        ref={buttonRef}
        variant="outline"
        aria-label={`${CHATBOT_BUTTON_LABEL}, ${CHATBOT_NAME} 챗봇`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2"
      >
        <img src={helperFace} alt="" className="size-8 rounded-full" />
        <span className="hidden md:inline">{CHATBOT_BUTTON_LABEL}</span>
      </Button>

      {open && createPortal(<ChatbotPanel onClose={close} />, document.body)}
    </>
  )
}
