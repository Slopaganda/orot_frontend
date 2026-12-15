import { Timer } from 'lucide-react'
import { formatDday, formatDeadline, formatRemaining } from '../utils/time.js'

// 비공개 문제는 남은 시간, 공개 문제는 마감 날짜와 D-n을 보여 준다
export default function SolveTimer({ isPrivate, deadlineMs, now, remaining, hot }) {
  const pill = 'flex items-center gap-3 rounded-full border border-surface bg-surface/70 shadow-lg backdrop-blur-md'

  if (!isPrivate) {
    return (
      <div className={`${pill} py-2.5 pl-4 pr-[22px]`}>
        <span className="text-[13px] font-bold text-muted">제출 마감</span>
        <b className="text-[17px] font-extrabold tracking-tight tabular-nums">{formatDeadline(deadlineMs)}</b>
        <span className="rounded-full bg-point px-2.5 py-0.5 text-[11.5px] font-extrabold text-surface tabular-nums">
          {formatDday(deadlineMs, now)}
        </span>
      </div>
    )
  }

  return (
    <div role="timer" aria-label="남은 시간" className={`${pill} py-2 pl-4 pr-[22px] ${hot ? 'ring-[1.5px] ring-error/30' : ''}`}>
      <Timer aria-hidden="true" size={16} strokeWidth={2.2} className={hot ? 'text-error' : 'text-muted'} />
      <span className="text-[13px] font-bold text-muted">남은 시간</span>
      <b className={`text-2xl leading-none font-extrabold tracking-tight tabular-nums ${hot ? 'text-error' : 'text-point'}`}>
        {formatRemaining(remaining)}
      </b>
    </div>
  )
}
