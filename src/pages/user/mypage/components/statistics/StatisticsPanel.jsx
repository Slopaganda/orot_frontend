// 다른 풀이 내역 탭처럼 남은 화면 높이를 넘으면 본문 안에서만 스크롤한다.
export default function StatisticsPanel({ label, header, children }) {
  return (
    <section
      aria-label={label}
      className="flex min-w-0 flex-col gap-5 break-keep lg:[@media(min-height:30rem)]:max-h-[calc(100dvh-13.625rem)]"
    >
      {header && <div className="shrink-0">{header}</div>}
      <div
        role="region"
        aria-label={`${label} 상세`}
        tabIndex={0}
        className="min-h-0 space-y-5 rounded-2xl focus-visible:outline-2 focus-visible:outline-ink lg:overflow-y-auto lg:overscroll-contain"
      >
        {children}
      </div>
    </section>
  )
}
