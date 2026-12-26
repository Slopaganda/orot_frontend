import { useChatSessions } from '../../../hooks/useChatbot.js'
import { toDayText } from '../../../utils/date.js'
import Button from '../../ui/Button.jsx'
import Message from '../../ui/Message.jsx'

// 오늘이면 '오후 3:20', 아니면 '12.24'
const toWhenText = (createdAt) => {
  const date = new Date(createdAt)
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
    : toDayText(date)
}

// 지난 대화 목록. 고르면 onSelect(sessionId)를 부른다
export default function ChatHistory({ onSelect }) {
  const { data, isPending, isError, refetch } = useChatSessions()

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-3.5 pb-2">
      <h2 className="mx-2 text-[26px] leading-tight font-extrabold tracking-[-0.04em]">지난 대화</h2>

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
        <ul className="mt-4 flex-none overflow-hidden rounded-[22px] bg-surface shadow-lg ring-1 ring-ink/5">
          {data.map(({ sessionId, title, createdAt }) => (
            <li key={sessionId} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => onSelect(sessionId)}
                className="flex min-h-15 w-full cursor-pointer items-center gap-3.5 px-5 py-2.5 text-left hover:bg-point-light focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-point"
              >
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight">{title}</span>
                <span className="flex-none text-[13px] text-muted">{toWhenText(createdAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
