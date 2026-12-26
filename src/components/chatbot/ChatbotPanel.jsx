import { Maximize2, MessageSquareText, Minimize2, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import helperFace from '../../assets/chatbot/helper-face.webp'
import { CHATBOT_NAME } from '../../constants/chatbot.js'
import ChatHistory from './components/ChatHistory.jsx'
import ChatHome from './components/ChatHome.jsx'
import ChatInput from './components/ChatInput.jsx'
import ChatLog from './components/ChatLog.jsx'
import ChatSidebar from './components/ChatSidebar.jsx'
import ConsultLane from './components/ConsultLane.jsx'
import ConsultPond from './components/ConsultPond.jsx'
import useIsWide from './hooks/useIsWide.js'
import { STEPS } from './utils/consult.js'

const ICON_BUTTON =
  'grid size-11 flex-none cursor-pointer place-items-center rounded-full text-label hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-point'

const SMALL_WINDOW =
  'inset-0 sm:inset-auto sm:top-19 sm:right-[max(1rem,calc((100%-81rem)/2))] sm:h-[min(730px,calc(100dvh-5.75rem))] sm:w-105 sm:rounded-[28px]'
const LARGE_WINDOW = 'inset-0 m-auto h-[min(780px,calc(100dvh-3rem))] w-[min(1120px,calc(100%-3rem))] rounded-[28px]'

// 이 폭(sm)보다 좁으면 창이 화면을 가득 채운다
const isFloating = () => window.matchMedia('(min-width: 40rem)').matches

// 챗봇 창. chat은 useChatConversation이 돌려준 대화 상태와 동작
// 넓은 화면에서는 '크게 보기'로 가운데 큰 창에서 이어서 볼 수 있다. 지난 대화는 큰 창에서는 왼쪽 칸에 늘 보인다
export default function ChatbotPanel({ chat, duckPaused, onDuckPausedChange, onClose }) {
  const navigate = useNavigate()
  const panelRef = useRef(null)
  const { key: locationKey } = useLocation()
  const [expanded, setExpanded] = useState(false)
  const [openedAt, setOpenedAt] = useState(locationKey)
  const large = useIsWide() && expanded
  const { picks, entries, waiting } = chat
  const view = large && chat.view === 'history' ? 'home' : chat.view
  const consulting = view === 'consult'
  const consultDone = picks.length >= STEPS.length

  // 뒤로 가기로 화면이 바뀌어도 큰 창이 새 화면을 가리지 않게 작게 줄인다
  if (openedAt !== locationKey) {
    setOpenedAt(locationKey)
    setExpanded(false)
  }

  // 창이 열리거나, 누른 버튼이 화면이 바뀌며 사라지면 초점을 창에 둔다. 그래야 Esc와 Tab이 창 안에서 이어진다
  // 입력칸에 두면 모바일에서 키보드가 바로 올라온다
  useEffect(() => {
    if (!panelRef.current.contains(document.activeElement)) panelRef.current.focus()
  }, [view, large, entries.length, waiting])

  // 다른 화면으로 이동한다. 창이 화면을 가득 채우고 있으면 가려지지 않게 닫는다
  const goTo = (path) => {
    navigate(path)
    if (!isFloating()) onClose()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !e.nativeEvent.isComposing) onClose()

    // 창이 화면을 가득 채우거나 큰 창이면 Tab이 가려진 페이지로 나가지 않게 창 안에서 돌린다
    if (e.key !== 'Tab' || (isFloating() && !large)) return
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

  const SizeIcon = large ? Minimize2 : Maximize2
  const sizeLabel = large ? '작게 보기' : '크게 보기'

  return (
    <>
      {large && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-ink/40" />}

      <div
        ref={panelRef}
        role="dialog"
        aria-label={CHATBOT_NAME}
        aria-modal={large || undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={`fixed z-40 flex overflow-hidden bg-canvas font-sans break-keep text-ink shadow-2xl ring-1 ring-ink/8 outline-none transition duration-300 starting:translate-y-2 starting:opacity-0 ${large ? LARGE_WINDOW : SMALL_WINDOW}`}
      >
        {large && <ChatSidebar chat={chat} />}

        <div className="@container relative flex min-w-0 flex-1 flex-col">
          {view === 'home' && (
            <ChatHome chat={chat} large={large} duckPaused={duckPaused} onDuckPausedChange={onDuckPausedChange} />
          )}

          <header className="relative z-10 order-first flex h-16 flex-none items-center gap-2.5 pr-2.5 pl-4.5">
            {!large && <img src={helperFace} alt="" className="size-9 rounded-full" />}
            <strong className="flex-1 text-base font-extrabold tracking-tight">{!large && CHATBOT_NAME}</strong>
            {consulting && (
              <span className="text-[13px] font-semibold whitespace-nowrap text-muted">
                {consultDone ? '상담 완료' : `질문 ${picks.length + 1} / ${STEPS.length}`}
              </span>
            )}
            <div className="flex">
              {!large && view !== 'history' && (
                <button type="button" aria-label="지난 대화" title="지난 대화" onClick={chat.showHistory} className={ICON_BUTTON}>
                  <MessageSquareText aria-hidden="true" size={20} />
                </button>
              )}
              {!large && view !== 'home' && (
                <button type="button" aria-label="처음으로" title="처음으로" onClick={chat.reset} className={ICON_BUTTON}>
                  <RotateCcw aria-hidden="true" size={19} />
                </button>
              )}
              <button
                type="button"
                aria-label={sizeLabel}
                title={sizeLabel}
                onClick={() => setExpanded(!large)}
                className={`${ICON_BUTTON} max-lg:hidden`}
              >
                <SizeIcon aria-hidden="true" size={19} />
              </button>
              <button type="button" aria-label={`${CHATBOT_NAME} 닫기`} title="닫기" onClick={onClose} className={ICON_BUTTON}>
                <X aria-hidden="true" size={21} />
              </button>
            </div>
          </header>

          {consulting && (large ? <ConsultLane picks={picks} /> : <ConsultPond picks={picks} />)}
          {(view === 'chat' || consulting) && <ChatLog chat={chat} large={large} onNavigate={goTo} />}
          {view === 'history' && <ChatHistory onSelect={chat.resume} />}

          <ChatInput
            placeholder={consulting && !consultDone ? '직접 써도 돼요' : '무엇이든 물어보세요'}
            busy={chat.busy}
            onSubmit={chat.submit}
          />
        </div>
      </div>
    </>
  )
}
