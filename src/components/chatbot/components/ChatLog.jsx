import { useEffect, useRef } from 'react'
import Button from '../../ui/Button.jsx'
import Message from '../../ui/Message.jsx'
import ChatEntry from './ChatEntry.jsx'

// 대화 내용. 새 말이 생기거나 넓은 화면(large)으로 바뀌면 마지막 질문이 위에 오도록 내린다
export default function ChatLog({ chat, large, onNavigate }) {
  const logRef = useRef(null)
  const { entries, waiting, busy, history } = chat
  const lastQuestion = entries.findLastIndex(({ role }) => role === 'user')

  useEffect(() => {
    const log = logRef.current
    const question = log.querySelector('[data-last-question]')
    if (question) log.scrollTop = question.offsetTop - 14
  }, [entries.length, waiting, large])

  return (
    <div
      ref={logRef}
      role="log"
      tabIndex={0}
      aria-label="대화 내용"
      className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pt-3.5 pb-2.5 outline-none @xl:gap-4 @xl:px-[max(1.5rem,calc(50%-20rem))] @xl:pt-6 focus-visible:ring-2 focus-visible:ring-point focus-visible:ring-inset"
    >
      {history.isLoading && <Message>지난 대화를 불러오는 중이에요.</Message>}
      {history.isError && (
        <Message>
          지난 대화를 불러오지 못했어요.
          <Button variant="outline" onClick={() => history.refetch()}>
            다시 시도
          </Button>
        </Message>
      )}

      {entries.map((entry, index) => (
        <ChatEntry
          key={entry.key}
          entry={entry}
          isLastQuestion={index === lastQuestion}
          showOptions={index === entries.length - 1 && !busy}
          onAction={chat.runAction}
          onNavigate={onNavigate}
        />
      ))}

      {waiting && (
        <p role="status" aria-label="답변을 쓰는 중" className="flex gap-1.5 py-2">
          {['', '[animation-delay:180ms]', '[animation-delay:360ms]'].map((delay) => (
            <span key={delay} className={`size-1.75 animate-pulse rounded-full bg-muted ${delay}`} />
          ))}
        </p>
      )}
    </div>
  )
}
