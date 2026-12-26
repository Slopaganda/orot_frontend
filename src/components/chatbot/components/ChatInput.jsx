import { ArrowUp } from 'lucide-react'
import { useState } from 'react'
import { CHAT_MAX_LENGTH, CHATBOT_NAME } from '../../../constants/chatbot.js'

// 질문 입력칸. 답을 기다리는 동안(busy)에도 쓸 수 있지만 보내지는 않는다
export default function ChatInput({ placeholder, busy, onSubmit }) {
  const [draft, setDraft] = useState('')
  const canSend = draft.trim() !== '' && !busy

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSend) return
    onSubmit(draft.trim())
    setDraft('')
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex-none px-4 pt-2 pb-2.5 @xl:px-[max(1rem,calc(50%-21.25rem))] @xl:pb-4">
      <div className="flex items-center gap-1.5 rounded-full border border-field bg-surface py-1 pr-1 pl-4.5 focus-within:border-ink">
        <input
          aria-label={`${CHATBOT_NAME}에게 물어보기`}
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={CHAT_MAX_LENGTH}
          enterKeyHint="send"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label="보내기"
          disabled={!canSend}
          className="grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-ink text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-point disabled:cursor-default disabled:bg-gray-bg disabled:text-muted"
        >
          <ArrowUp aria-hidden="true" size={19} />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-muted">AI 답변은 틀릴 수 있어요. 중요한 내용은 화면에서 확인해 주세요.</p>
    </form>
  )
}
