// 답안 원문을 인용한 부분과 아닌 부분으로 나눈다. [{ text, quoted }]를 돌려주고, 원문에 없는 인용은 건너뛴다
export function splitByQuotes(content, quotes) {
  const ranges = quotes
    .map((quote) => quote?.trim())
    .filter(Boolean)
    .map((quote) => ({ start: content.indexOf(quote), length: quote.length }))
    .filter(({ start }) => start >= 0)
    .sort((a, b) => a.start - b.start)

  const parts = []
  let cursor = 0
  for (const { start, length } of ranges) {
    const from = Math.max(start, cursor)
    const end = start + length
    if (end <= from) continue
    if (from > cursor) parts.push({ text: content.slice(cursor, from), quoted: false })
    parts.push({ text: content.slice(from, end), quoted: true })
    cursor = end
  }
  if (cursor < content.length) parts.push({ text: content.slice(cursor), quoted: false })
  return parts
}
