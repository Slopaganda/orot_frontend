import { useEffect, useRef, useState } from 'react'

// 글 입력칸의 틀. 테두리 하나 안에 위쪽 도구 줄(toolbar)과 입력칸을 묶는다
// empty를 넘기면 글이 비어 있을 때 입력칸 대신 안내 화면을 보여 주고, [작성 시작하기]를 누르면 입력칸으로 바뀐다
// - empty: { icon(lucide 아이콘), text(줄바꿈은 \n) }
export default function EditorFrame({ id, value, onChange, placeholder, toolbar, empty, className = '' }) {
  const textareaRef = useRef(null)

  // 작성 시작하기를 눌렀는지. 한 번 시작하면 글을 다 지워도 입력칸이 그대로 남는다
  const [started, setStarted] = useState(false)
  const showEmpty = empty && value === '' && !started

  // 시작하기를 누르면 입력칸에 바로 커서를 둔다
  useEffect(() => {
    if (started) textareaRef.current?.focus()
  }, [started])

  const EmptyIcon = empty?.icon

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-line focus-within:ring-1 focus-within:ring-ink ${className}`}
    >
      {/* 위쪽 도구 줄. 안에 둔 내용이 양 끝으로 갈라져 놓인다 */}
      <div className="flex min-h-[47px] flex-none items-center justify-between border-b border-line bg-canvas py-1.5 pl-4 pr-2.5">{toolbar}</div>

      {showEmpty ? (
        // 안내 화면: 아이콘·문구·버튼을 가운데에 세로로 놓는다
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-[18px] text-center">
          <EmptyIcon aria-hidden="true" size={44} strokeWidth={1.75} className="text-muted/50" />
          <p className="mt-3 whitespace-pre-line text-[14.5px] font-semibold leading-[1.7] text-muted/75">{empty.text}</p>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="mt-3.5 min-h-9 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-bold"
          >
            작성 시작하기
          </button>
        </div>
      ) : (
        // 입력칸. 틀 안을 채우고, 글이 길어지면 안에서 스크롤된다
        <textarea
          ref={textareaRef}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-0 w-full flex-1 resize-none p-4 text-sm leading-7 outline-none"
        />
      )}
    </div>
  )
}
