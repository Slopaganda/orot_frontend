import { Lock, Timer } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import { formatDday, formatDeadline, formatRemaining } from '../utils/time.js'

// 비공개 문제는 남은 시간, 공개 문제는 마감 날짜와 D-n을 보여 준다
export default function SolveTimer({ isPrivate, timeLimitMinutes, deadlineMs, now, remaining, hot }) {
  // 공개 여부 알약과 구분선. 표시줄 맨 앞에 놓는다
  const visibility = (
    <>
      <Badge tone="neutral">
        {isPrivate ? (
          <>
            <Lock aria-hidden="true" size={12} strokeWidth={2.2} />
            비공개 · 참여 후 {timeLimitMinutes}분
          </>
        ) : (
          '공개 문제'
        )}
      </Badge>
      <span aria-hidden="true" className="h-5 w-px bg-line" />
    </>
  )

  const pill = 'flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-surface bg-surface/70 shadow-lg backdrop-blur-md'

  if (!isPrivate) {
    return (
      <div className={`${pill} py-2.5 pl-4 pr-[22px]`}>
        {visibility}
        <span className="text-[13px] font-bold text-muted">제출 마감</span>
        <b className="text-[17px] font-extrabold tracking-tight tabular-nums">{formatDeadline(deadlineMs)}</b>
        <Badge tone="point" className="tabular-nums">
          {formatDday(deadlineMs, now)}
        </Badge>
      </div>
    )
  }

  return (
    <div role="timer" aria-label="남은 시간" className={`${pill} py-2 pl-4 pr-[22px] ${hot ? 'ring-[1.5px] ring-error-line' : ''}`}>
      {visibility}
      <Timer aria-hidden="true" size={16} strokeWidth={2.2} className={hot ? 'text-error' : 'text-muted'} />
      <span className="text-[13px] font-bold text-muted">남은 시간</span>
      <b className={`text-2xl leading-none font-extrabold tracking-tight tabular-nums ${hot ? 'text-error' : 'text-point'}`}>
        {formatRemaining(remaining)}
      </b>
    </div>
  )
}
