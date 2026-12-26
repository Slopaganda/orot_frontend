import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import helperFace from '../../assets/chatbot/helper-face.webp'
import { CHATBOT_BUTTON_LABEL, CHATBOT_NAME } from '../../constants/chatbot.js'
import useAuthStore from '../../stores/authStore.js'
import { getTokenSubject } from '../../utils/jwt.js'
import useChatConversation from './hooks/useChatConversation.js'

// 창을 처음 열 때만 내려받는다
const ChatbotPanel = lazy(() => import('./ChatbotPanel.jsx'))

// 헤더의 챗봇 버튼. 로그인한 구직자에게만 보이고, 계정이 바뀌면 대화를 비운다
export default function ChatbotLauncher() {
  const isUser = useAuthStore((state) => state.role === 'USER')
  const memberId = useAuthStore((state) => getTokenSubject(state.accessToken))

  return isUser ? <Launcher key={memberId} /> : null
}

// 버튼과 창. 창을 닫아도 남도록 나누던 대화와 오리의 정지 상태는 여기서 들고 있다
// 모션 줄이기 설정이면 오리가 멈춘 채로 시작한다
function Launcher() {
  const [open, setOpen] = useState(false)
  const [duckPaused, setDuckPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const buttonRef = useRef(null)
  const chat = useChatConversation()

  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus()
  }, [])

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

      {open &&
        createPortal(
          <Suspense fallback={null}>
            <ChatbotPanel chat={chat} duckPaused={duckPaused} onDuckPausedChange={setDuckPaused} onClose={close} />
          </Suspense>,
          document.body,
        )}
    </>
  )
}
