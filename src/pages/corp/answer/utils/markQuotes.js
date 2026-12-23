import { splitByQuotes } from './splitByQuotes.js'

// 마크다운 글 위에서, 원문의 [start, end) 범위에 걸친 글자를 <mark>로 감싼다
const markRanges = (node, ranges) => {
  if (!node.children) return

  const next = []
  for (const child of node.children) {
    const start = child.position?.start.offset
    const end = child.position?.end.offset

    // 글 조각이 원문과 글자 수가 같을 때만 나눈다(기호가 섞여 어긋나는 조각은 그대로 둔다)
    if (child.type === 'text' && start != null && end - start === child.value.length) {
      let cursor = start
      for (const range of ranges) {
        const from = Math.max(range.start, cursor)
        const to = Math.min(range.end, end)
        if (to <= from) continue
        if (from > cursor) next.push({ type: 'text', value: child.value.slice(cursor - start, from - start) })
        next.push({
          type: 'quote',
          data: { hName: 'mark', hProperties: { className: 'rounded bg-green-bg text-green-ink' } },
          children: [{ type: 'text', value: child.value.slice(from - start, to - start) }],
        })
        cursor = to
      }
      if (cursor === start) next.push(child)
      else if (cursor < end) next.push({ type: 'text', value: child.value.slice(cursor - start) })
      continue
    }

    markRanges(child, ranges)
    next.push(child)
  }
  node.children = next
}

// 답안(content)에서 AI가 인용한 문장(quotes)을 초록 배경으로 칠하는 remark 플러그인을 만든다
// 마크다운 기호가 섞여 있어도 원문 위치로 찾아서 칠한다
export function markQuotes(content, quotes) {
  let offset = 0
  const ranges = []
  for (const { text, quoted } of splitByQuotes(content, quotes)) {
    if (quoted) ranges.push({ start: offset, end: offset + text.length })
    offset += text.length
  }

  // 플러그인은 글 나무(tree)를 받아 바로 고친다
  return () => (tree) => markRanges(tree, ranges)
}
