import { ChevronDown, CircleCheck, CircleX, Sparkles, TriangleAlert } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { getEvidences } from '../utils/getEvidences.js'

// AI가 글에 섞어 보낸 마크다운 굵게 표시(**)를 지운다
const plain = (text) => text?.replaceAll('**', '')

// 기준 박스에서 접지 않고 보여 줄 근거 개수
const SHOWN_COUNT = 3

// 구역 제목 모양. AI 요약과 두 기준이 같은 모양을 쓴다
const HEADING = 'flex items-center gap-1.5 text-[15px] font-extrabold'

// AI 평가 탭. AI 요약을 먼저, 그 아래에서 필수·탈락 기준을 탭으로 하나씩 본다
export default function EvaluationTab({ evaluation }) {
  const { companySummary, required, disqualifying } = evaluation

  // 있는 기준만 모은다. good은 판정이 좋은 쪽인지, badIcon은 나쁜 판정의 아이콘이다
  const criteria = [
    required && {
      id: 'required',
      title: '필수 기준',
      good: required.met,
      badIcon: CircleX,
      verdict: required.met ? '충족' : '미충족',
      evidences: getEvidences(required),
      reason: required.reason,
    },
    disqualifying && {
      id: 'disqualifying',
      title: '탈락 기준',
      good: !disqualifying.triggered,
      badIcon: TriangleAlert,
      verdict: disqualifying.triggered ? '해당' : '해당 없음',
      evidences: getEvidences(disqualifying),
      reason: disqualifying.reason,
    },
  ].filter(Boolean)

  const [selectedId, setSelectedId] = useState(criteria[0]?.id)
  const selected = criteria.find((item) => item.id === selectedId) ?? criteria[0]

  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = criteria.findIndex(({ id }) => id === selected.id)
    const next = criteria[(index + step + criteria.length) % criteria.length].id
    setSelectedId(next)
    document.getElementById(`criteria-tab-${next}`).focus()
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* AI 요약 */}
      {companySummary && <SummaryBox text={plain(companySummary)} />}

      {/* 필수·탈락 기준. 탭으로 하나씩 본다 */}
      {selected && (
        <section>
          <div role="tablist" aria-label="평가 기준" className="flex gap-5 border-b border-line">
            {criteria.map(({ id, title }) => (
              <button
                key={id}
                id={`criteria-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={selected.id === id}
                aria-controls="criteria-panel"
                // 고른 탭만 Tab 키 순서에 넣는다. 옆 탭은 방향키로 옮긴다
                tabIndex={selected.id === id ? 0 : -1}
                onKeyDown={moveTab}
                onClick={() => setSelectedId(id)}
                className="-mb-px cursor-pointer border-b-2 border-transparent pb-2.5 text-[15px] font-extrabold text-muted hover:text-ink aria-selected:border-ink aria-selected:text-ink"
              >
                {title}
              </button>
            ))}
          </div>
          <div id="criteria-panel" role="tabpanel" tabIndex={0} aria-labelledby={`criteria-tab-${selected.id}`}>
            {/* key: 탭을 옮기면 펼침 상태를 처음으로 되돌린다 */}
            <VerdictBox key={selected.id} {...selected} />
          </div>
        </section>
      )}

      {/* 안내 문구. 패널 아래쪽 여백의 왼쪽에 놓는다 */}
      <p className="-mb-3.5 mt-auto text-[12.5px] text-muted">
        AI가 1차로 평가한 결과예요. 최종 판단은 직접 확인해 주세요.
      </p>
    </div>
  )
}

// 기준 하나의 판정 박스. 박스 안에 판정과 설명을 둔다
// 판정은 아이콘과 글자만 색으로 보여 준다. 좋은 결과는 초록, 아닌 결과는 빨강이다
function VerdictBox({ good, badIcon, verdict, evidences, reason }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? evidences : evidences.slice(0, SHOWN_COUNT)

  const Icon = good ? CircleCheck : badIcon

  return (
    <div className="mt-4 rounded-2xl border border-line px-4 py-3.5">
      <p className={`flex items-center gap-1.5 text-sm font-extrabold ${good ? 'text-green-ink' : 'text-red-ink'}`}>
        <Icon aria-hidden="true" size={17} />
        {verdict}
      </p>
      {/* 근거는 3개까지 보여 주고, 더 있으면 [더 보기]로 펼친다 */}
      {shown.map(({ point, quote }, index) => (
        <div key={index} className={`mt-2.5 border-l-2 pl-3 ${good ? 'border-green-line' : 'border-red-line'}`}>
          {/* 조건 이름. 있을 때만 보여 준다 */}
          {point && (
            <p className={`text-[12.5px] font-extrabold ${good ? 'text-green-ink' : 'text-red-ink'}`}>{plain(point)}</p>
          )}
          {quote && (
            <blockquote className="text-[13px] leading-6 whitespace-pre-line wrap-anywhere text-label">
              {plain(quote)}
            </blockquote>
          )}
        </div>
      ))}
      {evidences.length > SHOWN_COUNT && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-line py-1.5 text-[13px] font-bold text-muted hover:text-ink"
        >
          {expanded ? '접기' : `조건 ${evidences.length - SHOWN_COUNT}개 더 보기`}
          <ChevronDown
            aria-hidden="true"
            size={14}
            className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      )}
      {reason && <p className="mt-2 text-sm leading-6 whitespace-pre-line wrap-anywhere text-label">{plain(reason)}</p>}
    </div>
  )
}

// AI 요약. 3줄까지만 보여 주고, 더 길면 [더 보기]로 펼친다
function SummaryBox({ text }) {
  const [expanded, setExpanded] = useState(false)
  const [overflowing, setOverflowing] = useState(false)
  const textRef = useRef(null)

  // 접힌 상태에서 글이 3줄을 넘는지 잰다. 화면 너비가 바뀌어 줄 수가 달라질 때도 다시 잰다
  useLayoutEffect(() => {
    const el = textRef.current
    if (!el || expanded) return

    const measure = () => setOverflowing(el.scrollHeight > el.clientHeight + 1)
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, expanded])

  return (
    <section>
      <h3 className={HEADING}>
        <Sparkles aria-hidden="true" size={16} />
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
