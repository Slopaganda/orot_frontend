import { getEvidences } from '../utils/getEvidences.js'
import { splitByQuotes } from '../utils/splitByQuotes.js'

// 전체 답안 탭. AI가 근거로 인용한 문장은 초록 배경으로 칠한다
export default function ContentTab({ content, evaluation }) {
  // 필수 기준의 조건별 근거와 탈락 기준의 근거를 모두 칠한다
  const quotes = [...getEvidences(evaluation?.required), ...getEvidences(evaluation?.disqualifying)].map(
    ({ quote }) => quote,
  )
  const parts = splitByQuotes(content ?? '', quotes)

  return (
    <>
      {parts.some((part) => part.quoted) && (
        <p className="mb-3 text-[12.5px] text-muted">초록색은 AI가 평가 근거로 인용한 부분이에요.</p>
      )}
      <p className="text-sm leading-7 whitespace-pre-wrap wrap-anywhere">
        {parts.map(({ text, quoted }, index) =>
          quoted ? (
            <mark key={index} className="rounded bg-green-bg text-green-ink">
              {text}
            </mark>
          ) : (
            text
          ),
        )}
      </p>
    </>
  )
}
