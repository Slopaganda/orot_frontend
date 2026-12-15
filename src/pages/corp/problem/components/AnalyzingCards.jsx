// 빛이 왼쪽에서 오른쪽으로 지나가는 효과. 분석하는 동안만 쓴다
const SHIMMER = 'after:absolute after:inset-0 after:-translate-x-full after:bg-linear-100 after:from-transparent after:via-surface/75 after:to-transparent motion-safe:after:animate-shimmer'

// 3단계 ⓪: AI가 분석하는 동안 분야 카드 자리를 빈 모양으로 보여 준다
// - done: 분석이 끝났으면 true. 빛 효과를 멈추고 표시를 바꾼다
// - failed: 끝났는데 실패했으면 true. 표시를 '분석 실패'로 바꾼다
export default function AnalyzingCards({ done = false, failed = false }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <b className="text-sm">직무 분야 선택</b>
        <span className="rounded-full border border-point-line bg-point-light px-2.5 py-1 text-xs font-bold text-point">{failed ? '분석 실패' : done ? '분석 완료' : '분석 중'}</span>
      </div>

      {/* 회색 네모는 아이콘과 이름 자리. 빛이 왼쪽에서 오른쪽으로 지나간다 */}
      <div aria-hidden="true" className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-line/70 p-3.5 ${done ? '' : SHIMMER}`}
          >
            <span className="h-9 w-9 rounded-[10px] bg-line/70" />
            <span className="h-3 w-[58%] rounded-lg bg-line/70" />
          </div>
        ))}
      </div>
    </>
  )
}
