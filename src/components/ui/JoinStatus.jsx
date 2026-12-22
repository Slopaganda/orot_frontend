// tone으로 정한 알약 색. tone이 없으면 접수 중은 파랑(point), 마감은 회색을 쓴다
const TONES = {
  blue: 'bg-blue-bg text-blue-ink ring-blue-line',
  violet: 'bg-violet-bg text-violet-ink ring-violet-line',
}

// 접수 상태 알약. 접수 중이면 점이 깜빡이고, 마감됐으면 점이 멈춘다
export default function JoinStatus({ children, closed = false, tone }) {
  const color = tone
    ? TONES[tone]
    : closed
      ? 'bg-canvas text-muted ring-line'
      : 'bg-point-light text-point ring-point-line'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.25 py-0.75 text-[11.5px] font-bold ring-1 ring-inset ${color}`}
    >
      <i className="relative h-1.5 w-1.5 rounded-full bg-current">
        {/* 점 둘레로 퍼지는 동그라미. 접수 중일 때만, 움직임을 줄인 설정에서는 끈다 */}
        {!closed && <i className="absolute -inset-0.5 rounded-full bg-current opacity-35 motion-safe:animate-ping" />}
      </i>
      {children}
    </span>
  )
}
