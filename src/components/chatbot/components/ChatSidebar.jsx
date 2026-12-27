import { Plus, RotateCcw } from 'lucide-react'
import helperFace from '../../../assets/chatbot/helper-face.webp'
import { CHATBOT_NAME } from '../../../constants/chatbot.js'
import { useChatSessions } from '../../../hooks/useChatbot.js'
import { toWhenText } from '../utils/when.js'
import HelperDuck from './HelperDuck.jsx'
import ChatHeaderButton from './ChatHeaderButton.jsx'
import ChatSessionActions from './ChatSessionActions.jsx'

// 크게 보기 페이지의 왼쪽 칸. 새 대화 버튼과 지난 대화, 오리를 보여 주고 지금 보는 대화는 흰색으로 표시한다
export default function ChatSidebar({ chat }) {
  const { data = [], isError, refetch } = useChatSessions()
  const { view, sessionId, entries } = chat
  const talking = entries.length > 0 && view !== 'history'

  // 아직 저장되지 않은 대화는 첫 질문을 제목으로 맨 위에 보여 준다
  const firstQuestion = entries.find(({ role }) => role === 'user')?.text
  const isSaved = data.some((session) => session.sessionId === sessionId)
  const sessions = [
    ...(talking && firstQuestion && !isSaved ? [{ sessionId, title: firstQuestion, createdAt: null }] : []),
    ...data,
  ]

  return (
    <aside className="relative flex w-75 flex-none flex-col overflow-hidden rounded-[22px] bg-point-light pb-66 ring-1 ring-ink/5">
      <HelperDuck
        large
        busy={chat.busy}
        replyCount={chat.replyCount}
        onAsk={(question, purpose) => (question ? chat.ask(question, purpose) : chat.startConsult())}
      />

      <div className="relative flex h-16 flex-none items-center gap-2.5 px-4.5">
        <img src={helperFace} alt="" className="size-9 rounded-full" />
        <strong className="flex-1 text-base font-extrabold tracking-tight">{CHATBOT_NAME}</strong>
        <ChatHeaderButton icon={RotateCcw} label="처음으로" onClick={chat.showHome} />
      </div>
      <button
        type="button"
        onClick={chat.reset}
        className="relative mx-4 mt-1 inline-flex min-h-11 flex-none cursor-pointer items-center justify-center gap-2 rounded-full border border-field bg-surface text-sm font-bold hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-point"
      >
        <Plus aria-hidden="true" size={17} />새 대화
      </button>

      <h2 className="relative mx-5.5 mt-4.5 mb-1.5 flex-none text-[13px] font-bold text-label">지난 대화</h2>
      <ul className="relative flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain px-2.5 pb-1">
        {sessions.map((session) => {
          const isCurrent = talking && session.sessionId === sessionId
          return (
            <li key={session.sessionId ?? 'new'} className="flex flex-none items-center">
              <button
                type="button"
                aria-current={isCurrent || undefined}
                onClick={() => isCurrent ? chat.continueConversation() : chat.resume(session.sessionId, session.purpose)}
                className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-1.5 text-left hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-point aria-[current]:bg-surface"
              >
                <span className="min-w-0 flex-1 truncate text-sm font-semibold tracking-tight">{session.title}</span>
                <span className="flex-none text-xs text-label">
                  {session.createdAt ? toWhenText(session.createdAt) : '방금'}
                </span>
              </button>
              {session.sessionId != null && <ChatSessionActions session={session} chat={chat} />}
            </li>
          )
        })}
      </ul>
      {isError && (
        <p className="relative mx-5.5 mt-1 text-[13px] text-label">
          지난 대화를 불러오지 못했어요.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-bold text-ink underline">
            다시 시도
          </button>
        </p>
      )}
    </aside>
  )
}
