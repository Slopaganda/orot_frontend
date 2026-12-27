import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { useDeleteChatSession, useRenameChatSession } from '../../../hooks/useChatbot.js'
import { errorMessage } from '../../../utils/apiError.js'
import Button from '../../ui/Button.jsx'
import ConfirmDialog from '../../ui/ConfirmDialog.jsx'
import Input from '../../ui/Input.jsx'

export default function ChatSessionActions({ session, chat }) {
  const [mode, setMode] = useState(null)
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const menuId = useId()
  const menuRef = useRef(null)
  const rename = useRenameChatSession()
  const remove = useDeleteChatSession()
  const pending = rename.isPending || remove.isPending
  const isCurrent = session.sessionId === chat.sessionId

  const open = (next) => {
    menuRef.current.hidePopover()
    setTitle(session.title)
    setError('')
    setMode(next)
  }

  const save = async (event) => {
    event.preventDefault()
    if (pending || !title.trim()) return
    setError('')
    try {
      await rename.mutateAsync({ sessionId: session.sessionId, title: title.trim() })
      setMode(null)
    } catch (error) {
      setError(errorMessage(error, '대화 제목을 바꾸지 못했어요. 다시 시도해 주세요.'))
    }
  }

  const deleteSession = async () => {
    if (pending) return
    setError('')
    try {
      await remove.mutateAsync(session.sessionId)
      chat.sessionDeleted(session.sessionId)
      setMode(null)
    } catch (error) {
      setError(errorMessage(error, '대화를 삭제하지 못했어요. 다시 시도해 주세요.'))
    }
  }

  return (
    <>
      <div className="flex-none self-center">
        <button type="button" popoverTarget={menuId} aria-label={`${session.title} 대화 관리`} className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-point"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            setPosition({ top: Math.min(rect.bottom, window.innerHeight - 88), left: Math.max(8, Math.min(rect.right - 144, window.innerWidth - 152)) })
          }}>
          <Ellipsis size={18} aria-hidden="true" />
        </button>
        <div ref={menuRef} id={menuId} popover="auto" style={position} className="fixed inset-auto m-0 w-36 rounded-xl border border-line bg-surface p-1 text-ink shadow-lg">
          <Button variant="text" size="sm" className="flex w-full items-center gap-2 text-left" onClick={() => open('rename')}><Pencil size={14} aria-hidden="true" />이름 변경</Button>
          <Button variant="text" size="sm" className="flex w-full items-center gap-2 text-left" disabled={isCurrent && chat.busy} onClick={() => open('delete')}><Trash2 size={14} aria-hidden="true" />삭제</Button>
        </div>
      </div>
      {mode && (
        <ConfirmDialog
          id={`chat-session-${session.sessionId}`}
          title={mode === 'rename' ? '대화 이름 변경' : '대화를 삭제할까요?'}
          description={mode === 'delete' ? '대화 내용이 모두 삭제되고 복구할 수 없어요. 현재 대화라면 진행 중인 상담도 종료돼요.' : undefined}
          dismissible={!pending}
          onCancel={() => setMode(null)}
        >
          {mode === 'rename' ? (
            <form onSubmit={save} className="flex flex-col gap-2">
              <label htmlFor={`chat-title-${session.sessionId}`} className="text-sm text-label">대화 제목</label>
              <Input id={`chat-title-${session.sessionId}`} value={title} maxLength={50} disabled={pending} onChange={(event) => setTitle(event.target.value)} required />
              {error && <p role="alert" className="text-sm text-error-ink">{error}</p>}
              <Button type="submit" disabled={pending || !title.trim()}>{pending ? '저장 중…' : '저장'}</Button>
            </form>
          ) : (
            <>
              {error && <p role="alert" className="text-sm text-error-ink">{error}</p>}
              <Button variant="danger" disabled={pending} onClick={deleteSession}>{pending ? '삭제 중…' : '삭제'}</Button>
            </>
          )}
          <Button variant="outline" disabled={pending} onClick={() => setMode(null)}>취소</Button>
        </ConfirmDialog>
      )}
    </>
  )
}
