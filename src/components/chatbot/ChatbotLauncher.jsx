import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import helperFace from '../../assets/chatbot/helper-face.webp'
import { CHATBOT_BUTTON_LABEL, CHATBOT_NAME } from '../../constants/chatbot.js'
import { PATH } from '../../constants/paths.js'
import useAuthStore from '../../stores/authStore.js'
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
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${CHATBOT_BUTTON_LABEL}, ${CHATBOT_NAME} 챗봇`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-field bg-surface text-[14.5px] font-bold text-ink aria-expanded:border-point aria-expanded:bg-point-light md:pr-4 md:pl-1.5"
      >
        <img src={helperFace} alt="" className="size-10.5 rounded-full md:size-8" />
        <span className="hidden md:inline">{CHATBOT_BUTTON_LABEL}</span>
      </button>

      {open && createPortal(<ChatbotPanel onClose={close} />, document.body)}
    </>
  )
}
