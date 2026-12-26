import { Maximize2, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CHATBOT_NAME } from '../../constants/chatbot.js'
import { PATH } from '../../constants/paths.js'
import ChatHeaderButton from './components/ChatHeaderButton.jsx'
import ChatView from './components/ChatView.jsx'
import useChatbotContext from './hooks/useChatbotContext.js'

// 이 폭(sm)보다 좁으면 창이 화면을 가득 채운다
const isFloating = () => window.matchMedia('(min-width: 40rem)').matches

// 챗봇의 작은 창. 넓은 화면에서는 '크게 보기'로 하던 대화를 페이지(ChatPage)에서 이어 볼 수 있다
export default function ChatbotPanel({ onClose }) {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const panelRef = useRef(null)
  const { chat, setOpen } = useChatbotContext()
  const { view, entries, waiting } = chat

  // 창이 열리거나, 누른 버튼이 화면이 바뀌며 사라지면 초점을 창에 둔다. 그래야 Esc와 Tab이 창 안에서 이어진다
  // 입력칸에 두면 모바일에서 키보드가 바로 올라온다
  useEffect(() => {
    if (!panelRef.current.contains(document.activeElement)) panelRef.current.focus()
  }, [view, entries.length, waiting])

  // 다른 화면으로 이동한다. 창이 화면을 가득 채우고 있으면 가려지지 않게 닫는다
  const goTo = (path) => {
    navigate(path)
    if (!isFloating()) onClose()
  }

  // from은 '작게 보기'를 누르면 돌아올 화면이다
  const expand = () => {
    setOpen(false)
    navigate(PATH.CHAT, { state: { from: pathname + search } })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !e.nativeEvent.isComposing) onClose()

    // 창이 화면을 가득 채우면 Tab이 가려진 페이지로 나가지 않게 창 안에서 돌린다
    if (e.key !== 'Tab' || isFloating()) return
    const targets = panelRef.current.querySelectorAll('button:enabled, input, [tabindex="0"]')
    const first = targets[0]
    const last = targets[targets.length - 1]
    const atStart = document.activeElement === first || document.activeElement === panelRef.current
    if (e.shiftKey ? atStart : document.activeElement === last) {
      e.preventDefault()
      const target = e.shiftKey ? last : first
      target.focus()
    }
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={CHATBOT_NAME}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-canvas font-sans break-keep text-ink shadow-2xl ring-1 ring-ink/8 outline-none transition duration-300 starting:translate-y-2 starting:opacity-0 sm:inset-auto sm:top-19 sm:right-[max(1rem,calc((100%-81rem)/2))] sm:h-[min(730px,calc(100dvh-5.75rem))] sm:w-105 sm:rounded-[28px]"
    >
      <ChatView onNavigate={goTo}>
        <ChatHeaderButton icon={Maximize2} label="크게 보기" onClick={expand} className="max-lg:hidden" />
        <ChatHeaderButton icon={X} label={`${CHATBOT_NAME} 닫기`} onClick={onClose} />
      </ChatView>
    </div>
  )
}
