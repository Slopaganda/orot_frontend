import { Bold, Code, Heading2, List, Table } from 'lucide-react'

// 마크다운 글쓰기 도구 줄이 쓰는 함수들. 고른 글(start~end)에 서식 기호를 붙여 새 글과 새 선택 범위를 돌려준다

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

// 굵게: 고른 글 양 끝의 공백은 ** 밖에 둔다. 닫는 ** 앞에 공백이 있으면 굵게가 적용되지 않기 때문이다
const bold = (value, start, end) => {
  const selected = value.slice(start, end)
  const from = start + (selected.length - selected.trimStart().length)
  const to = end - (selected.length - selected.trimEnd().length)

  // 공백만 있거나 아무것도 고르지 않았으면 그대로 감싼다(기본 문구가 들어간다)
  if (from >= to) return wrap('**', '**', '굵은 글씨')(value, start, end)
  return wrap('**', '**', '굵은 글씨')(value, from, to)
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

export const MARKDOWN_TOOLS = [
  { label: '제목', Icon: Heading2, apply: prefixLines('## ') },
  { label: '굵게', Icon: Bold, apply: bold },
  { label: '목록', Icon: List, apply: prefixLines('- ') },
  { label: '코드', Icon: Code, apply: code },
  { label: '표', Icon: Table, apply: insertTable },
]
