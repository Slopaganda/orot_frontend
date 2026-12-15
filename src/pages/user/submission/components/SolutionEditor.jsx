import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Bold, Code, Heading2, List, Table } from 'lucide-react'
import Markdown from './Markdown.jsx'

const MAX_CONTENT_LENGTH = 20_000

const prefixLines = (prefix) => (value, start, end) => {
  const lineStart = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1
  const lineEnd = end > start && value[end - 1] === '\n' ? end - 1 : end
  const changed = value
    .slice(lineStart, lineEnd)
    .split('\n')
    .map((line) => prefix + line)
    .join('\n')
  return {
    value: value.slice(0, lineStart) + changed + value.slice(lineEnd),
    start: start + prefix.length,
    end: lineStart + changed.length,
  }
}

const wrap = (before, after, placeholder) => (value, start, end) => {
  const selected = value.slice(start, end) || placeholder
  return {
    value: value.slice(0, start) + before + selected + after + value.slice(end),
    start: start + before.length,
    end: start + before.length + selected.length,
  }
}

const longestBackticks = (text) => Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length))

const fence = (value, start, end) => {
  const last = value[end - 1] === '\n' ? end - 1 : end
  const ticks = '`'.repeat(Math.max(3, longestBackticks(value.slice(start, last)) + 1))
  const open = start === 0 || value[start - 1] === '\n' ? `${ticks}\n` : `\n${ticks}\n`
  const close = last === value.length || value[last] === '\n' ? `\n${ticks}` : `\n${ticks}\n`
  return wrap(open, close, '')(value, start, last)
}

const inlineCode = (value, start, end) => {
  const selected = value.slice(start, end)
  const ticks = '`'.repeat(longestBackticks(selected) + 1)
  const pad = selected.startsWith('`') || selected.endsWith('`') ? ' ' : ''
  return wrap(ticks + pad, pad + ticks, '코드')(value, start, end)
}

const code = (value, start, end) =>
  value.slice(start, end).includes('\n') ? fence(value, start, end) : inlineCode(value, start, end)

const TABLE_TEMPLATE = '| 항목 | 내용 |\n| --- | --- |\n|  |  |\n'
const insertTable = (value, start, end) => {
  const before = start === 0 || value[start - 1] === '\n' ? '' : '\n'
  const rest = value.slice(end)
  const after = rest && !rest.startsWith('\n') ? '\n' : ''
  const at = start + before.length + 2
  return {
    value: value.slice(0, start) + before + TABLE_TEMPLATE + after + rest,
    start: at,
    end: at + '항목'.length,
  }
}

const TOOLS = [
  { label: '제목', Icon: Heading2, apply: prefixLines('## ') },
  { label: '굵게', Icon: Bold, apply: wrap('**', '**', '굵은 글씨') },
  { label: '목록', Icon: List, apply: prefixLines('- ') },
  { label: '코드', Icon: Code, apply: code },
  { label: '표', Icon: Table, apply: insertTable },
]

// 풀이 입력칸: Markdown 도구 모음, 편집·미리보기 전환, 글자 수, 풀이 취소
export default function SolutionEditor({ value, onChange, readOnly, tall, canCancel, onCancel }) {
  const textareaRef = useRef(null)
  const [preview, setPreview] = useState(false)

  const applyTool = (apply) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const next = apply(value, textarea.selectionStart, textarea.selectionEnd)
    if (next.value.length > MAX_CONTENT_LENGTH) return
    flushSync(() => onChange(next.value))
    textarea.focus()
    textarea.setSelectionRange(next.start, next.end)
  }

  const height = tall ? 'h-[520px]' : 'h-[400px]'
  const segment = 'cursor-pointer rounded-[9px] px-3 py-[7px] text-[13px] font-bold text-muted aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-sm'

  return (
    <section aria-label="풀이" className="flex flex-col overflow-hidden rounded-[18px] bg-surface ring-1 ring-line">
      <div className="flex items-center gap-0.5 border-b border-line py-3 pl-7 pr-4">
        <label htmlFor="solution" className="mr-2.5 text-base font-extrabold tracking-tight">
          풀이
        </label>
        <span className="mr-auto text-[12.5px] text-muted">보고서 형식 · Markdown</span>

        {TOOLS.map(({ label, Icon, apply }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            onClick={() => applyTool(apply)}
            disabled={readOnly || preview}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] text-muted hover:bg-canvas hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Icon aria-hidden="true" size={18} strokeWidth={2} />
          </button>
        ))}

        <div role="group" aria-label="보기" className="ml-2.5 inline-flex gap-0.5 rounded-xl bg-canvas p-1">
          <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)} className={segment}>
            편집
          </button>
          <button type="button" aria-pressed={preview} onClick={() => setPreview(true)} className={segment}>
            미리보기
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        id="solution"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        hidden={preview}
        maxLength={MAX_CONTENT_LENGTH}
        placeholder="문제 분석, 원인, 개선안, 확인할 지표 순서로 써 보세요."
        className={`block w-full resize-none px-7 py-[22px] font-mono text-[14.5px] leading-[1.85] caret-point outline-none ${height} ${
          readOnly ? 'bg-canvas text-muted' : 'bg-surface text-ink'
        }`}
      />
      {preview && (
        <div className={`overflow-auto px-7 py-[22px] text-[15px] leading-[1.8] text-label ${height}`}>
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-muted">아직 쓴 풀이가 없어요.</p>}
        </div>
      )}

      <div className="flex items-center gap-3 border-t border-line py-2.5 pl-7 pr-4">
        <span className="text-[13px] text-muted tabular-nums">
          <b className="font-bold text-ink">{value.length.toLocaleString()}</b> / {MAX_CONTENT_LENGTH.toLocaleString()}자
        </span>
        <button
          type="button"
          onClick={onCancel}
          disabled={!canCancel}
          className="ml-auto inline-flex min-h-10 cursor-pointer items-center rounded-[10px] px-2.5 text-[13.5px] font-bold text-error hover:bg-error/8 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          풀이 취소
        </button>
      </div>
    </section>
  )
}
