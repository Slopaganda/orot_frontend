import { ChevronDown, CircleCheck, CircleX, Sparkles, TriangleAlert } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'

// AI가 글에 섞어 보낸 마크다운 굵게 표시(**)를 지운다
const plain = (text) => text?.replaceAll('**', '')

// 구역 제목 모양. AI 요약과 두 기준이 같은 모양을 쓴다
const HEADING = 'flex items-center gap-1.5 text-[13.5px] font-extrabold text-muted'

// AI 평가 탭. AI 요약을 먼저, 그 아래에 필수·탈락 기준 판정을 구역마다 제목을 바깥에 두고 보여 준다
export default function EvaluationTab({ evaluation }) {
  const { companySummary, required, disqualifying } = evaluation

  return (
    <div className="flex flex-col gap-6">
      {/* AI 요약 */}
      {companySummary && <SummaryBox text={plain(companySummary)} />}

      {/* 필수 기준 */}
      {required && (
        <VerdictSection
          title="필수 기준"
          good={required.met}
          badIcon={CircleX}
          verdict={required.met ? '충족' : '미충족'}
          quote={required.quote}
          reason={required.reason}
        />
      )}

      {/* 탈락 기준 */}
      {disqualifying && (
        <VerdictSection
          title="탈락 기준"
          good={!disqualifying.triggered}
          badIcon={TriangleAlert}
          verdict={disqualifying.triggered ? '해당' : '해당 없음'}
          quote={disqualifying.quote}
          reason={disqualifying.reason}
        />
      )}

      <p className="text-[12.5px] text-muted">AI가 1차로 평가한 결과예요. 최종 판단은 직접 확인해 주세요.</p>
    </div>
  )
}

// 기준 하나의 판정 구역. 제목은 박스 바깥에 두고, 박스 안에는 판정과 설명을 둔다
// 판정은 아이콘과 글자만 색으로 보여 준다. 좋은 결과는 초록, 아닌 결과는 빨강이다
function VerdictSection({ title, good, badIcon, verdict, quote, reason }) {
  const Icon = good ? CircleCheck : badIcon

  return (
    <section>
      <h3 className={HEADING}>{title}</h3>
      <div className="mt-2 rounded-2xl border border-line px-4 py-3.5">
        <p className={`flex items-center gap-1.5 text-sm font-extrabold ${good ? 'text-green-ink' : 'text-red-ink'}`}>
          <Icon aria-hidden="true" size={17} />
          {verdict}
        </p>
        {/* 근거와 이유는 있을 때만 보여 준다 */}
        {quote && (
          <blockquote
            className={`mt-2.5 border-l-2 pl-3 text-[13px] leading-6 whitespace-pre-line wrap-anywhere text-label ${good ? 'border-green-line' : 'border-red-line'}`}
          >
            {plain(quote)}
          </blockquote>
        )}
        {reason && (
          <p className="mt-2 text-sm leading-6 whitespace-pre-line wrap-anywhere text-label">{plain(reason)}</p>
        )}
      </div>
    </section>
  )
}

// AI 요약. 3줄까지만 보여 주고, 더 길면 [더 보기]로 펼친다
function SummaryBox({ text }) {
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const textRef = useRef(null)

  // 접힌 상태에서 글이 3줄을 넘는지 잰다
  useLayoutEffect(() => {
    const el = textRef.current
    if (el && !expanded) setOverflowing(el.scrollHeight > el.clientHeight + 1)
  }, [text, expanded])

  return (
    <section>
      <h3 className={HEADING}>
        <Sparkles aria-hidden="true" size={15} />
        AI 요약
      </h3>
      <div className="mt-2 rounded-2xl bg-canvas px-4 py-3.5">
        <p
          ref={textRef}
          className={`text-sm leading-7 whitespace-pre-line wrap-anywhere ${expanded ? '' : 'line-clamp-3'}`}
        >
          {text}
        </p>
        {(overflowing || expanded) && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="mt-2 inline-flex cursor-pointer items-center gap-0.5 text-[13px] font-bold text-muted hover:text-ink"
          >
            {expanded ? '접기' : '더 보기'}
            <ChevronDown
              aria-hidden="true"
              size={14}
              className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>
    </section>
  )
}
