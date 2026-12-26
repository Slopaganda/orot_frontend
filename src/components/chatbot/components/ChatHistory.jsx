import { useChatSessions } from '../../../hooks/useChatbot.js'
import Button from '../../ui/Button.jsx'
import Message from '../../ui/Message.jsx'
import { toWhenText } from '../utils/when.js'
import ChatSessionActions from './ChatSessionActions.jsx'

// 지난 대화 목록. 고르면 onSelect(sessionId)를 부른다
export default function ChatHistory({ chat }) {
  const { data, isPending, isError, refetch } = useChatSessions()

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-3.5 pb-2">
      <h2 className="mx-2 text-[26px] leading-tight font-extrabold tracking-[-0.04em]">지난 대화</h2>
      {chat.entries.length > 0 && <Button variant="text" onClick={chat.continueConversation}>대화로 돌아가기</Button>}

      {isPending && <Message>지난 대화를 불러오는 중이에요.</Message>}
      {isError && (
        <Message>
          지난 대화를 불러오지 못했어요.
          <Button variant="outline" onClick={() => refetch()}>
            다시 시도
          </Button>
        </Message>
      )}
      {data?.length === 0 && (
        <Message>
          <p>
            아직 나눈 대화가 없어요.
            <br />
            아래에 궁금한 걸 적어 보세요.
          </p>
        </Message>
      )}
      {data?.length > 0 && (
        <ul className="mt-4 flex-none rounded-[22px] bg-surface shadow-lg ring-1 ring-ink/5">
          {data.map(({ sessionId, title, createdAt, purpose }) => (
            <li key={sessionId} className="flex items-center border-b border-line pr-2 last:border-b-0">
              <button
                type="button"
                onClick={() => chat.resume(sessionId, purpose)}
                className="flex min-h-15 min-w-0 flex-1 cursor-pointer items-center gap-3.5 px-5 py-2.5 text-left hover:bg-point-light focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-point"
              >
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight">{title}</span>
                <span className="flex-none text-[13px] text-muted">{toWhenText(createdAt)}</span>
              </button>
              <ChatSessionActions session={{ sessionId, title, createdAt }} chat={chat} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
