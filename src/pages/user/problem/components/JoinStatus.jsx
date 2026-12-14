// 접수 상태 알약. 접수 중이면 파랗고 점이 깜빡이고, 마감됐으면 회색이고 점이 멈춘다
// - children: 알약에 적을 글자. 예) 접수 진행 중
// - closed: 마감됐는지
export default function JoinStatus({ children, closed = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.25 py-0.75 text-[11.5px] font-bold ring-1 ring-inset ${closed ? 'bg-canvas text-muted ring-line' : 'bg-point-light text-point ring-point-line'}`}
    >
      <i className="relative h-1.5 w-1.5 rounded-full bg-current">
        {/* 점 둘레로 퍼지는 동그라미. 접수 중일 때만, 움직임을 줄인 설정에서는 끈다 */}
        {!closed && <i className="absolute -inset-0.5 rounded-full bg-current opacity-35 motion-safe:animate-ping" />}
      </i>
      {children}
    </span>
  )
}
