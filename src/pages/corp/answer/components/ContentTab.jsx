import { useMemo } from 'react'
import Markdown from '../../../../components/ui/Markdown.jsx'
import { getEvidences } from '../utils/getEvidences.js'
import { markQuotes } from '../utils/markQuotes.js'

// 전체 답안 탭. 답안은 마크다운으로 그리고, AI가 근거로 인용한 문장은 초록 배경으로 칠한다
export default function ContentTab({ content, evaluation }) {
  // 필수 기준의 조건별 근거와 탈락 기준의 근거를 모두 칠한다
  const quotes = [...getEvidences(evaluation?.required), ...getEvidences(evaluation?.disqualifying)].map(
    ({ quote }) => quote,
  )

  // 인용 칠하기 플러그인. 답안이나 평가가 바뀔 때만 다시 만든다
  const text = content ?? ''
  const plugin = useMemo(() => markQuotes(text, quotes), [text, evaluation]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {quotes.some((quote) => quote && text.includes(quote.trim())) && (
        <p className="mb-3 text-[12.5px] text-muted">초록색은 AI가 평가 근거로 인용한 부분이에요.</p>
      )}
      <Markdown plugins={[plugin]} className="text-sm leading-7 wrap-anywhere">
        {text}
      </Markdown>
    </>
  )
}
