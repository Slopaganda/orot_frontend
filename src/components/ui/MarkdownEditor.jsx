import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Button from './Button.jsx'
import Markdown from './Markdown.jsx'
import { MARKDOWN_TOOLS } from '../../utils/markdownTools.js'

// 마크다운 글 입력칸. 테두리 하나 안에 위쪽 도구 줄(서식 버튼, 편집·미리보기 전환)과 입력칸을 묶는다
// - id: 입력칸의 id. 이름표(label)와 이을 때 쓴다
// - value, onChange: 글과 글이 바뀔 때 실행할 동작. 예) onChange('새 글')
// - lead: 도구 줄 왼쪽에 둘 내용. 없으면 비워 둔다
// - empty: 비어 있을 때 보여 줄 안내. { icon, text }
// - onStart: [작성 시작하기]를 눌렀을 때 실행할 동작. 예) 입력칸에 기본 틀을 채운다
// - maxLength: 쓸 수 있는 최대 글자 수. 없으면 제한하지 않는다
// - corner: 입력칸 오른쪽 아래에 띄울 작은 내용. 예) 글자 수
// - readOnly: true면 글을 고칠 수 없다
export default function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
  lead,
  empty,
  onStart,
  maxLength,
  corner,
  readOnly = false,
  className = '',
}) {
  const EmptyIcon = empty?.icon

  // 입력칸을 직접 가리키는 손잡이. 도구가 글의 선택 범위를 읽고 바꿀 때, 커서를 둘 때 쓴다
  const textareaRef = useRef(null)

  // 작성 시작하기를 눌렀는지(이미 글이 있으면 시작한 것으로 본다). 한 번 시작하면 글을 다 지워도 입력칸이 그대로 남는다
  const [started, setStarted] = useState(value !== '')

  // 미리보기를 보고 있는지
  const [preview, setPreview] = useState(false)

  // 안내 화면을 보일지. 아직 시작하기를 누르지 않았을 때만 보인다
  const showEmpty = empty && value === '' && !started && !preview

  // 시작하기를 누르면 입력칸에 바로 커서를 둔다
  useEffect(() => {
    if (started) textareaRef.current?.focus()
  }, [started])

  // 도구를 누르면 고른 글에 서식 기호를 붙이고, 붙인 글을 다시 선택해 둔다
  const applyTool = (apply) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const next = apply(value, textarea.selectionStart, textarea.selectionEnd)
    if (maxLength && next.value.length > maxLength) return
    flushSync(() => onChange(next.value))
    textarea.focus()
    textarea.setSelectionRange(next.start, next.end)
  }

  const segment =
    'cursor-pointer rounded-md px-2.5 py-1 text-[12.5px] font-bold text-muted aria-pressed:bg-ink aria-pressed:text-surface'

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-line focus-within:ring-1 focus-within:ring-ink ${className}`}
    >
      {/* 위쪽 도구 줄: 왼쪽 안내, 오른쪽 서식 버튼과 편집·미리보기 전환 */}
      <div className="flex h-13 flex-none items-center justify-between gap-3 border-b border-line bg-canvas py-1.5 pl-4 pr-2.5">
        <span className="flex min-w-0 items-center gap-2">{lead}</span>

        <div className="flex flex-none items-center gap-0.5">
          {MARKDOWN_TOOLS.map(({ label, Icon, apply }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => applyTool(apply)}
              disabled={readOnly || preview || showEmpty}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Icon aria-hidden="true" size={17} strokeWidth={2} />
            </button>
          ))}

          <div
            role="group"
            aria-label="보기"
            className="ml-2 inline-flex gap-0.5 rounded-lg border border-line bg-surface p-0.5"
          >
            <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)} className={segment}>
              편집
            </button>
            <button type="button" aria-pressed={preview} onClick={() => setPreview(true)} className={segment}>
              미리보기
            </button>
          </div>
        </div>
      </div>

      {/* 안내 화면과 입력칸은 이 자리를 채우기만 한다. 내용에 따라 틀 크기가 바뀌지 않게 */}
      <div className="relative min-h-48 flex-1">
        {preview ? (
          // 미리보기: 입력칸 자리를 그대로 쓰고, 글이 길어지면 안에서 스크롤된다
          <div
            className={`absolute inset-0 overflow-auto p-4 text-[15px] leading-[1.8] text-label ${corner ? 'pb-10' : ''}`}
          >
            {value.trim() ? (
              <Markdown>{value}</Markdown>
            ) : (
              <p className="text-sm text-muted">아직 작성한 내용이 없어요.</p>
            )}
          </div>
        ) : showEmpty ? (
          // 안내 화면: 아이콘·문구·버튼을 가운데에 세로로 놓는다
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 py-[18px] text-center">
            <EmptyIcon aria-hidden="true" size={44} strokeWidth={1.75} className="text-muted/50" />
            <p className="mt-3 whitespace-pre-line text-[14.5px] font-semibold leading-[1.7] text-muted/75">
              {empty.text}
            </p>
            <Button
              onClick={() => {
                setStarted(true)
                onStart?.()
              }}
              // readOnly: true 글은 수정할 수 없다
              disabled={readOnly}
              variant="outline"
              size="sm"
              className="mt-3.5"
            >
              작성 시작하기
            </Button>
          </div>
        ) : (
          // 입력 화면: 글이 길어지면 안에서 스크롤된다
          <textarea
            ref={textareaRef}
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            readOnly={readOnly}
            maxLength={maxLength}
            placeholder={placeholder}
            className={`absolute inset-0 h-full w-full resize-none p-4 text-sm leading-7 outline-none ${corner ? 'pb-10' : ''}`}
          />
        )}

        {/* 오른쪽 아래에 띄우는 내용(글자 수 등). 글을 가리지 않게 클릭은 통과시킨다 */}
        {corner && (
          <div className="pointer-events-none absolute right-4 bottom-3 rounded-md bg-surface/90 px-1.5">{corner}</div>
        )}
      </div>
    </div>
  )
}
