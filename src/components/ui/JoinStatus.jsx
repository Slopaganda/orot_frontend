// tone으로 정한 알약 색. tone이 없으면 접수 중은 파랑(point), 마감은 회색을 쓴다
const TONES = {
  blue: 'border-blue-line bg-blue-bg text-blue-ink',
  violet: 'border-violet-line bg-violet-bg text-violet-ink',
}

// 접수 상태 알약. 접수 중이면 점이 깜빡이고, 마감됐으면 점이 멈춘다
export default function JoinStatus({ children, closed = false, tone }) {
  const color = tone
    ? TONES[tone]
    : closed
      ? 'border-line bg-canvas text-muted'
      : 'border-point-line bg-point-light text-point'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11.5px] font-bold ${color}`}>
      <i className="relative h-1.5 w-1.5 rounded-full bg-current">
        {/* 점 둘레로 퍼지는 동그라미. 접수 중일 때만, 움직임을 줄인 설정에서는 끈다 */}
        {!closed && <i className="absolute -inset-0.5 rounded-full bg-current opacity-35 motion-safe:animate-ping" />}
      </i>
      {children}
    </span>
  )
}
