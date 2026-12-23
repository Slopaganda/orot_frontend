import { ChevronDown, Sparkles } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import { useSubmissionEvaluation } from '../../../../../hooks/useSubmission.js'
import { toFullDateText } from '../../../../../utils/date.js'
import MyPageCard from '../MyPageCard.jsx'

// 평가가 끝난 풀이의 AI 피드백. 기업 화면의 AI 요약과 같은 모양이다. 평가 기준과 항목별 판정은 기업만 볼 수 있어 보여 주지 않는다
export default function FeedbackCard({ submissionId }) {
  // 평가 결과 불러오기. 풀이 상세와 따로 불러온다
  const { data, isPending, isError, error, refetch } = useSubmissionEvaluation(submissionId)

  // 평가 결과가 없는 경우
  const notFound = error?.response?.status === 404

  return (
    <MyPageCard>
      {/* 제목 줄: AI 피드백과 평가 시각 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">
          <h3 className="flex items-center gap-1.5 text-[15px] font-extrabold">
            <Sparkles aria-hidden="true" size={16} />
            AI 피드백
          </h3>
          {data?.evaluatedAt && (
            <span className="text-[13px] text-muted tabular-nums">
              {toFullDateText(new Date(data.evaluatedAt))} 평가
            </span>
          )}
        </div>
      </div>

      {/* 불러오는 중 */}
      {isPending && <p className="mt-2 text-sm text-muted">평가 결과를 불러오는 중이에요.</p>}
      {/* 불러오지 못했을 때. 이 칸 안에서만 안내한다 */}
      {isError && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
          {notFound ? '평가 결과를 찾을 수 없어요.' : '평가 결과를 불러오지 못했어요.'}
          {!notFound && (
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              다시 불러오기
            </Button>
          )}
        </div>
      )}
      {data && !notFound && (
        <>
          {/* 답안으로 보기 어렵다고 판단된 경우 */}
          {data.status === 'INVALID' && (
            <p className="mt-2 text-sm font-bold">문제에 대한 답안으로 보기 어려워 항목별 평가는 하지 않았어요.</p>
          )}
          {/* 참여자에게 주는 피드백 */}
          <FeedbackBox text={data.participantFeedback || '남겨진 피드백이 없어요.'} />
        </>
      )}
    </MyPageCard>
  )
}

// 피드백 글 상자. 3줄까지만 보여 주고, 더 길면 [더 보기]로 펼친다
function FeedbackBox({ text }) {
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
  )
}
