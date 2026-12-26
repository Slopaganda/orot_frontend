import { MessageSquareText, RotateCcw } from 'lucide-react'
import helperFace from '../../../assets/chatbot/helper-face.webp'
import { CHATBOT_NAME } from '../../../constants/chatbot.js'
import useChatbotContext from '../hooks/useChatbotContext.js'
import { STEPS } from '../utils/consult.js'
import { MENUS } from '../utils/questions.js'
import ChatHeaderButton from './ChatHeaderButton.jsx'
import ChatHistory from './ChatHistory.jsx'
import ChatHome from './ChatHome.jsx'
import ChatInput from './ChatInput.jsx'
import ChatLog from './ChatLog.jsx'
import ConsultLane from './ConsultLane.jsx'
import ConsultPond from './ConsultPond.jsx'

// 대화 칸. 작은 창과 크게 보기 페이지가 같이 쓴다. children은 위쪽 오른쪽 끝에 놓을 버튼
// large는 옆에 지난 대화 칸(ChatSidebar)이 있을 때 true. 이름, 지난 대화, 처음으로는 그쪽에 있어 여기서 뺀다
export default function ChatView({ large = false, onNavigate, children }) {
  const { chat, duckPaused, setDuckPaused } = useChatbotContext()
  const { picks } = chat
  const view = large && chat.view === 'history' ? 'home' : chat.view
  const isHome = view === 'home' || view in MENUS
  const consulting = view === 'consult'
  const consultDone = picks.length >= STEPS.length
  const placeholders = {
    GUIDE: '오롯 이용 방법을 물어보세요',
    PROBLEM: '원하는 분야나 기술을 알려 주세요',
    FIELD: '관심 분야나 경험을 알려 주세요',
    COMFORT: '편하게 이야기해 주세요',
    AUTO: '무엇이든 물어보세요',
  }

  return (
    <div className="@container relative flex min-h-0 min-w-0 flex-1 flex-col">
      {isHome && (
        <ChatHome
          chat={chat}
          menu={MENUS[view]}
          large={large}
          duckPaused={duckPaused}
          onDuckPausedChange={setDuckPaused}
        />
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
            <ChatHeaderButton icon={MessageSquareText} label="지난 대화" onClick={chat.showHistory} />
          )}
          {!large && !isHome && <ChatHeaderButton icon={RotateCcw} label="처음으로" onClick={chat.showHome} />}
          {children}
        </div>
      </header>

      {consulting && (large ? <ConsultLane picks={picks} /> : <ConsultPond picks={picks} />)}
      {(view === 'chat' || consulting) && <ChatLog chat={chat} large={large} onNavigate={onNavigate} />}
      {view === 'history' && <ChatHistory chat={chat} />}

      <ChatInput
        placeholder={consulting && !consultDone ? '직접 써도 돼요' : placeholders[chat.purpose] ?? placeholders.AUTO}
        draft={chat.draft}
        onDraftChange={chat.setDraft}
        busy={chat.busy}
        onSubmit={chat.submit}
      />
    </div>
  )
}
